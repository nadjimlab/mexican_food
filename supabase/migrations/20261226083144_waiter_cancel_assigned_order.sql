-- A waiter may cancel only an order already assigned to their own account.
CREATE OR REPLACE FUNCTION public.waiter_cancel_order(p_order_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_waiter_id uuid := public.current_waiter_id();
BEGIN
  IF v_waiter_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.waiters
    WHERE id = v_waiter_id AND is_active AND auth_user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Waiter authentication required' USING errcode = '42501';
  END IF;

  UPDATE public.orders
     SET status = 'cancelled', cancelled_at = now(), updated_at = now()
   WHERE id = p_order_id
     AND waiter_id = v_waiter_id
     AND status IN ('taken', 'preparing');
  RETURN FOUND;
END;
$function$;

REVOKE ALL ON FUNCTION public.waiter_cancel_order(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.waiter_cancel_order(uuid) TO authenticated;
