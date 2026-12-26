-- Add the explicit in-preparation state without rewriting existing order rows.
ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'preparing' AFTER 'taken';
