-- MEXICAN FOOD 39 (El Oued, Algeria) – Demo Catalog Seed (DZD)
-- Note: All prices below are DEMO DATA ONLY.

DO $$
DECLARE
  v_rest_id UUID;
  v_cat_burgers UUID;
  v_cat_tacos UUID;
  v_cat_pizza UUID;
  v_cat_sandwiches UUID;
  v_cat_panini UUID;
  v_cat_snacks UUID;
  v_cat_drinks UUID;
  v_cat_combos UUID;
  v_cat_extras UUID;
BEGIN
  INSERT INTO restaurants (slug, name, city, country, currency)
  VALUES ('mexican-food-39', 'MEXICAN FOOD 39', 'El Oued', 'Algeria', 'DZD')
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO v_rest_id;

  INSERT INTO restaurant_settings (
    restaurant_id, tagline_ar, tagline_fr, tagline_en,
    welcome_ar, welcome_fr, welcome_en,
    address, opening_hours_ar, opening_hours_fr, opening_hours_en,
    delivery_fee, free_delivery_threshold, demo_mode_active
  ) VALUES (
    v_rest_id,
    'نكهة مكسيكية جريئة في قلب الوادي',
    'Saveurs mexicaines audacieuses au cœur d’El Oued',
    'Bold Mexican Street-Grill Flavors in El Oued',
    'مرحباً بكم في MEXICAN FOOD 39',
    'Bienvenue chez MEXICAN FOOD 39',
    'Welcome to MEXICAN FOOD 39',
    'Centre Ville, El Oued',
    '11:00 – 00:00',
    '11h00 – 00h00',
    '11:00 AM – 12:00 AM',
    200, 2500, TRUE
  ) ON CONFLICT (restaurant_id) DO NOTHING;

  INSERT INTO categories (restaurant_id, slug, name_ar, name_fr, name_en, display_order, is_demo)
  VALUES
    (v_rest_id, 'burgers', 'برغر', 'Burgers', 'Burgers', 1, TRUE),
    (v_rest_id, 'tacos', 'تاكوس', 'Tacos', 'Tacos', 2, TRUE),
    (v_rest_id, 'pizza', 'بيتزا', 'Pizza', 'Pizza', 3, TRUE),
    (v_rest_id, 'sandwiches', 'سندويشات', 'Sandwiches', 'Sandwiches', 4, TRUE),
    (v_rest_id, 'panini', 'بانيني', 'Panini', 'Panini', 5, TRUE),
    (v_rest_id, 'snacks', 'مقبلات وسناكس', 'Snacks', 'Snacks', 6, TRUE),
    (v_rest_id, 'drinks', 'مشروبات', 'Boissons', 'Drinks', 7, TRUE),
    (v_rest_id, 'combos', 'وجبات وكومبو', 'Menu & Combos', 'Menu & Combos', 8, TRUE),
    (v_rest_id, 'extras-sauces', 'إضافات وصلصات', 'Extras & Sauces', 'Extras & Sauces', 9, TRUE)
  ON CONFLICT (restaurant_id, slug) DO NOTHING;

  SELECT id INTO v_cat_burgers FROM categories WHERE restaurant_id = v_rest_id AND slug = 'burgers';
  SELECT id INTO v_cat_tacos FROM categories WHERE restaurant_id = v_rest_id AND slug = 'tacos';
  SELECT id INTO v_cat_pizza FROM categories WHERE restaurant_id = v_rest_id AND slug = 'pizza';
  SELECT id INTO v_cat_sandwiches FROM categories WHERE restaurant_id = v_rest_id AND slug = 'sandwiches';
  SELECT id INTO v_cat_panini FROM categories WHERE restaurant_id = v_rest_id AND slug = 'panini';
  SELECT id INTO v_cat_snacks FROM categories WHERE restaurant_id = v_rest_id AND slug = 'snacks';
  SELECT id INTO v_cat_drinks FROM categories WHERE restaurant_id = v_rest_id AND slug = 'drinks';
  SELECT id INTO v_cat_combos FROM categories WHERE restaurant_id = v_rest_id AND slug = 'combos';
  SELECT id INTO v_cat_extras FROM categories WHERE restaurant_id = v_rest_id AND slug = 'extras-sauces';

  INSERT INTO products (restaurant_id, category_id, slug, price, is_featured, is_demo, display_order)
  VALUES
    (v_rest_id, v_cat_burgers, 'classic-burger', 650, FALSE, TRUE, 1),
    (v_rest_id, v_cat_burgers, 'mexican-burger', 850, TRUE, TRUE, 2),
    (v_rest_id, v_cat_burgers, 'double-cheese-burger', 950, TRUE, TRUE, 3),
    (v_rest_id, v_cat_burgers, 'chicken-burger', 750, FALSE, TRUE, 4),
    (v_rest_id, v_cat_tacos, 'chicken-tacos', 650, FALSE, TRUE, 5),
    (v_rest_id, v_cat_tacos, 'beef-tacos', 750, FALSE, TRUE, 6),
    (v_rest_id, v_cat_tacos, 'mixed-tacos', 850, TRUE, TRUE, 7),
    (v_rest_id, v_cat_pizza, 'margherita-pizza', 700, FALSE, TRUE, 8),
    (v_rest_id, v_cat_pizza, 'chicken-pizza', 950, FALSE, TRUE, 9),
    (v_rest_id, v_cat_pizza, 'mexican-pizza', 1200, TRUE, TRUE, 10),
    (v_rest_id, v_cat_pizza, 'four-cheese-pizza', 1100, FALSE, TRUE, 11),
    (v_rest_id, v_cat_sandwiches, 'chicken-sandwich', 500, FALSE, TRUE, 12),
    (v_rest_id, v_cat_sandwiches, 'mexican-sandwich', 650, FALSE, TRUE, 13),
    (v_rest_id, v_cat_panini, 'chicken-panini', 600, FALSE, TRUE, 14),
    (v_rest_id, v_cat_snacks, 'french-fries', 250, FALSE, TRUE, 15),
    (v_rest_id, v_cat_snacks, 'nuggets', 450, FALSE, TRUE, 16),
    (v_rest_id, v_cat_snacks, 'chicken-tenders', 550, FALSE, TRUE, 17),
    (v_rest_id, v_cat_drinks, 'mineral-water', 100, FALSE, TRUE, 18),
    (v_rest_id, v_cat_drinks, 'chilled-soda', 150, FALSE, TRUE, 19),
    (v_rest_id, v_cat_drinks, 'fresh-juice', 250, FALSE, TRUE, 20),
    (v_rest_id, v_cat_combos, 'burger-combo', 950, FALSE, TRUE, 21),
    (v_rest_id, v_cat_combos, 'mexican-combo', 1150, TRUE, TRUE, 22),
    (v_rest_id, v_cat_combos, 'family-combo', 2200, TRUE, TRUE, 23)
  ON CONFLICT (restaurant_id, slug) DO NOTHING;

  INSERT INTO tables (restaurant_id, code, label_ar, label_fr, label_en, zone, seats)
  VALUES
    (v_rest_id, 'T01', 'طاولة 01', 'Table 01', 'Table 01', 'Main Hall', 4),
    (v_rest_id, 'T02', 'طاولة 02', 'Table 02', 'Table 02', 'Main Hall', 2),
    (v_rest_id, 'T03', 'طاولة 03', 'Table 03', 'Table 03', 'Main Hall', 4),
    (v_rest_id, 'T04', 'طاولة 04', 'Table 04', 'Table 04', 'Terrace', 4)
  ON CONFLICT (restaurant_id, code) DO NOTHING;
END $$;
