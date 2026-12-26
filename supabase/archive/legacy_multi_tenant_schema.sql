-- MEXICAN FOOD 39 (El Oued, Algeria)
-- Complete PostgreSQL / Supabase Migration Schema
-- Covers: profiles, restaurants, restaurant_settings, categories, products,
--         product_translations, product_variants, product_extras, tables,
--         orders, order_items, order_item_extras, qr_codes, promotions, activity_logs

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Automatic updated_at trigger function
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. profiles (Admin / Staff role mapping linked to auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'staff' CHECK (role IN ('owner', 'manager', 'staff')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. restaurants
CREATE TABLE IF NOT EXISTS restaurants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'El Oued',
  country TEXT NOT NULL DEFAULT 'Algeria',
  currency TEXT NOT NULL DEFAULT 'DZD',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. restaurant_settings
CREATE TABLE IF NOT EXISTS restaurant_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE UNIQUE,
  tagline_ar TEXT NOT NULL DEFAULT '',
  tagline_fr TEXT NOT NULL DEFAULT '',
  tagline_en TEXT NOT NULL DEFAULT '',
  welcome_ar TEXT NOT NULL DEFAULT '',
  welcome_fr TEXT NOT NULL DEFAULT '',
  welcome_en TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT 'Centre Ville, El Oued',
  phone_number TEXT NOT NULL DEFAULT '',
  whatsapp_number TEXT NOT NULL DEFAULT '',
  opening_hours_ar TEXT NOT NULL DEFAULT '',
  opening_hours_fr TEXT NOT NULL DEFAULT '',
  opening_hours_en TEXT NOT NULL DEFAULT '',
  delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 200 CHECK (delivery_fee >= 0),
  free_delivery_threshold NUMERIC(10, 2) NOT NULL DEFAULT 2500 CHECK (free_delivery_threshold >= 0),
  delivery_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  dine_in_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  takeaway_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  default_language TEXT NOT NULL DEFAULT 'fr' CHECK (default_language IN ('ar', 'fr', 'en')),
  logo_url TEXT NOT NULL DEFAULT '/icon.svg',
  cover_image_url TEXT NOT NULL DEFAULT '',
  instagram_url TEXT NOT NULL DEFAULT '',
  facebook_url TEXT NOT NULL DEFAULT '',
  tiktok_url TEXT NOT NULL DEFAULT '',
  demo_mode_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. categories
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  name_fr TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_ar TEXT NOT NULL DEFAULT '',
  description_fr TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (restaurant_id, slug)
);

-- 5. products
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  discount_price NUMERIC(10, 2) CHECK (discount_price IS NULL OR discount_price >= 0),
  image_url TEXT NOT NULL DEFAULT '',
  gallery_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  prep_time_minutes INTEGER NOT NULL DEFAULT 12 CHECK (prep_time_minutes >= 1),
  spicy_level INTEGER NOT NULL DEFAULT 0 CHECK (spicy_level BETWEEN 0 AND 3),
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (restaurant_id, slug)
);

-- 6. product_translations
CREATE TABLE IF NOT EXISTS product_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  language TEXT NOT NULL CHECK (language IN ('ar', 'fr', 'en')),
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (product_id, language)
);

-- 7. product_variants (Sizes / Formats)
CREATE TABLE IF NOT EXISTS product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name_ar TEXT NOT NULL,
  name_fr TEXT NOT NULL,
  name_en TEXT NOT NULL,
  price_delta NUMERIC(10, 2) NOT NULL DEFAULT 0,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. product_extras (Optional extras & sauces)
CREATE TABLE IF NOT EXISTS product_extras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  extra_type TEXT NOT NULL DEFAULT 'extra' CHECK (extra_type IN ('extra', 'sauce')),
  name_ar TEXT NOT NULL,
  name_fr TEXT NOT NULL,
  name_en TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. tables
