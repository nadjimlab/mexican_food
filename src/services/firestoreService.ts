import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType, storage } from '../lib/firebase';
import {
  DEFAULT_SETTINGS,
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
  DEMO_PROMOTIONS,
  DEMO_TABLES,
} from '../data/demoSeed';
import { formatDZD, tText } from '../i18n/translations';
import type {
  ActivityLog,
  AdminUser,
  CartItem,
  Category,
  DiningTable,
  Language,
  Order,
  OrderItem,
  OrderStatusDoc,
  OrderStatusValue,
  OrderType,
  Product,
  Promotion,
  RestaurantSettings,
} from '../types/restaurant';

// --- Subscriptions ---

export function subscribeSettings(
  onData: (settings: RestaurantSettings | null) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = 'restaurant_settings/default';
  return onSnapshot(
    doc(db, 'restaurant_settings', 'default'),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData({ id: snap.id, ...(snap.data() as Omit<RestaurantSettings, 'id'>) });
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.GET, path);
    },
  );
}

export function subscribeCategories(
  onData: (categories: Category[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = 'categories';
  const q = query(collection(db, path), orderBy('displayOrder', 'asc'), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) })));
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeProducts(
  onData: (products: Product[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = 'products';
  const q = query(collection(db, path), orderBy('displayOrder', 'asc'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) })));
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribePromotions(
  onData: (promos: Promotion[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = 'promotions';
  const q = query(collection(db, path), limit(30));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Promotion, 'id'>) })));
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeTables(
  onData: (tables: DiningTable[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = 'tables';
  const q = query(collection(db, path), orderBy('code', 'asc'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DiningTable, 'id'>) })));
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeOrders(
  onData: (orders: Order[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = 'orders';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(150));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) })));
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeOrderStatus(
  orderId: string,
  onData: (status: OrderStatusDoc | null) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = `order_status/${orderId}`;
  return onSnapshot(
    doc(db, 'order_status', orderId),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData({ id: snap.id, ...(snap.data() as Omit<OrderStatusDoc, 'id'>) });
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.GET, path);
    },
  );
}

export function subscribeActivityLogs(
  onData: (logs: ActivityLog[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = 'activity_logs';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(40));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ActivityLog, 'id'>) })));
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

// --- Activity Log Helper ---

