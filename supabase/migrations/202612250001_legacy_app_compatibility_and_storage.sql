-- Compatibility layer for the existing MEXICAN FOOD 39 UI.
-- Keeps the established normalized Supabase schema and adds legacy UI payloads
-- while the application data model is migrated incrementally.

alter table public.categories
  add column if not exists legacy_id text,
  add column if not exists is_demo boolean not null default false,
  add column if not exists legacy_payload jsonb not null default '{}'::jsonb;
create unique index if not exists categories_legacy_id_unique on public.categories (legacy_id);

alter table public.products
  add column if not exists legacy_id text,
  add column if not exists category_legacy_id text,
  add column if not exists ingredients jsonb not null default '{}'::jsonb,
  add column if not exists ingredient_options jsonb not null default '[]'::jsonb,
  add column if not exists variants jsonb not null default '[]'::jsonb,
  add column if not exists extras jsonb not null default '[]'::jsonb,
  add column if not exists legacy_payload jsonb not null default '{}'::jsonb;
create unique index if not exists products_legacy_id_unique on public.products (legacy_id);

alter table public.restaurant_settings
  add column if not exists legacy_payload jsonb not null default '{}'::jsonb;

alter table public.restaurant_tables
  add column if not exists legacy_id text,
  add column if not exists code text,
  add column if not exists label jsonb not null default '{}'::jsonb,
  add column if not exists zone text not null default 'Main Hall',
  add column if not exists seats integer not null default 4,
  add column if not exists qr_type text not null default 'table',
  add column if not exists target_path text not null default '/menu',
  add column if not exists legacy_payload jsonb not null default '{}'::jsonb;
create unique index if not exists restaurant_tables_legacy_id_unique on public.restaurant_tables (legacy_id);
create unique index if not exists restaurant_tables_code_uidx on public.restaurant_tables (code) where code is not null;

create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  legacy_id text unique,
  title jsonb not null,
  subtitle jsonb not null default '{}'::jsonb,
  badge_text jsonb not null default '{}'::jsonb,
  discount_percent numeric(6,2) not null default 0 check (discount_percent between 0 and 100),
  is_active boolean not null default true,
  product_legacy_id text,
  starts_at timestamptz,
  ends_at timestamptz,
  legacy_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.promotions enable row level security;
drop policy if exists "Public can read active promotions" on public.promotions;
create policy "Public can read active promotions"
  on public.promotions for select to anon, authenticated using (is_active = true);
drop policy if exists "Admins manage promotions" on public.promotions;
create policy "Admins manage promotions"
  on public.promotions for all to authenticated
  using ((select auth.jwt()->'app_metadata'->>'role') in ('owner','admin'))
  with check ((select auth.jwt()->'app_metadata'->>'role') in ('owner','admin'));

drop policy if exists "Public can read active restaurant tables" on public.restaurant_tables;
create policy "Public can read active restaurant tables"
  on public.restaurant_tables for select to anon, authenticated using (is_active = true);

-- The QR token hash is intentionally not readable by browser clients.
revoke all on public.restaurant_tables from anon;
grant select (
  id, table_number, legacy_id, code, label, zone, seats,
  qr_type, target_path, is_active, legacy_payload, created_at, updated_at
) on public.restaurant_tables to anon;
revoke select on public.restaurant_tables from authenticated;
grant select (
  id, table_number, legacy_id, code, label, zone, seats,
  qr_type, target_path, is_active, legacy_payload, created_at, updated_at
) on public.restaurant_tables to authenticated;

drop policy if exists "Admins insert audit logs" on public.audit_logs;
create policy "Admins insert audit logs"
  on public.audit_logs for insert to authenticated
  with check (
    (select auth.jwt()->'app_metadata'->>'role') in ('owner','admin')
    and (actor_user_id is null or actor_user_id = auth.uid())
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('restaurant-assets', 'restaurant-assets', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read restaurant assets" on storage.objects;
create policy "Public read restaurant assets"
  on storage.objects for select to anon, authenticated using (bucket_id = 'restaurant-assets');
drop policy if exists "Owners upload restaurant assets" on storage.objects;
create policy "Owners upload restaurant assets"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'restaurant-assets' and (select auth.jwt()->'app_metadata'->>'role') in ('owner','admin'));
drop policy if exists "Owners update restaurant assets" on storage.objects;
create policy "Owners update restaurant assets"
  on storage.objects for update to authenticated
  using (bucket_id = 'restaurant-assets' and (select auth.jwt()->'app_metadata'->>'role') in ('owner','admin'))
  with check (bucket_id = 'restaurant-assets' and (select auth.jwt()->'app_metadata'->>'role') in ('owner','admin'));
drop policy if exists "Owners delete restaurant assets" on storage.objects;
create policy "Owners delete restaurant assets"
  on storage.objects for delete to authenticated
  using (bucket_id = 'restaurant-assets' and (select auth.jwt()->'app_metadata'->>'role') in ('owner','admin'));

do $$
declare
  target_table text;
begin
  foreach target_table in array array['categories','products','restaurant_settings','restaurant_tables','promotions','audit_logs']
  loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = target_table
    ) then
      execute format('alter publication supabase_realtime add table public.%I', target_table);
    end if;
  end loop;
end $$;
