-- Allow authenticated waiter-role accounts to see unassigned incoming dine-in orders.
-- Once a waiter accepts an order, existing waiter_id scoping applies.
drop policy if exists "Admins and assigned waiters read orders" on public.orders;
create policy "Admins and waiters read incoming orders" on public.orders
for select to authenticated
using (
  public.is_restaurant_admin()
  or (
    public.current_waiter_id() is not null
    and waiter_id = public.current_waiter_id()
  )
  or (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'waiter'
    and status = 'waiter_notified'
    and waiter_id is null
  )
);

drop policy if exists "Admins and waiters read order items" on public.order_items;
create policy "Admins and waiters read order items" on public.order_items
for select to authenticated
using (
  public.is_restaurant_admin()
  or exists (
    select 1 from public.orders o
    where o.id = order_id
      and (
        (public.current_waiter_id() is not null and o.waiter_id = public.current_waiter_id())
        or (
          (auth.jwt() -> 'app_metadata' ->> 'role') = 'waiter'
          and o.status = 'waiter_notified'
          and o.waiter_id is null
        )
      )
  )
);

drop policy if exists "Admins and waiters read customizations" on public.order_item_customizations;
create policy "Admins and waiters read customizations" on public.order_item_customizations
for select to authenticated
using (
  public.is_restaurant_admin()
  or exists (
    select 1
    from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where oi.id = order_item_id
      and (
        (public.current_waiter_id() is not null and o.waiter_id = public.current_waiter_id())
        or (
          (auth.jwt() -> 'app_metadata' ->> 'role') = 'waiter'
          and o.status = 'waiter_notified'
          and o.waiter_id is null
        )
      )
  )
);