CREATE TABLE IF NOT EXISTS tables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  label_ar TEXT NOT NULL,
  label_fr TEXT NOT NULL,
  label_en TEXT NOT NULL,
  zone TEXT NOT NULL DEFAULT 'Main Hall',
  seats INTEGER NOT NULL DEFAULT 4 CHECK (seats >= 1),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (restaurant_id, code)
);

-- 10. qr_codes
CREATE TABLE IF NOT EXISTS qr_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  table_id UUID REFERENCES tables(id) ON DELETE SET NULL,
  qr_type TEXT NOT NULL CHECK (qr_type IN ('restaurant', 'table', 'takeaway')),
  target_path TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. promotions
CREATE TABLE IF NOT EXISTS promotions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  title_ar TEXT NOT NULL,
  title_fr TEXT NOT NULL,
  title_en TEXT NOT NULL,
  subtitle_ar TEXT NOT NULL DEFAULT '',
  subtitle_fr TEXT NOT NULL DEFAULT '',
  subtitle_en TEXT NOT NULL DEFAULT '',
  badge_text TEXT NOT NULL DEFAULT 'Promo',
  discount_percent NUMERIC(5, 2) NOT NULL DEFAULT 0 CHECK (discount_percent BETWEEN 0 AND 90),
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. orders
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  table_id UUID REFERENCES tables(id) ON DELETE SET NULL,
  order_number TEXT UNIQUE NOT NULL,
  order_type TEXT NOT NULL CHECK (order_type IN ('dine_in', 'takeaway', 'delivery')),
  table_code TEXT NOT NULL DEFAULT '',
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  delivery_address TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  language TEXT NOT NULL DEFAULT 'fr' CHECK (language IN ('ar', 'fr', 'en')),
  subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0),
  delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0),
  total NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'preparing', 'ready', 'completed', 'rejected', 'cancelled')),
  channel TEXT NOT NULL DEFAULT 'web' CHECK (channel IN ('web', 'whatsapp')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. order_items
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  variant_id UUID REFERENCES product_variants(id),
  product_name_snapshot TEXT NOT NULL,
  variant_name_snapshot TEXT,
  quantity INTEGER NOT NULL CHECK (quantity >= 1),
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
  line_total NUMERIC(10, 2) NOT NULL CHECK (line_total >= 0),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. order_item_extras
CREATE TABLE IF NOT EXISTS order_item_extras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_item_id UUID NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
  product_extra_id UUID REFERENCES product_extras(id),
  name_snapshot TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. activity_logs
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE SET NULL,
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  summary TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_categories_restaurant_order ON categories(restaurant_id, display_order);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id, display_order);
CREATE INDEX IF NOT EXISTS idx_orders_restaurant_status ON orders(restaurant_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON activity_logs(created_at DESC);

-- Server-side Price Validation Trigger on order_items
CREATE OR REPLACE FUNCTION validate_order_item_price()
RETURNS TRIGGER AS $$
DECLARE
  prod_price NUMERIC(10, 2);
  prod_discount NUMERIC(10, 2);
  var_delta NUMERIC(10, 2) := 0;
  base_price NUMERIC(10, 2);
BEGIN
  SELECT price, discount_price INTO prod_price, prod_discount
  FROM products WHERE id = NEW.product_id AND is_available = TRUE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product % is unavailable or does not exist', NEW.product_id;
  END IF;

  IF NEW.variant_id IS NOT NULL THEN
    SELECT COALESCE(price_delta, 0) INTO var_delta
    FROM product_variants WHERE id = NEW.variant_id AND product_id = NEW.product_id;
  END IF;

  base_price := COALESCE(NULLIF(prod_discount, 0), prod_price) + var_delta;
  IF NEW.unit_price < base_price THEN
    RAISE EXCEPTION 'Invalid unit_price submitted (%) < authoritative (%)', NEW.unit_price, base_price;
  END IF;
  IF NEW.line_total <> NEW.unit_price * NEW.quantity THEN
    NEW.line_total := NEW.unit_price * NEW.quantity;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_validate_order_item_price
BEFORE INSERT ON order_items
FOR EACH ROW EXECUTE FUNCTION validate_order_item_price();

-- Updated_at Triggers
DO $$
DECLARE tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'profiles','restaurants','restaurant_settings','categories','products',
    'product_translations','product_variants','product_extras','tables',
    'qr_codes','promotions','orders','order_items','order_item_extras','activity_logs'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated ON %I', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_%I_updated BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()', tbl, tbl);
  END LOOP;
