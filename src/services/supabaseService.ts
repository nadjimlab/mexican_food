import { supabase } from '../lib/supabase';
import {
  DEFAULT_SETTINGS,
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
  DEMO_PROMOTIONS,
  DEMO_TABLES,
} from '../data/demoSeed';
import type {
  ActivityLog,
  AdminActor,
  AdminUser,
  Category,
  DiningTable,
  Product,
  Promotion,
  RestaurantSettings,
} from '../types/restaurant';

type Unsubscribe = () => void;
type Row = Record<string, any>;
const ASSETS_BUCKET = 'restaurant-assets';

function fail(error: { message?: string } | null, fallback: string): void {
  if (error) throw new Error(error.message || fallback);
}

function payloadOf<T extends object>(row: Row): Partial<T> {
  return (row.legacy_payload && typeof row.legacy_payload === 'object'
    ? row.legacy_payload
    : {}) as Partial<T>;
}

function mapSettings(row: Row | null): RestaurantSettings | null {
  if (!row) return null;
  return {
    ...DEFAULT_SETTINGS,
    ...payloadOf<RestaurantSettings>(row),
    id: 'default',
  };
}

function mapCategory(row: Row): Category {
  return {
    ...payloadOf<Category>(row),
    id: row.legacy_id || row.slug || row.id,
    slug: row.slug,
    name: row.name,
    description: row.description || { ar: '', fr: '', en: '' },
    imageUrl: row.image_url || '',
    displayOrder: row.display_order ?? 0,
    isActive: row.is_active ?? true,
    isDemo: row.is_demo ?? false,
  } as Category;
}

function mapProduct(row: Row): Product {
  const legacy = payloadOf<Product>(row);
  return {
    ...legacy,
    id: row.legacy_id || row.slug || row.id,
    categoryId: row.category_legacy_id || legacy.categoryId || row.category_id,
    slug: row.slug,
    name: row.name,
    description: row.description || { ar: '', fr: '', en: '' },
    ingredients: row.ingredients || legacy.ingredients || { ar: '', fr: '', en: '' },
    ingredientOptions: row.ingredient_options || legacy.ingredientOptions || [],
    imageUrl: row.image_url || '',
    galleryUrls: row.gallery_urls || [],
    price: Number(row.price || 0),
    discountPrice: row.discount_price === null ? null : Number(row.discount_price),
    prepTimeMinutes: row.prep_time_minutes ?? 15,
    isAvailable: row.is_available ?? true,
    isFeatured: row.is_featured ?? false,
    isDemo: row.is_demo ?? false,
    spicyLevel: row.spicy_level ?? 0,
    variants: row.variants || [],
    extras: row.extras || [],
    displayOrder: row.display_order ?? 0,
  } as Product;
}

function mapPromotion(row: Row): Promotion {
  return {
    ...payloadOf<Promotion>(row),
    id: row.legacy_id || row.id,
    title: row.title,
    subtitle: row.subtitle || { ar: '', fr: '', en: '' },
    badgeText: row.badge_text || { ar: '', fr: '', en: '' },
    discountPercent: Number(row.discount_percent || 0),
    isActive: row.is_active ?? true,
    productId: row.product_legacy_id || null,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
  } as Promotion;
}

function mapTable(row: Row): DiningTable {
  return {
    ...payloadOf<DiningTable>(row),
    id: row.legacy_id || row.id,
    code: row.code || String(row.table_number),
    label: row.label || { ar: '', fr: '', en: '' },
    zone: row.zone || 'Main Hall',
    seats: row.seats ?? 4,
    qrType: row.qr_type || 'table',
    targetPath: row.target_path || '/menu',
    isActive: row.is_active ?? true,
  } as DiningTable;
}

function watchTable<T>(
  table: string,
  channelName: string,
  load: () => Promise<T[]>,
  onData: (rows: T[]) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  let active = true;
  const refresh = async () => {
    try {
      const rows = await load();
      if (active) onData(rows);
    } catch (error) {
      if (active) onError?.(error);
    }
  };
  void refresh();
  const channel = supabase
    .channel(channelName)
    .on('postgres_changes', { event: '*', schema: 'public', table }, () => void refresh())
    .subscribe((status) => {
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        onError?.(new Error('تعذر الاتصال بالتحديثات الفورية في Supabase.'));
      }
    });
  return () => {
    active = false;
    void supabase.removeChannel(channel);
  };
}