export async function logAdminActivity(
  user: User,
  action: string,
  entityType: string,
  summary: string,
): Promise<void> {
  const id = `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  try {
    await setDoc(doc(db, 'activity_logs', id), {
      actorUid: user.uid,
      actorEmail: user.email || 'admin',
      action: action.slice(0, 64),
      entityType: entityType.slice(0, 64),
      summary: summary.slice(0, 300),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `activity_logs/${id}`);
  }
}

// --- Seeding & Reset ---

export async function seedDemoDatabase(user: User): Promise<void> {
  const batch = writeBatch(db);
  const ts = serverTimestamp();

  const settingsPayload = {
    restaurantName: DEFAULT_SETTINGS.restaurantName,
    tagline: DEFAULT_SETTINGS.tagline,
    welcomeMessage: DEFAULT_SETTINGS.welcomeMessage,
    address: DEFAULT_SETTINGS.address,
    city: DEFAULT_SETTINGS.city,
    country: DEFAULT_SETTINGS.country,
    phoneNumber: DEFAULT_SETTINGS.phoneNumber,
    whatsappNumber: DEFAULT_SETTINGS.whatsappNumber,
    openingHours: DEFAULT_SETTINGS.openingHours,
    deliveryFee: DEFAULT_SETTINGS.deliveryFee,
    freeDeliveryThreshold: DEFAULT_SETTINGS.freeDeliveryThreshold,
    deliveryEnabled: DEFAULT_SETTINGS.deliveryEnabled,
    dineInEnabled: DEFAULT_SETTINGS.dineInEnabled,
    takeawayEnabled: DEFAULT_SETTINGS.takeawayEnabled,
    currency: DEFAULT_SETTINGS.currency,
    defaultLanguage: DEFAULT_SETTINGS.defaultLanguage,
    logoUrl: DEFAULT_SETTINGS.logoUrl,
    coverImageUrl: DEFAULT_SETTINGS.coverImageUrl,
    instagramUrl: DEFAULT_SETTINGS.instagramUrl,
    facebookUrl: DEFAULT_SETTINGS.facebookUrl,
    tiktokUrl: DEFAULT_SETTINGS.tiktokUrl,
    demoModeActive: true,
    seededAt: ts,
    updatedAt: ts,
  };
  batch.set(doc(db, 'restaurant_settings', 'default'), settingsPayload);

  for (const cat of DEMO_CATEGORIES) {
    batch.set(doc(db, 'categories', cat.id), {
      slug: cat.slug,
      name: cat.name,
      description: cat.description,
      imageUrl: cat.imageUrl,
      displayOrder: cat.displayOrder,
      isActive: cat.isActive,
      isDemo: true,
      createdAt: ts,
      updatedAt: ts,
    });
  }

  for (const prod of DEMO_PRODUCTS) {
    batch.set(doc(db, 'products', prod.id), {
      categoryId: prod.categoryId,
      slug: prod.slug,
      name: prod.name,
      description: prod.description,
      imageUrl: prod.imageUrl,
      galleryUrls: prod.galleryUrls,
      price: prod.price,
      discountPrice: prod.discountPrice,
      prepTimeMinutes: prod.prepTimeMinutes,
      isAvailable: prod.isAvailable,
      isFeatured: prod.isFeatured,
      isDemo: true,
      spicyLevel: prod.spicyLevel,
      variants: prod.variants,
      extras: prod.extras,
      displayOrder: prod.displayOrder,
      createdAt: ts,
      updatedAt: ts,
    });
  }

  for (const promo of DEMO_PROMOTIONS) {
    batch.set(doc(db, 'promotions', promo.id), {
      title: promo.title,
      subtitle: promo.subtitle,
      badgeText: promo.badgeText,
      discountPercent: promo.discountPercent,
      isActive: promo.isActive,
      productId: promo.productId,
      startsAt: null,
      endsAt: null,
      createdAt: ts,
      updatedAt: ts,
    });
  }

  for (const table of DEMO_TABLES) {
    batch.set(doc(db, 'tables', table.id), {
      code: table.code,
      label: table.label,
      zone: table.zone,
      seats: table.seats,
      qrType: table.qrType,
      targetPath: table.targetPath,
      isActive: table.isActive,
      createdAt: ts,
      updatedAt: ts,
    });
  }

  try {
    await batch.commit();
    await logAdminActivity(user, 'SEED_DEMO', 'catalog', 'Seeded MEXICAN FOOD 39 demo catalog, tables, and settings');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}

export async function clearDemoItems(user: User): Promise<void> {
  try {
    const [prodSnap, catSnap] = await Promise.all([
      getDocs(collection(db, 'products')),
      getDocs(collection(db, 'categories')),
    ]);
    const batch = writeBatch(db);
    prodSnap.docs.forEach((d) => {
      if (d.data().isDemo) batch.delete(d.ref);
    });
    catSnap.docs.forEach((d) => {
      if (d.data().isDemo) batch.delete(d.ref);
    });
    batch.update(doc(db, 'restaurant_settings', 'default'), {
      demoModeActive: false,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    await logAdminActivity(user, 'CLEAR_DEMO', 'catalog', 'Removed all demo categories and products');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'clear_demo');
  }
}

// Ensure live Firestore catalog is initialized before an explicit admin mutation if untouched
async function ensureCatalogInitialized(user: User): Promise<void> {
  const settingsSnap = await getDoc(doc(db, 'restaurant_settings', 'default'));
  if (!settingsSnap.exists()) {
    await seedDemoDatabase(user);
  }
}

function normalizeSlug(raw: string, fallbackName: string, fallbackId: string): string {
  const clean = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  const a = clean(raw);
  if (a.length >= 2) return a.slice(0, 64);
  const b = clean(fallbackName);
  if (b.length >= 2) return b.slice(0, 64);
  const c = clean(fallbackId);
  return c.length >= 2 ? c.slice(0, 64) : `item-${Date.now()}`;
}

// --- Settings ---

export async function saveSettings(
  settings: Omit<RestaurantSettings, 'id' | 'updatedAt' | 'seededAt'>,
  user: User,
): Promise<void> {
  const path = 'restaurant_settings/default';
  try {
    const snap = await getDoc(doc(db, 'restaurant_settings', 'default'));
    if (!snap.exists()) {
      await seedDemoDatabase(user);
    }
    await setDoc(
      doc(db, 'restaurant_settings', 'default'),
      {
        ...settings,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    await logAdminActivity(user, 'UPDATE_SETTINGS', 'restaurant_settings', 'Updated restaurant settings');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Categories ---

export async function saveCategory(
  category: Omit<Category, 'createdAt' | 'updatedAt'>,
  _isNew: boolean,
  user: User,
): Promise<void> {
  const path = `categories/${category.id}`;
  try {
    await ensureCatalogInitialized(user);
    const catRef = doc(db, 'categories', category.id);
    const existingSnap = await getDoc(catRef);
    const actuallyNew = !existingSnap.exists();
    const slug = normalizeSlug(category.slug, category.name.en || category.name.fr, category.id);

    const payload: Record<string, unknown> = {
      slug,
      name: {
        ar: category.name.ar.trim() || category.name.fr.trim() || category.name.en.trim(),
        fr: category.name.fr.trim() || category.name.ar.trim() || category.name.en.trim(),
        en: category.name.en.trim() || category.name.fr.trim() || category.name.ar.trim(),
      },
      description: {
        ar: category.description.ar.trim(),
        fr: category.description.fr.trim(),
        en: category.description.en.trim(),
      },
      imageUrl: category.imageUrl.slice(0, 350000),
      displayOrder: Math.max(0, Math.min(500, Math.round(category.displayOrder))),
      isActive: category.isActive,
      isDemo: category.isDemo,
      updatedAt: serverTimestamp(),
    };
    if (actuallyNew) {
      payload.createdAt = serverTimestamp();
      await setDoc(catRef, payload);
    } else {
      await updateDoc(catRef, payload);
    }
    await logAdminActivity(
      user,
      actuallyNew ? 'CREATE_CATEGORY' : 'UPDATE_CATEGORY',
      'categories',
      category.name.en || category.name.fr || category.name.ar,
    );
  } catch (error) {
    handleFirestoreError(error, _isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCategory(categoryId: string, name: string, user: User): Promise<void> {
  const path = `categories/${categoryId}`;
  try {
    await ensureCatalogInitialized(user);
    await deleteDoc(doc(db, 'categories', categoryId));
    await logAdminActivity(user, 'DELETE_CATEGORY', 'categories', name || categoryId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Products & Resilient Image Upload ---

async function compressImageToUpload(
  file: File,
  maxDimension: number,
  maxDataUrlChars = 320000,
): Promise<{ blob: Blob; contentType: string; dataUrl: string }> {
  const readAsDataUrl = (f: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read image file'));
      reader.readAsDataURL(f);
    });

  const srcUrl = await readAsDataUrl(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Invalid image file'));
    el.src = srcUrl;
  });

  const encode = async (targetMaxDim: number, quality: number): Promise<{ blob: Blob; dataUrl: string; type: string }> => {
    const scale = Math.min(1, targetMaxDim / Math.max(img.width || 1, img.height || 1));
    const width = Math.max(1, Math.round((img.width || targetMaxDim) * scale));
    const height = Math.max(1, Math.round((img.height || targetMaxDim) * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { blob: file, dataUrl: srcUrl, type: file.type || 'image/jpeg' };
    }
    ctx.drawImage(img, 0, 0, width, height);

    const mime = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
    let dataUrl = canvas.toDataURL(mime, quality);
    if (!dataUrl.startsWith('data:image/')) {
      dataUrl = canvas.toDataURL('image/jpeg', quality);
    }
    const blob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((b) => resolve(b || file), mime, quality);
    });
    return { blob, dataUrl, type: blob.type || mime };
  };

  let attempt = await encode(maxDimension, 0.82);
  if (attempt.dataUrl.length > maxDataUrlChars) {
    attempt = await encode(Math.min(maxDimension, 720), 0.7);
  }
  if (attempt.dataUrl.length > maxDataUrlChars) {
    attempt = await encode(Math.min(maxDimension, 480), 0.58);
  }
  return { blob: attempt.blob, contentType: attempt.type, dataUrl: attempt.dataUrl };
}

export async function uploadImageAsset(
  file: File,
  folder: 'products' | 'categories' | 'branding' = 'products',
): Promise<string> {
  const maxDimension = folder === 'branding' ? 1200 : 840;
  const compressed = await compressImageToUpload(file, maxDimension);
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `${folder}/${Date.now()}_${safeName}`);

  try {
    const url = await Promise.race<string>([
      uploadBytes(storageRef, compressed.blob, { contentType: compressed.contentType }).then(() =>
        getDownloadURL(storageRef),
      ),
      new Promise<string>((_, reject) =>
        setTimeout(() => reject(new Error('Storage upload timed out')), 6000),
      ),
    ]);
    return url;
  } catch {
    if (compressed.dataUrl.length <= 345000) {
      return compressed.dataUrl;
    }
    throw new Error('Image file is too large after compression.');
  }
}

export async function uploadProductImage(file: File): Promise<string> {
  return uploadImageAsset(file, 'products');
}

export async function saveProduct(
  product: Omit<Product, 'createdAt' | 'updatedAt'>,
  _isNew: boolean,
  user: User,
): Promise<void> {
  const path = `products/${product.id}`;
  try {
    await ensureCatalogInitialized(user);

    // Ensure referenced category exists in Firestore so rule exists(categories/$(categoryId)) passes
    const catRef = doc(db, 'categories', product.categoryId);
    const catSnap = await getDoc(catRef);
    if (!catSnap.exists()) {
      const demoCat = DEMO_CATEGORIES.find((c) => c.id === product.categoryId) || DEMO_CATEGORIES[0];
      await setDoc(catRef, {
        slug: normalizeSlug(demoCat.slug, demoCat.name.en, product.categoryId),
        name: demoCat.name,
        description: demoCat.description,
        imageUrl: demoCat.imageUrl,
        displayOrder: demoCat.displayOrder,
        isActive: true,
        isDemo: demoCat.isDemo,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const prodRef = doc(db, 'products', product.id);
    const existingSnap = await getDoc(prodRef);
    const actuallyNew = !existingSnap.exists();
    const slug = normalizeSlug(product.slug, product.name.en || product.name.fr, product.id);
    const primaryImage = product.imageUrl.slice(0, 350000);
    const compactGallery = primaryImage.startsWith('data:')
      ? [primaryImage]
      : (product.galleryUrls.length > 0 ? product.galleryUrls : [primaryImage])
          .filter(Boolean)
          .slice(0, 6);

    const payload: Record<string, unknown> = {
      categoryId: product.categoryId,
      slug,
      name: {
        ar: product.name.ar.trim() || product.name.fr.trim() || product.name.en.trim(),
        fr: product.name.fr.trim() || product.name.ar.trim() || product.name.en.trim(),
        en: product.name.en.trim() || product.name.fr.trim() || product.name.ar.trim(),
      },
      description: {
        ar: product.description.ar.trim(),
        fr: product.description.fr.trim(),
        en: product.description.en.trim(),
      },
      imageUrl: primaryImage,
      galleryUrls: compactGallery,
      price: Number(product.price),
      discountPrice:
        product.discountPrice !== null && product.discountPrice > 0 ? Number(product.discountPrice) : null,
      prepTimeMinutes: Math.max(1, Math.min(240, Math.round(product.prepTimeMinutes))),
      isAvailable: product.isAvailable,
      isFeatured: product.isFeatured,
      isDemo: product.isDemo,
      spicyLevel: Math.min(3, Math.max(0, Math.round(product.spicyLevel))),
      variants: product.variants.slice(0, 12),
      extras: product.extras.slice(0, 20),
      displayOrder: Math.max(0, Math.min(1000, Math.round(product.displayOrder))),
      updatedAt: serverTimestamp(),
    };
    if (actuallyNew) {
      payload.createdAt = serverTimestamp();
      await setDoc(prodRef, payload);
    } else {
      await updateDoc(prodRef, payload);
    }
    await logAdminActivity(
      user,
      actuallyNew ? 'CREATE_PRODUCT' : 'UPDATE_PRODUCT',
      'products',
      product.name.en || product.name.fr || product.name.ar,
    );
  } catch (error) {
    handleFirestoreError(error, _isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteProduct(productId: string, name: string, user: User): Promise<void> {
  const path = `products/${productId}`;
  try {
    await ensureCatalogInitialized(user);
    await deleteDoc(doc(db, 'products', productId));
    await logAdminActivity(user, 'DELETE_PRODUCT', 'products', name || productId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Promotions ---

export async function savePromotion(
  promo: Omit<Promotion, 'createdAt' | 'updatedAt'>,
  _isNew: boolean,
  user: User,
): Promise<void> {
  const path = `promotions/${promo.id}`;
  try {
    await ensureCatalogInitialized(user);
    const promoRef = doc(db, 'promotions', promo.id);
    const existingSnap = await getDoc(promoRef);
    const actuallyNew = !existingSnap.exists();

    const payload: Record<string, unknown> = {
      title: {
        ar: promo.title.ar.trim() || promo.title.fr.trim() || promo.title.en.trim(),
        fr: promo.title.fr.trim() || promo.title.ar.trim() || promo.title.en.trim(),
        en: promo.title.en.trim() || promo.title.fr.trim() || promo.title.ar.trim(),
      },
      subtitle: {
        ar: promo.subtitle.ar.trim(),
        fr: promo.subtitle.fr.trim(),
        en: promo.subtitle.en.trim(),
      },
      badgeText: promo.badgeText,
      discountPercent: Number(promo.discountPercent),
      isActive: promo.isActive,
      productId: promo.productId || null,
      startsAt: promo.startsAt || null,
      endsAt: promo.endsAt || null,
      updatedAt: serverTimestamp(),
    };
    if (actuallyNew) {
      payload.createdAt = serverTimestamp();
      await setDoc(promoRef, payload);
    } else {
      await updateDoc(promoRef, payload);
    }
    await logAdminActivity(
      user,
      actuallyNew ? 'CREATE_PROMO' : 'UPDATE_PROMO',
      'promotions',
      promo.title.en || promo.title.fr || promo.title.ar,
    );
  } catch (error) {
    handleFirestoreError(error, _isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deletePromotion(promoId: string, title: string, user: User): Promise<void> {
  const path = `promotions/${promoId}`;
  try {
    await ensureCatalogInitialized(user);
    await deleteDoc(doc(db, 'promotions', promoId));
    await logAdminActivity(user, 'DELETE_PROMO', 'promotions', title || promoId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Tables & QR ---

export async function saveTable(
  table: Omit<DiningTable, 'createdAt' | 'updatedAt'>,
  _isNew: boolean,
  user: User,
): Promise<void> {
  const path = `tables/${table.id}`;
  try {
    await ensureCatalogInitialized(user);
    const tblRef = doc(db, 'tables', table.id);
    const existingSnap = await getDoc(tblRef);
    const actuallyNew = !existingSnap.exists();

    const payload: Record<string, unknown> = {
      code: table.code.toUpperCase(),
      label: table.label,
      zone: table.zone,
      seats: Math.max(1, Math.round(table.seats)),
      qrType: table.qrType,
      targetPath: table.targetPath,
      isActive: table.isActive,
      updatedAt: serverTimestamp(),
    };
    if (actuallyNew) {
      payload.createdAt = serverTimestamp();
      await setDoc(tblRef, payload);
    } else {
      await updateDoc(tblRef, payload);
    }
    await logAdminActivity(user, actuallyNew ? 'CREATE_TABLE' : 'UPDATE_TABLE', 'tables', table.code);
  } catch (error) {
    handleFirestoreError(error, _isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteTable(tableId: string, code: string, user: User): Promise<void> {
  const path = `tables/${tableId}`;
  try {
    await ensureCatalogInitialized(user);
    await deleteDoc(doc(db, 'tables', tableId));
    await logAdminActivity(user, 'DELETE_TABLE', 'tables', code);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Order Submission with Authoritative Price Verification ---

export interface SubmitOrderInput {
  cart: CartItem[];
  orderType: OrderType;
  tableCode: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  notes: string;
  language: Language;
  channel: 'web' | 'whatsapp';
}

export interface SubmitOrderResult {
  orderId: string;
  orderNumber: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  items: OrderItem[];
}

export async function submitOrderToFirestore(
  input: SubmitOrderInput,
  settings: RestaurantSettings,
): Promise<SubmitOrderResult> {
  if (input.cart.length === 0) {
    throw new Error('Cart is empty');
  }

  // Re-fetch authoritative product records from Firestore so browser prices are never trusted
  const verifiedItems: OrderItem[] = [];
  let maxPrepTime = 10;
  let totalItemCount = 0;

  for (const cartItem of input.cart) {
    const prodRef = doc(db, 'products', cartItem.product.id);
    const prodSnap = await getDoc(prodRef);
    if (!prodSnap.exists()) {
      throw new Error(`Product ${cartItem.product.name.en} is not published in the live database yet.`);
    }
    const dbProduct = { id: prodSnap.id, ...(prodSnap.data() as Omit<Product, 'id'>) };
    if (!dbProduct.isAvailable) {
      throw new Error(`${tText(dbProduct.name, input.language)} is currently unavailable.`);
    }

    const basePrice =
      dbProduct.discountPrice !== null && dbProduct.discountPrice > 0
        ? dbProduct.discountPrice
        : dbProduct.price;

    // Verify variant price delta from authoritative product
    let variantDelta = 0;
    let variantName: string | undefined;
    if (cartItem.variant) {
      const dbVariant = dbProduct.variants?.find((v) => v.id === cartItem.variant?.id);
      if (dbVariant) {
        variantDelta = dbVariant.priceDelta;
        variantName = tText(dbVariant.name, input.language);
      }
    }

    // Verify extras prices from authoritative product
    const verifiedExtras = cartItem.selectedExtras
      .map((ex) => dbProduct.extras?.find((e) => e.id === ex.id))
      .filter((e): e is NonNullable<typeof e> => Boolean(e))
      .map((e) => ({
        id: e.id,
        name: tText(e.name, input.language),
        price: e.price,
      }));

    const extrasSum = verifiedExtras.reduce((acc, e) => acc + e.price, 0);
    const unitPrice = basePrice + variantDelta + extrasSum;
    const qty = Math.max(1, Math.min(50, Math.round(cartItem.quantity)));
    const lineTotal = unitPrice * qty;

    verifiedItems.push({
      productId: dbProduct.id,
      productName: tText(dbProduct.name, input.language),
      quantity: qty,
      variantId: cartItem.variant?.id,
      variantName,
      extras: verifiedExtras,
      notes: cartItem.instructions.trim().slice(0, 200),
      unitPrice,
      lineTotal,
    });

    totalItemCount += qty;
    if (dbProduct.prepTimeMinutes > maxPrepTime) {
      maxPrepTime = dbProduct.prepTimeMinutes;
    }
  }

  // Re-fetch authoritative restaurant_settings/default
  const settingsSnap = await getDoc(doc(db, 'restaurant_settings', 'default'));
  const authSettings = settingsSnap.exists()
    ? ({ id: settingsSnap.id, ...(settingsSnap.data() as Omit<RestaurantSettings, 'id'>) })
    : settings;

  const subtotal = verifiedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const deliveryFee =
    input.orderType === 'delivery' && authSettings.deliveryEnabled
      ? authSettings.freeDeliveryThreshold > 0 && subtotal >= authSettings.freeDeliveryThreshold
        ? 0
        : authSettings.deliveryFee
      : 0;
  const total = subtotal + deliveryFee;

  const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const orderNumber = `MF39-${String(Date.now()).slice(-4)}${Math.floor(10 + Math.random() * 89)}`;
  const now = serverTimestamp();

  const batch = writeBatch(db);

  batch.set(doc(db, 'orders', orderId), {
    orderNumber,
    orderType: input.orderType,
    tableCode: input.orderType === 'dine_in' ? input.tableCode.trim().toUpperCase() : '',
    customerName: input.customerName.trim().slice(0, 100),
    customerPhone: input.customerPhone.trim().slice(0, 32),
    deliveryAddress: input.orderType === 'delivery' ? input.deliveryAddress.trim().slice(0, 250) : '',
    notes: input.notes.trim().slice(0, 400),
    language: input.language,
    items: verifiedItems,
    subtotal,
    deliveryFee,
    total,
    status: 'pending',
    channel: input.channel,
    createdAt: now,
    updatedAt: now,
  });

  batch.set(doc(db, 'order_status', orderId), {
    orderNumber,
    orderType: input.orderType,
    tableCode: input.orderType === 'dine_in' ? input.tableCode.trim().toUpperCase() : '',
    itemCount: totalItemCount,
    subtotal,
    deliveryFee,
    total,
    prepTimeMinutes: maxPrepTime,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  });

  try {
    await batch.commit();
    return {
      orderId,
      orderNumber,
      subtotal,
      deliveryFee,
      total,
      items: verifiedItems,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
  }
}

export async function updateOrderStatus(
  orderId: string,
  orderNumber: string,
  status: OrderStatusValue,
  user: User,
): Promise<void> {
  const now = serverTimestamp();
  const batch = writeBatch(db);
  batch.update(doc(db, 'orders', orderId), { status, updatedAt: now });
  batch.update(doc(db, 'order_status', orderId), { status, updatedAt: now });
  try {
    await batch.commit();
    await logAdminActivity(user, 'UPDATE_ORDER_STATUS', 'orders', `Order ${orderNumber} -> ${status}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

// --- Admins ---

export async function listAdmins(): Promise<AdminUser[]> {
  try {
    const snap = await getDocs(collection(db, 'admins'));
    return snap.docs.map((d) => d.data() as AdminUser);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function addAdminUser(
  newAdmin: { uid: string; email: string; displayName: string; role: 'owner' | 'manager' },
  actor: User,
): Promise<void> {
  const path = `admins/${newAdmin.uid}`;
  try {
    await setDoc(doc(db, 'admins', newAdmin.uid), {
      uid: newAdmin.uid.trim(),
      email: newAdmin.email.trim(),
      displayName: newAdmin.displayName.trim(),
      role: newAdmin.role,
      createdAt: serverTimestamp(),
    });
    await logAdminActivity(actor, 'ADD_ADMIN', 'admins', `Added admin ${newAdmin.email}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminUser(uid: string, email: string, actor: User): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
    await logAdminActivity(actor, 'REMOVE_ADMIN', 'admins', `Removed admin ${email}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- WhatsApp Order Formatter ---

export function buildWhatsAppOrderText(params: {
  restaurantName: string;
  orderNumber: string;
  orderType: OrderType;
  tableCode: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  notes: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  lang: Language;
}): string {
  const methodLabel =
    params.orderType === 'dine_in'
      ? `Dine-In via Table QR (Table ${params.tableCode})`
      : params.orderType === 'takeaway'
        ? 'External Order · Takeaway'
        : 'External Order · Delivery';

  const lines: string[] = [
    `*${params.restaurantName}*`,
    `Order: *#${params.orderNumber}*`,
    `Method: ${methodLabel}`,
  ];

  if (params.customerName) {
    lines.push(`Customer: ${params.customerName}`);
  }
  if (params.customerPhone) {
    lines.push(`Phone: ${params.customerPhone}`);
  }

  if (params.orderType === 'delivery' && params.deliveryAddress) {
    lines.push(`Address: ${params.deliveryAddress}`);
  }

  lines.push('', '*Items:*');
  params.items.forEach((item) => {
    const variantStr = item.variantName ? ` (${item.variantName})` : '';
    lines.push(`• ${item.quantity}x ${item.productName}${variantStr} — ${formatDZD(item.lineTotal, params.lang)}`);
    if (item.extras.length > 0) {
      lines.push(`   + ${item.extras.map((e) => e.name).join(', ')}`);
    }
    if (item.notes) {
      lines.push(`   Note: ${item.notes}`);
    }
  });

  lines.push('');
  lines.push(`Subtotal: ${formatDZD(params.subtotal, params.lang)}`);
  if (params.deliveryFee > 0) {
    lines.push(`Delivery: ${formatDZD(params.deliveryFee, params.lang)}`);
  }
  lines.push(`*Total: ${formatDZD(params.total, params.lang)}*`);

  if (params.notes) {
    lines.push(`Order Notes: ${params.notes}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(phone: string, message: string): string | null {
  const clean = phone.replace(/[^\d]/g, '');
  if (clean.length < 8) return null;
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}