END $$;

-- Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_extras ENABLE ROW LEVEL SECURITY;
ALTER TABLE tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE qr_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_item_extras ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION is_restaurant_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND is_active = TRUE AND role IN ('owner', 'manager')
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Public Read Policies for Menu Catalog & Tables
CREATE POLICY public_read_restaurants ON restaurants FOR SELECT USING (is_active = TRUE);
CREATE POLICY public_read_settings ON restaurant_settings FOR SELECT USING (TRUE);
CREATE POLICY public_read_categories ON categories FOR SELECT USING (is_active = TRUE);
CREATE POLICY public_read_products ON products FOR SELECT USING (TRUE);
CREATE POLICY public_read_translations ON product_translations FOR SELECT USING (TRUE);
CREATE POLICY public_read_variants ON product_variants FOR SELECT USING (TRUE);
CREATE POLICY public_read_extras ON product_extras FOR SELECT USING (TRUE);
CREATE POLICY public_read_tables ON tables FOR SELECT USING (is_active = TRUE);
CREATE POLICY public_read_qr ON qr_codes FOR SELECT USING (is_active = TRUE);
CREATE POLICY public_read_promotions ON promotions FOR SELECT USING (is_active = TRUE);

-- Admin Write Policies
CREATE POLICY admin_all_settings ON restaurant_settings FOR ALL USING (is_restaurant_admin());
CREATE POLICY admin_all_categories ON categories FOR ALL USING (is_restaurant_admin());
CREATE POLICY admin_all_products ON products FOR ALL USING (is_restaurant_admin());
CREATE POLICY admin_all_translations ON product_translations FOR ALL USING (is_restaurant_admin());
CREATE POLICY admin_all_variants ON product_variants FOR ALL USING (is_restaurant_admin());
CREATE POLICY admin_all_extras ON product_extras FOR ALL USING (is_restaurant_admin());
CREATE POLICY admin_all_tables ON tables FOR ALL USING (is_restaurant_admin());
CREATE POLICY admin_all_qr ON qr_codes FOR ALL USING (is_restaurant_admin());
CREATE POLICY admin_all_promotions ON promotions FOR ALL USING (is_restaurant_admin());
CREATE POLICY admin_read_profiles ON profiles FOR SELECT USING (auth.uid() = id OR is_restaurant_admin());
CREATE POLICY admin_manage_orders ON orders FOR ALL USING (is_restaurant_admin());
CREATE POLICY admin_manage_order_items ON order_items FOR ALL USING (is_restaurant_admin());
CREATE POLICY admin_manage_order_extras ON order_item_extras FOR ALL USING (is_restaurant_admin());
CREATE POLICY admin_logs_read_insert ON activity_logs FOR SELECT USING (is_restaurant_admin());
CREATE POLICY admin_logs_insert ON activity_logs FOR INSERT WITH CHECK (is_restaurant_admin());

-- Public Order Creation (Insert-Only, pending status enforced)
CREATE POLICY public_insert_orders ON orders FOR INSERT WITH CHECK (status = 'pending');
CREATE POLICY public_insert_order_items ON order_items FOR INSERT WITH CHECK (TRUE);
CREATE POLICY public_insert_order_extras ON order_item_extras FOR INSERT WITH CHECK (TRUE);
