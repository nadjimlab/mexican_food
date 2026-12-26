-- Waiter may move only their own taken order into preparation.
CREATE OR REPLACE FUNCTION public.waiter_start_preparing(p_order_id uuid)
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
     SET status = 'preparing', updated_at = now()
   WHERE id = p_order_id
     AND waiter_id = v_waiter_id
     AND status = 'taken';
  RETURN FOUND;
END;
$function$;

REVOKE ALL ON FUNCTION public.waiter_start_preparing(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.waiter_start_preparing(uuid) TO authenticated;

-- A customer can read only a minimal status snapshot for an order at the
-- table whose high-entropy QR token they possess. No table-wide SELECT grant
-- or customer-facing order-table policy is introduced.
CREATE OR REPLACE FUNCTION public.get_dine_in_order_status(
  p_table_token text,
  p_order_number bigint
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_table_id uuid;
  v_order public.orders%rowtype;
  v_items jsonb;
BEGIN
  IF p_table_token IS NULL OR length(p_table_token) < 32 OR length(p_table_token) > 128
     OR p_order_number IS NULL OR p_order_number < 1 THEN
    RAISE EXCEPTION 'Valid table QR and order number are required' USING errcode = '22023';
  END IF;

  SELECT id INTO v_table_id
    FROM public.restaurant_tables
   WHERE is_active
     AND qr_token_hash = encode(extensions.digest(p_table_token, 'sha256'), 'hex')
   LIMIT 1;

  IF v_table_id IS NULL THEN
    RAISE EXCEPTION 'Invalid or inactive table QR' USING errcode = '42501';
  END IF;

  SELECT * INTO v_order
    FROM public.orders
   WHERE table_id = v_table_id
     AND order_number = p_order_number
     AND source = 'customer_qr'
   LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found for this table' USING errcode = 'P0002';
  END IF;

  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'name', oi.product_name,
    'quantity', oi.quantity,
    'lineTotal', oi.line_total,
    'note', oi.note
  ) ORDER BY oi.created_at), '[]'::jsonb)
    INTO v_items
    FROM public.order_items oi
   WHERE oi.order_id = v_order.id;

  RETURN jsonb_build_object(
    'orderNumber', v_order.order_number,
    'status', v_order.status::text,
    'total', v_order.total,
    'createdAt', v_order.created_at,
    'items', v_items
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.get_dine_in_order_status(text, bigint) FROM PUBLIC, authenticated;
GRANT EXECUTE ON FUNCTION public.get_dine_in_order_status(text, bigint) TO anon, authenticated;