// --- Supabase subscriptions ---

export function subscribeSettings(
  onData: (settings: RestaurantSettings | null) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  let active = true;
  const refresh = async () => {
    const { data, error } = await supabase
      .from('restaurant_settings')
      .select('id, legacy_payload')
      .eq('id', 1)
      .maybeSingle();
    if (!active) return;
    if (error) onError?.(error);
    else onData(mapSettings(data as Row | null));
  };
  void refresh();
  const channel = supabase
    .channel('mf39-settings')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'restaurant_settings' }, () => void refresh())
    .subscribe();
  return () => {
    active = false;
    void supabase.removeChannel(channel);
  };
}

export function subscribeCategories(
  onData: (categories: Category[]) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  return watchTable('categories', 'mf39-categories', async () => {
    const { data, error } = await supabase.from('categories').select('*').order('display_order').limit(100);
    fail(error, 'تعذر تحميل التصنيفات من Supabase.');
    return (data || []).map((row) => mapCategory(row as Row));
  }, onData, onError);
}

export function subscribeProducts(
  onData: (products: Product[]) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  return watchTable('products', 'mf39-products', async () => {
    const { data, error } = await supabase.from('products').select('*').order('display_order').limit(250);
    fail(error, 'تعذر تحميل المنتجات من Supabase.');
    return (data || []).map((row) => mapProduct(row as Row));
  }, onData, onError);
}

export function subscribePromotions(
  onData: (promotions: Promotion[]) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  return watchTable('promotions', 'mf39-promotions', async () => {
    const { data, error } = await supabase.from('promotions').select('*').order('created_at', { ascending: false }).limit(50);
    fail(error, 'تعذر تحميل العروض من Supabase.');
    return (data || []).map((row) => mapPromotion(row as Row));
  }, onData, onError);
}

export function subscribeTables(
  onData: (tables: DiningTable[]) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  return watchTable('restaurant_tables', 'mf39-tables', async () => {
    const { data, error } = await supabase.from('restaurant_tables').select('*').order('table_number').limit(100);
    fail(error, 'تعذر تحميل الطاولات من Supabase.');
    return (data || []).map((row) => mapTable(row as Row));
  }, onData, onError);
}

export function subscribeActivityLogs(
  onData: (logs: ActivityLog[]) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  return watchTable('audit_logs', 'mf39-audit-logs', async () => {
    const { data, error } = await supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(40);
    fail(error, 'تعذر تحميل سجل النشاط.');
    return (data || []).map((row) => {
      const item = row as Row;
      return {
        id: String(item.id),
        actorUid: item.actor_user_id || '',
        actorEmail: item.metadata?.actorEmail || 'admin',
        action: item.action,
        entityType: item.entity_type,
        summary: item.metadata?.summary || item.entity_id || '',
        createdAt: item.created_at,
      } as ActivityLog;
    });
  }, onData, onError);
}

// --- Admin identity ---

export async function listAdmins(): Promise<AdminUser[]> {
  const { data, error } = await supabase.auth.getUser();
  fail(error, 'تعذر التحقق من حساب الإدارة.');
  const current = data.user;
  if (!current || !['owner', 'admin'].includes(String(current.app_metadata?.role || ''))) return [];
  return [{
    uid: current.id,
    email: current.email || '',
    displayName: String(current.user_metadata?.display_name || current.email || 'Owner'),
    role: current.app_metadata?.role === 'owner' ? 'owner' : 'manager',
    createdAt: current.created_at,
  }];
}

export async function addAdminUser(_admin: Omit<AdminUser, 'createdAt'>, _actor: AdminActor): Promise<void> {
  throw new Error('لأمان الحسابات، أنشئ حساب المدير أولاً من Supabase Authentication ثم امنحه الدور من app_metadata عبر إجراء إداري موثوق. لا يمكن منح الصلاحية من المتصفح.');
}

export async function removeAdminUser(uid: string, _email: string, _actor: AdminActor): Promise<void> {
  if (uid === (await supabase.auth.getUser()).data.user?.id) {
    throw new Error('لا يمكن حذف صلاحية الحساب الحالي من داخل جلسة الإدارة.');
  }
  throw new Error('إلغاء صلاحيات حساب آخر يتطلب إجراءً إدارياً خادمياً؛ لم نفتح مفاتيح الإدارة داخل المتصفح.');
}

