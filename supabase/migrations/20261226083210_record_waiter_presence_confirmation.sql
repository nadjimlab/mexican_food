-- The waiter records the in-person presence check when accepting an unassigned order.
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS presence_confirmed_at timestamptz;

CREATE OR REPLACE FUNCTION public.waiter_take_order(p_order_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_waiter_id uuid := public.current_waiter_id();
BEGIN
  IF v_waiter_id IS NULL THEN
    RAISE EXCEPTION 'Waiter authentication required' USING errcode = '42501';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.waiters
    WHERE id = v_waiter_id AND is_active AND auth_user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Waiter account is inactive' USING errcode = '42501';
  END IF;

  UPDATE public.orders
     SET waiter_id = v_waiter_id,
         status = 'taken',
         taken_at = now(),
         presence_confirmed_at = now(),
         updated_at = now()
   WHERE id = p_order_id
     AND status = 'waiter_notified'
     AND waiter_id IS NULL;
  IF NOT FOUND THEN RETURN false; END IF;

  UPDATE public.notifications
     SET read_at = now()
   WHERE order_id = p_order_id
     AND (waiter_id IS NULL OR waiter_id = v_waiter_id);
  RETURN true;
END;
$function$;

REVOKE ALL ON FUNCTION public.waiter_take_order(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.waiter_take_order(uuid) TO authenticated;
