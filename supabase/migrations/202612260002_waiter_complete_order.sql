create or replace function public.waiter_complete_order(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare v_waiter_id uuid := public.current_waiter_id();
begin
  if v_waiter_id is null then raise exception 'Waiter authentication required' using errcode='42501'; end if;
  if not exists(select 1 from public.waiters where id=v_waiter_id and is_active and auth_user_id=auth.uid()) then
    raise exception 'Waiter account is inactive' using errcode='42501';
  end if;
  update public.orders
     set status='served', served_at=now(), updated_at=now()
   where id=p_order_id and waiter_id=v_waiter_id and status='taken';
  return found;
end;
$$;
grant execute on function public.waiter_complete_order(uuid) to authenticated;