export async function logAdminActivity(
  actor: AdminActor,
  action: string,
  entityType: string,
  summary: string,
): Promise<void> {
  const { error } = await supabase.from('audit_logs').insert({
    actor_user_id: actor.uid,
    action: action.slice(0, 64),
    entity_type: entityType.slice(0, 64),
    entity_id: null,
    metadata: { actorEmail: actor.email || 'admin', summary: summary.slice(0, 300) },
  });
  fail(error, 'تعذر تسجيل النشاط الإداري.');
}

// --- Demo catalog ---

export async function seedDemoDatabase(actor: AdminActor): Promise<void> {
  const settingsPayload = { ...DEFAULT_SETTINGS, demoModeActive: true };
  const { error: settingsError } = await supabase.from('restaurant_settings').upsert({
    id: 1,
    restaurant_name: { ar: settingsPayload.restaurantName, fr: settingsPayload.restaurantName, en: settingsPayload.restaurantName },
    slogan: settingsPayload.tagline,
    phone: settingsPayload.phoneNumber || null,
    whatsapp: settingsPayload.whatsappNumber || null,
    address: { ar: settingsPayload.address, fr: settingsPayload.address, en: settingsPayload.address },
    social_links: {
      instagram: settingsPayload.instagramUrl,
      facebook: settingsPayload.facebookUrl,
      whatsapp: settingsPayload.whatsappUrl,
      tiktok: settingsPayload.tiktokUrl,
    },
    currency_code: settingsPayload.currency,
    is_open: true,
    legacy_payload: settingsPayload,
  }, { onConflict: 'id' });
  fail(settingsError, 'تعذر تهيئة إعدادات المطعم.');

  const categoryRows = DEMO_CATEGORIES.map((category) => ({
    legacy_id: category.id,
    slug: category.slug,
    name: category.name,
    description: category.description,
    image_url: category.imageUrl || null,
    display_order: category.displayOrder,
    is_active: category.isActive,
    is_demo: true,
    legacy_payload: category,
  }));
  const { data: savedCategories, error: categoryError } = await supabase
    .from('categories').upsert(categoryRows, { onConflict: 'legacy_id' }).select('id, legacy_id');
  fail(categoryError, 'تعذر تهيئة تصنيفات القائمة.');
  const categoryIds = new Map((savedCategories || []).map((row) => [row.legacy_id, row.id]));

  const productRows = DEMO_PRODUCTS.map((product) => {
    const categoryId = categoryIds.get(product.categoryId);
    if (!categoryId) throw new Error(`التصنيف غير موجود للمنتج: ${product.name.en}`);
    return {
      legacy_id: product.id,
      category_id: categoryId,
      category_legacy_id: product.categoryId,
      slug: product.slug,
      name: product.name,
      description: product.description,
      image_url: product.imageUrl || null,
      gallery_urls: product.galleryUrls,
      price: product.price,
      discount_price: product.discountPrice,
      prep_time_minutes: product.prepTimeMinutes,
      is_available: product.isAvailable,
      is_published: true,
      is_featured: product.isFeatured,
      is_demo: true,
      spicy_level: product.spicyLevel,
      display_order: product.displayOrder,
      ingredients: product.ingredients || {},
      ingredient_options: product.ingredientOptions || [],
      variants: product.variants || [],
      extras: product.extras || [],
      legacy_payload: product,
    };
  });
  const { error: productError } = await supabase.from('products').upsert(productRows, { onConflict: 'legacy_id' });
  fail(productError, 'تعذر تهيئة المنتجات التجريبية.');

  const promotionRows = DEMO_PROMOTIONS.map((promotion) => ({
    legacy_id: promotion.id,
    title: promotion.title,
    subtitle: promotion.subtitle,
    badge_text: promotion.badgeText,
    discount_percent: promotion.discountPercent,
    is_active: promotion.isActive,
    product_legacy_id: promotion.productId,
    legacy_payload: promotion,
  }));
  const { error: promotionError } = await supabase.from('promotions').upsert(promotionRows, { onConflict: 'legacy_id' });
  fail(promotionError, 'تعذر تهيئة العروض التجريبية.');

  const tableRows = DEMO_TABLES.map((table, index) => {
    const numeric = Number(table.code.replace(/\D/g, '')) || (table.qrType === 'restaurant' ? 500 : index + 1);
    return {
      legacy_id: table.id,
      table_number: numeric,
      code: table.code,
      label: table.label,
      zone: table.zone || 'Main Hall',
      seats: table.seats,
      qr_type: table.qrType,
      target_path: table.targetPath,
      is_active: table.isActive,
      legacy_payload: table,
    };
  });
  const { error: tableError } = await supabase.from('restaurant_tables').upsert(tableRows, { onConflict: 'legacy_id' });
  fail(tableError, 'تعذر تهيئة الطاولات.');

  await logAdminActivity(actor, 'SEED_DEMO', 'catalog', 'Initialized MEXICAN FOOD 39 demo catalog and settings');
}

