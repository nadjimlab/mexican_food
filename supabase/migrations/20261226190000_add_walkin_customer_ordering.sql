-- Add a hidden system location for in-restaurant orders that are not associated with a table.
-- It reuses the existing secure dine-in order RPC and server-side price validation.
insert into public.restaurant_tables
  (table_number, legacy_id, code, label, zone, seats, qr_type, target_path, is_active, qr_token_hash, legacy_payload)
values
  (500, 'mf39-walkin', 'WALKIN', 'بدون طاولة', 'Walk-in', 1, 'walkin', '/menu',
   true, encode(extensions.digest('MF39-WALKIN-ORDERING-TOKEN-2026-INSIDE-ONLY', 'sha256'), 'hex'),
   '{"id":"mf39-walkin","code":"WALKIN","label":{"ar":"بدون طاولة","fr":"Sans table","en":"No table"},"zone":"Walk-in","seats":1,"qrType":"walkin","targetPath":"/menu","isActive":true}'::jsonb)
on conflict (table_number) do update set
  legacy_id=excluded.legacy_id,
  code=excluded.code,
  label=excluded.label,
  zone=excluded.zone,
  seats=excluded.seats,
  qr_type=excluded.qr_type,
  target_path=excluded.target_path,
  is_active=true,
  qr_token_hash=excluded.qr_token_hash,
  legacy_payload=excluded.legacy_payload;
