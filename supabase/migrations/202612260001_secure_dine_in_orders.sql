-- Secure dine-in ordering and waiter identity foundation.
-- Additive migration: keeps existing catalog and order data intact.

create extension if not exists pgcrypto;

alter table public.restaurant_tables
  add column if not exists qr_token_hash text;

alter table public.waiters
  add column if not exists auth_user_id uuid references auth.users(id) on delete set null;

create unique index if not exists waiters_auth_user_id_uidx
  on public.waiters(auth_user_id) where auth_user_id is not null;

create or replace function public.current_waiter_id()
returns uuid
language sql stable
set search_path = ''
as $$
  select nullif(auth.jwt() -> 'app_metadata' ->> 'waiter_id', '')::uuid
  where auth.jwt() -> 'app_metadata' ->> 'role' = 'waiter'
$$;

create or replace function public.is_restaurant_admin()
returns boolean
language sql stable
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') in ('owner','admin'), false)
$$;

-- Tokens are returned once to the authenticated administrator; only SHA-256 hashes persist.
create or replace function public.rotate_table_qr_token(p_table_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_token text;
begin
  if not public.is_restaurant_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  if not exists (select 1 from public.restaurant_tables where id = p_table_id and is_active) then
    raise exception 'Active table not found' using errcode = '22023';
  end if;

  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  update public.restaurant_tables
     set qr_token_hash = encode(extensions.digest(v_token, 'sha256'), 'hex'),
         updated_at = now()
   where id = p_table_id;
  return v_token;
end;
$$;

-- Create a dine-in order using current server-side product prices only.
-- Input item shape: {productId, quantity, variantId?, extraIds?, removedIngredients?, note?}
create or replace function public.submit_dine_in_order(
  p_table_token text,
  p_items jsonb,
  p_idempotency_key text,
  p_customer_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_table_id uuid;
  v_order_id uuid;
  v_order_number bigint;
  v_subtotal numeric(12,2) := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_product_id text;
  v_qty integer;
  v_variant jsonb;
  v_variant_id text;
  v_variant_delta numeric(12,2) := 0;
  v_extra jsonb;
  v_extra_id text;
  v_extra_price numeric(12,2);
  v_extras_total numeric(12,2);
  v_unit numeric(12,2);
  v_line numeric(12,2);
  v_item_id uuid;
  v_names jsonb;
  v_removed jsonb;
  v_name jsonb;
  v_valid boolean;
  v_existing public.orders%rowtype;
begin
  if p_table_token is null or length(p_table_token) < 32 or length(p_table_token) > 128 then
    raise exception 'A valid in-restaurant table QR is required' using errcode = '22023';
  end if;
  if p_idempotency_key is null or length(p_idempotency_key) < 16 or length(p_idempotency_key) > 100 then
    raise exception 'A valid idempotency key is required' using errcode = '22023';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 30 then
    raise exception 'Order must contain between 1 and 30 items' using errcode = '22023';
  end if;

  select id into v_table_id
    from public.restaurant_tables
   where is_active
     and qr_token_hash = encode(extensions.digest(p_table_token, 'sha256'), 'hex')
   limit 1;
  if v_table_id is null then
    raise exception 'Invalid or inactive table QR' using errcode = '42501';
  end if;

  select * into v_existing from public.orders where idempotency_key = p_idempotency_key;
  if found then
    if v_existing.table_id <> v_table_id then
      raise exception 'Idempotency key already used' using errcode = '23505';
    end if;
    return jsonb_build_object('orderId', v_existing.id, 'orderNumber', v_existing.order_number,
      'status', v_existing.status, 'total', v_existing.total, 'replayed', true);
  end if;

  insert into public.orders(table_id, source, status, customer_note, subtotal, total, idempotency_key)
  values (v_table_id, 'customer_qr', 'new', left(coalesce(p_customer_note,''), 500), 0, 0, p_idempotency_key)
  returning id, order_number into v_order_id, v_order_number;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_product_id := coalesce(v_item ->> 'productId','');
    v_qty := coalesce((v_item ->> 'quantity')::integer, 0);
    if v_qty < 1 or v_qty > 20 then
      raise exception 'Invalid item quantity' using errcode = '22023';
    end if;

    select * into v_product
      from public.products p
     where (p.id::text = v_product_id or p.legacy_id = v_product_id or p.slug = v_product_id)
       and p.is_available and p.is_published
     limit 1;
    if not found then
      raise exception 'A selected product is unavailable' using errcode = '22023';
    end if;

    v_variant_delta := 0;
    v_variant := null;
    v_variant_id := nullif(v_item ->> 'variantId','');
    if v_variant_id is not null then
      select x into v_variant
        from jsonb_array_elements(coalesce(v_product.variants,'[]'::jsonb)) x
       where x ->> 'id' = v_variant_id
       limit 1;
      if v_variant is null then
        raise exception 'Invalid product size or variant' using errcode = '22023';
      end if;
      v_variant_delta := coalesce((v_variant ->> 'priceDelta')::numeric, 0);
    end if;

    v_extras_total := 0;
    for v_extra_id in
      select jsonb_array_elements_text(coalesce(v_item -> 'extraIds','[]'::jsonb))
    loop
      select x into v_extra
        from jsonb_array_elements(coalesce(v_product.extras,'[]'::jsonb)) x
       where x ->> 'id' = v_extra_id
       limit 1;
      if v_extra is null then
        raise exception 'Invalid product extra' using errcode = '22023';
      end if;
      v_extra_price := coalesce((v_extra ->> 'price')::numeric, 0);
      if v_extra_price < 0 or v_extra_price > 1000000 then
        raise exception 'Invalid extra price configuration' using errcode = '22023';
      end if;
      v_extras_total := v_extras_total + v_extra_price;
    end loop;

    v_unit := coalesce(
      case when v_product.discount_price > 0 and v_product.discount_price < v_product.price
        then v_product.discount_price else v_product.price end, 0
    ) + v_variant_delta + v_extras_total;
    v_line := v_unit * v_qty;

    insert into public.order_items(order_id, product_id, product_name, unit_price, quantity, line_total, note)
    values (
      v_order_id, v_product.id, v_product.name, v_unit, v_qty, v_line,
      left(coalesce(v_item ->> 'note',''), 200)
    ) returning id into v_item_id;

    if v_variant is not null then
      insert into public.order_item_customizations(order_item_id, customization_type, source_item_id, name_snapshot, unit_price_delta)
      values (v_item_id, 'option', null, coalesce(v_variant -> 'name','{}'::jsonb), v_variant_delta);
    end if;

    for v_extra_id in
      select jsonb_array_elements_text(coalesce(v_item -> 'extraIds','[]'::jsonb))
    loop
      select x into v_extra
        from jsonb_array_elements(coalesce(v_product.extras,'[]'::jsonb)) x
       where x ->> 'id' = v_extra_id
       limit 1;
      insert into public.order_item_customizations(order_item_id, customization_type, source_item_id, name_snapshot, unit_price_delta)
      values (v_item_id, 'extra', null, coalesce(v_extra -> 'name','{}'::jsonb), coalesce((v_extra ->> 'price')::numeric,0));
    end loop;

    v_removed := coalesce(v_item -> 'removedIngredients','[]'::jsonb);
    if jsonb_typeof(v_removed) <> 'array' or jsonb_array_length(v_removed) > 30 then
      raise exception 'Invalid removed ingredients list' using errcode = '22023';
    end if;
    for v_name in select value from jsonb_array_elements(v_removed)
    loop
      v_names := coalesce(v_name -> 'name', '{}'::jsonb);
      v_valid := false;
      if jsonb_typeof(v_product.ingredients -> 'ar') = 'array' and (v_product.ingredients -> 'ar') ? (v_names ->> 'ar') then v_valid := true; end if;
      if jsonb_typeof(v_product.ingredients -> 'fr') = 'array' and (v_product.ingredients -> 'fr') ? (v_names ->> 'fr') then v_valid := true; end if;
      if jsonb_typeof(v_product.ingredients -> 'en') = 'array' and (v_product.ingredients -> 'en') ? (v_names ->> 'en') then v_valid := true; end if;
      if not v_valid then
        raise exception 'Invalid ingredient customization' using errcode = '22023';
      end if;
      insert into public.order_item_customizations(order_item_id, customization_type, source_item_id, name_snapshot, unit_price_delta)
      values (v_item_id, 'removed_ingredient', null, v_names, 0);
    end loop;

    v_subtotal := v_subtotal + v_line;
  end loop;

  update public.orders
     set subtotal = v_subtotal, total = v_subtotal, status = 'waiter_notified',
         waiter_notified_at = now(), updated_at = now()
   where id = v_order_id;

  insert into public.notifications(order_id, notification_type, payload)
  values (v_order_id, 'new_order', jsonb_build_object('orderNumber',v_order_number,'tableId',v_table_id));

  return jsonb_build_object('orderId',v_order_id,'orderNumber',v_order_number,
    'status','waiter_notified','subtotal',v_subtotal,'total',v_subtotal,'replayed',false);
end;
$$;

create or replace function public.waiter_take_order(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_waiter_id uuid := public.current_waiter_id();
begin
  if v_waiter_id is null then
    raise exception 'Waiter authentication required' using errcode = '42501';
  end if;
  if not exists (select 1 from public.waiters where id = v_waiter_id and is_active and auth_user_id = auth.uid()) then
    raise exception 'Waiter account is inactive' using errcode = '42501';
  end if;
  update public.orders
     set waiter_id = v_waiter_id, status = 'taken', taken_at = now(), updated_at = now()
   where id = p_order_id and status = 'waiter_notified' and waiter_id is null;
  if not found then return false; end if;
  update public.notifications set read_at = now()
   where order_id = p_order_id and (waiter_id is null or waiter_id = v_waiter_id);
  return true;
end;
$$;

-- Replace administrator-only order policies with explicit waiter read scope.
drop policy if exists "Admins manage orders" on public.orders;
drop policy if exists "Admins manage order items" on public.order_items;
drop policy if exists "Admins manage order item customizations" on public.order_item_customizations;
drop policy if exists "Admins manage notifications" on public.notifications;
drop policy if exists "Admins manage waiters" on public.waiters;

create policy "Admins and assigned waiters read orders" on public.orders
for select to authenticated
using (public.is_restaurant_admin() or (public.current_waiter_id() is not null and (waiter_id = public.current_waiter_id() or status = 'waiter_notified')));

create policy "Admins and waiters read order items" on public.order_items
for select to authenticated
using (public.is_restaurant_admin() or exists (
  select 1 from public.orders o where o.id = order_id
  and (o.waiter_id = public.current_waiter_id() or o.status = 'waiter_notified')
));

create policy "Admins and waiters read customizations" on public.order_item_customizations
for select to authenticated
using (public.is_restaurant_admin() or exists (
  select 1 from public.order_items oi join public.orders o on o.id = oi.order_id
  where oi.id = order_item_id
  and (o.waiter_id = public.current_waiter_id() or o.status = 'waiter_notified')
));

create policy "Admins and waiters read notifications" on public.notifications
for select to authenticated
using (public.is_restaurant_admin() or (public.current_waiter_id() is not null and (waiter_id = public.current_waiter_id() or waiter_id is null)));

create policy "Admins manage waiters" on public.waiters
for all to authenticated
using (public.is_restaurant_admin())
with check (public.is_restaurant_admin());

-- Remove broad direct writes. All customer inserts and waiter state changes go through audited RPCs.
revoke all on public.orders, public.order_items, public.order_item_customizations, public.notifications, public.waiters from anon, authenticated;
grant select on public.orders, public.order_items, public.order_item_customizations, public.notifications to authenticated;
grant select on public.waiters to authenticated;
grant execute on function public.submit_dine_in_order(text,jsonb,text,text) to anon, authenticated;
grant execute on function public.rotate_table_qr_token(uuid) to authenticated;
grant execute on function public.waiter_take_order(uuid) to authenticated;
grant execute on function public.is_restaurant_admin() to authenticated;
grant execute on function public.current_waiter_id() to authenticated;

-- Keep table credential hashes private; existing public table display columns remain readable.
revoke select on public.restaurant_tables from anon, authenticated;
grant select (id, table_number, legacy_id, code, label, zone, seats, qr_type, target_path, is_active, created_at, updated_at)
on public.restaurant_tables to anon, authenticated;

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='orders') then
    alter publication supabase_realtime add table public.orders;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='order_items') then
    alter publication supabase_realtime add table public.order_items;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='notifications') then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;