export async function clearDemoItems(actor: AdminActor): Promise<void> {
  const { error: productsError } = await supabase.from('products').delete().eq('is_demo', true);
  fail(productsError, 'تعذر حذف المنتجات التجريبية.');
  const { error: categoriesError } = await supabase.from('categories').delete().eq('is_demo', true);
  fail(categoriesError, 'تعذر حذف التصنيفات التجريبية.');
  const { error: promotionsError } = await supabase.from('promotions').delete().in('legacy_id', DEMO_PROMOTIONS.map((item) => item.id));
  fail(promotionsError, 'تعذر حذف العروض التجريبية.');
  const { error: settingsError } = await supabase.from('restaurant_settings').update({
    legacy_payload: { ...DEFAULT_SETTINGS, demoModeActive: false },
  }).eq('id', 1);
  fail(settingsError, 'تعذر تحديث إعدادات المطعم.');
  await logAdminActivity(actor, 'CLEAR_DEMO', 'catalog', 'Removed demo categories, products, and promotions');
}

async function ensureCatalogInitialized(actor: AdminActor): Promise<void> {
  const { data, error } = await supabase.from('restaurant_settings').select('id').eq('id', 1).maybeSingle();
  fail(error, 'تعذر التحقق من إعدادات المطعم.');
  if (!data) await seedDemoDatabase(actor);
}

function normalizeSlug(raw: string, fallbackName: string, fallbackId: string): string {
  const clean = (value: string) => value.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
  const candidates = [raw, fallbackName, fallbackId].map(clean);
  return candidates.find((value) => value.length >= 2)?.slice(0, 64) || `item-${Date.now()}`;
}

// --- Settings ---

export async function saveSettings(
  settings: Omit<RestaurantSettings, 'id' | 'updatedAt' | 'seededAt'>,
  actor: AdminActor,
): Promise<void> {
  const { error } = await supabase.from('restaurant_settings').upsert({
    id: 1,
    restaurant_name: { ar: settings.restaurantName, fr: settings.restaurantName, en: settings.restaurantName },
    slogan: settings.tagline,
    phone: settings.phoneNumber || null,
    whatsapp: settings.whatsappNumber || null,
    address: { ar: settings.address, fr: settings.address, en: settings.address },
    social_links: {
      instagram: settings.instagramUrl,
      facebook: settings.facebookUrl,
      whatsapp: settings.whatsappUrl,
      tiktok: settings.tiktokUrl,
    },
    currency_code: settings.currency,
    is_open: true,
    legacy_payload: settings,
  }, { onConflict: 'id' });
  fail(error, 'تعذر حفظ إعدادات المطعم.');
  await logAdminActivity(actor, 'UPDATE_SETTINGS', 'restaurant_settings', 'Updated restaurant settings');
}

// --- Categories ---

export async function saveCategory(
  category: Omit<Category, 'createdAt' | 'updatedAt'>,
  _isNew: boolean,
  actor: AdminActor,
): Promise<void> {
  const name = {
    ar: category.name.ar.trim() || category.name.fr.trim() || category.name.en.trim(),
    fr: category.name.fr.trim() || category.name.ar.trim() || category.name.en.trim(),
    en: category.name.en.trim() || category.name.fr.trim() || category.name.ar.trim(),
  };
  const row = {
    legacy_id: category.id,
    slug: normalizeSlug(category.slug, name.en || name.fr, category.id),
    name,
    description: category.description,
    image_url: category.imageUrl || null,
    display_order: Math.max(0, Math.min(500, Math.round(category.displayOrder))),
    is_active: category.isActive,
    is_demo: category.isDemo,
    legacy_payload: { ...category, name },
  };
  const { error } = await supabase.from('categories').upsert(row, { onConflict: 'legacy_id' });
  fail(error, 'تعذر حفظ التصنيف.');
  await logAdminActivity(actor, 'SAVE_CATEGORY', 'categories', name.en || name.fr || name.ar);
}

export async function deleteCategory(categoryId: string, name: string, actor: AdminActor): Promise<void> {
  const { error } = await supabase.from('categories').delete().eq('legacy_id', categoryId);
  fail(error, 'تعذر حذف التصنيف. تأكد من عدم ارتباط منتجات به.');
  await logAdminActivity(actor, 'DELETE_CATEGORY', 'categories', name || categoryId);
}

// --- Image storage ---

async function compressImage(file: File, maxDimension: number): Promise<Blob> {
  const source = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('تعذرت قراءة الصورة.'));
    reader.readAsDataURL(file);
  });
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error('ملف الصورة غير صالح.'));
    element.src = source;
  });
  const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('تعذر تجهيز الصورة للرفع.');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('تعذر ضغط الصورة.')), 'image/webp', 0.82);
  });
}

export async function uploadImageAsset(
  file: File,
  folder: 'products' | 'categories' | 'branding' = 'products',
): Promise<string> {
  const blob = await compressImage(file, folder === 'branding' ? 1200 : 1000);
  if (blob.size > 5 * 1024 * 1024) throw new Error('حجم الصورة بعد الضغط يتجاوز 5 ميغابايت.');
  const extension = 'webp';
  const path = `${folder}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from(ASSETS_BUCKET).upload(path, blob, {
    contentType: 'image/webp',
    cacheControl: '31536000',
    upsert: false,
  });
  fail(error, 'تعذر رفع الصورة إلى Supabase Storage.');
  const { data } = supabase.storage.from(ASSETS_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

// --- Products ---

export async function saveProduct(
  product: Omit<Product, 'createdAt' | 'updatedAt'>,
  _isNew: boolean,
  actor: AdminActor,
): Promise<void> {
  await ensureCatalogInitialized(actor);
  const { data: category, error: categoryError } = await supabase
    .from('categories').select('id').eq('legacy_id', product.categoryId).maybeSingle();
  fail(categoryError, 'تعذر التحقق من تصنيف المنتج.');
  if (!category) throw new Error('التصنيف المحدد غير موجود في قاعدة البيانات.');

  const name = {
    ar: product.name.ar.trim() || product.name.fr.trim() || product.name.en.trim(),
    fr: product.name.fr.trim() || product.name.ar.trim() || product.name.en.trim(),
    en: product.name.en.trim() || product.name.fr.trim() || product.name.ar.trim(),
  };
  const row = {
    legacy_id: product.id,
    category_id: category.id,
    category_legacy_id: product.categoryId,
    slug: normalizeSlug(product.slug, name.en || name.fr, product.id),
    name,
    description: product.description,
    image_url: product.imageUrl || null,
    gallery_urls: product.galleryUrls.filter(Boolean).slice(0, 6),
    price: Number(product.price),
    discount_price: product.discountPrice && product.discountPrice > 0 ? Number(product.discountPrice) : null,
    prep_time_minutes: Math.max(1, Math.min(240, Math.round(product.prepTimeMinutes))),
    is_available: product.isAvailable,
    is_published: true,
    is_featured: product.isFeatured,
    is_demo: product.isDemo,
    spicy_level: Math.max(0, Math.min(3, Math.round(product.spicyLevel))),
    display_order: Math.max(0, Math.min(1000, Math.round(product.displayOrder))),
    ingredients: product.ingredients || {},
    ingredient_options: (product.ingredientOptions || []).slice(0, 30),
    variants: (product.variants || []).slice(0, 12),
    extras: (product.extras || []).slice(0, 20),
    legacy_payload: product,
  };
  const { error } = await supabase.from('products').upsert(row, { onConflict: 'legacy_id' });
  fail(error, 'تعذر حفظ المنتج في Supabase.');
  await logAdminActivity(actor, 'SAVE_PRODUCT', 'products', name.en || name.fr || name.ar);
}

export async function deleteProduct(productId: string, name: string, actor: AdminActor): Promise<void> {
  const { error } = await supabase.from('products').delete().eq('legacy_id', productId);
  fail(error, 'تعذر حذف المنتج.');
  await logAdminActivity(actor, 'DELETE_PRODUCT', 'products', name || productId);
}

// --- Promotions ---

export async function savePromotion(
  promotion: Omit<Promotion, 'createdAt' | 'updatedAt'>,
  _isNew: boolean,
  actor: AdminActor,
): Promise<void> {
  const row = {
    legacy_id: promotion.id,
    title: promotion.title,
    subtitle: promotion.subtitle,
    badge_text: promotion.badgeText,
    discount_percent: Number(promotion.discountPercent),
    is_active: promotion.isActive,
    product_legacy_id: promotion.productId || null,
    starts_at: promotion.startsAt || null,
    ends_at: promotion.endsAt || null,
    legacy_payload: promotion,
  };
  const { error } = await supabase.from('promotions').upsert(row, { onConflict: 'legacy_id' });
  fail(error, 'تعذر حفظ العرض.');
  await logAdminActivity(actor, 'SAVE_PROMOTION', 'promotions', promotion.title.en || promotion.title.fr || promotion.title.ar);
}

export async function deletePromotion(id: string, title: string, actor: AdminActor): Promise<void> {
  const { error } = await supabase.from('promotions').delete().eq('legacy_id', id);
  fail(error, 'تعذر حذف العرض.');
  await logAdminActivity(actor, 'DELETE_PROMOTION', 'promotions', title || id);
}

// --- Dining tables & QR ---

export async function saveTable(
  table: Omit<DiningTable, 'createdAt' | 'updatedAt'>,
  _isNew: boolean,
  actor: AdminActor,
): Promise<void> {
  const code = table.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const tableNumber = Number(code.replace(/\D/g, '')) || (table.qrType === 'restaurant' ? 500 : 1);
  const row = {
    legacy_id: table.id,
    table_number: tableNumber,
    code,
    label: table.label,
    zone: table.zone.trim().slice(0, 64) || 'Main Hall',
    seats: Math.max(1, Math.min(30, Math.round(table.seats))),
    qr_type: table.qrType,
    target_path: table.qrType === 'restaurant' ? '/menu' : `/menu?table=${code}`,
    is_active: table.isActive,
    legacy_payload: table,
  };
  const { error } = await supabase.from('restaurant_tables').upsert(row, { onConflict: 'legacy_id' });
  fail(error, 'تعذر حفظ الطاولة.');
  await logAdminActivity(actor, 'SAVE_TABLE', 'restaurant_tables', code);
}

export async function deleteTable(id: string, code: string, actor: AdminActor): Promise<void> {
  const { error } = await supabase.from('restaurant_tables').delete().eq('legacy_id', id);
  fail(error, 'تعذر حذف الطاولة.');
  await logAdminActivity(actor, 'DELETE_TABLE', 'restaurant_tables', code || id);
}

// --- Legacy local PIN compatibility (not an authentication mechanism) ---

export const DEFAULT_ADMIN_PIN = '';
export const ADMIN_PIN_STORAGE_KEY = 'mf39_admin_pin_v1';

export function getLocalAdminPin(): string {
  try { return localStorage.getItem(ADMIN_PIN_STORAGE_KEY) || ''; } catch { return ''; }
}

export function setLocalAdminPin(nextPin: string): void {
  try {
    if (nextPin.trim()) localStorage.setItem(ADMIN_PIN_STORAGE_KEY, nextPin.trim());
    else localStorage.removeItem(ADMIN_PIN_STORAGE_KEY);
  } catch { /* storage may be unavailable */ }
}

export async function fetchAdminAccessCode(): Promise<string | null> {
  return null;
}

export async function saveAdminAccessCode(_accessCode: string, _actor: AdminActor): Promise<void> {
  throw new Error('تم إلغاء رمز PIN المحلي. حماية الإدارة تتم حصرياً عبر Supabase Auth.');
}

export async function changeAdminEmail(nextEmail: string, currentPassword: string): Promise<void> {
  const { data, error: userError } = await supabase.auth.getUser();
  fail(userError, 'تعذر التحقق من جلسة الإدارة.');
  const currentEmail = data.user?.email;
  if (!currentEmail || !data.user?.email_confirmed_at) {
    throw new Error('يجب تسجيل الدخول ببريد إلكتروني مؤكد قبل تغييره.');
  }
  const { error: reauthError } = await supabase.auth.signInWithPassword({
    email: currentEmail,
    password: currentPassword,
  });
  fail(reauthError, 'كلمة المرور الحالية غير صحيحة.');
  const { error: updateError } = await supabase.auth.updateUser({ email: nextEmail });
  fail(updateError, 'تعذر إرسال رابط تأكيد البريد الجديد.');
}
