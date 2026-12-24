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
import { db, handleFirestoreError, OperationType, storage } from '../lib/firebase';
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

// --- Admin Management (Restricted to Existing Admins) ---

export async function listAdmins(): Promise<AdminUser[]> {
  const path = 'admins';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AdminUser);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminUser(
  admin: Omit<AdminUser, 'createdAt'>,
  actor: AdminActor,
): Promise<void> {
  const path = `admins/${admin.uid}`;
  try {
    await setDoc(doc(db, 'admins', admin.uid), {
      uid: admin.uid.trim(),
      email: admin.email.trim(),
      displayName: admin.displayName.trim() || admin.email.trim(),
      role: admin.role,
      createdAt: serverTimestamp(),
    });
    await logAdminActivity(actor, 'ADD_ADMIN', 'admins', `Authorized ${admin.email} (${admin.role})`);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminUser(uid: string, email: string, actor: AdminActor): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
    await logAdminActivity(actor, 'REMOVE_ADMIN', 'admins', `Revoked admin ${email || uid}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Activity Log Helper ---

export async function logAdminActivity(
  user: AdminActor,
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

export async function seedDemoDatabase(user: AdminActor): Promise<void> {
  try {
    const ts = serverTimestamp();
    const setupBatch = writeBatch(db);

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
      whatsappUrl: DEFAULT_SETTINGS.whatsappUrl,
      tiktokUrl: DEFAULT_SETTINGS.tiktokUrl,
      demoModeActive: true,
      seededAt: ts,
      updatedAt: ts,
    };
    setupBatch.set(doc(db, 'restaurant_settings', 'default'), settingsPayload);

    for (const cat of DEMO_CATEGORIES) {
      setupBatch.set(doc(db, 'categories', cat.id), {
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

    for (const promo of DEMO_PROMOTIONS) {
      setupBatch.set(doc(db, 'promotions', promo.id), {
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
      setupBatch.set(doc(db, 'tables', table.id), {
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

    await setupBatch.commit();

    const chunkSize = 8;
    for (let i = 0; i < DEMO_PRODUCTS.length; i += chunkSize) {
      const prodBatch = writeBatch(db);
      const prodTs = serverTimestamp();
      for (const prod of DEMO_PRODUCTS.slice(i, i + chunkSize)) {
        prodBatch.set(doc(db, 'products', prod.id), {
          categoryId: prod.categoryId,
          slug: prod.slug,
          name: prod.name,
          description: prod.description,
          ingredients: prod.ingredients || { ar: '', fr: '', en: '' },
          ingredientOptions: prod.ingredientOptions || [],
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
          createdAt: prodTs,
          updatedAt: prodTs,
        });
      }
      await prodBatch.commit();
    }

    await logAdminActivity(user, 'SEED_DEMO', 'catalog', 'Seeded MEXICAN FOOD 39 demo catalog, tables, and settings');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}

export async function clearDemoItems(user: AdminActor): Promise<void> {
  try {
    const [prodSnap, catSnap] = await Promise.all([
      getDocs(query(collection(db, 'products'), limit(250))),
      getDocs(query(collection(db, 'categories'), limit(100))),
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

async function ensureCatalogInitialized(user: AdminActor): Promise<void> {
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
  user: AdminActor,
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
  user: AdminActor,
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

export async function deleteCategory(categoryId: string, name: string, user: AdminActor): Promise<void> {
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

export async function saveProduct(
  product: Omit<Product, 'createdAt' | 'updatedAt'>,
  _isNew: boolean,
  user: AdminActor,
): Promise<void> {
  const path = `products/${product.id}`;
  try {
    await ensureCatalogInitialized(user);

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
      ingredients: {
        ar: (product.ingredients?.ar || '').trim().slice(0, 500),
        fr: (product.ingredients?.fr || '').trim().slice(0, 500),
        en: (product.ingredients?.en || '').trim().slice(0, 500),
      },
      ingredientOptions: (product.ingredientOptions || []).slice(0, 30).map((ingredient) => ({
        id: String(ingredient.id).slice(0, 80),
        name: {
          ar: String(ingredient.name?.ar || '').trim().slice(0, 100),
          fr: String(ingredient.name?.fr || '').trim().slice(0, 100),
          en: String(ingredient.name?.en || '').trim().slice(0, 100),
        },
        removable: ingredient.removable === true,
      })),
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

export async function deleteProduct(productId: string, name: string, user: AdminActor): Promise<void> {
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
  user: AdminActor,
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

export async function deletePromotion(promoId: string, title: string, user: AdminActor): Promise<void> {
  const path = `promotions/${promoId}`;
  try {
    await ensureCatalogInitialized(user);
    await deleteDoc(doc(db, 'promotions', promoId));
    await logAdminActivity(user, 'DELETE_PROMO', 'promotions', title || promoId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Dining Tables & QR ---

export async function saveTable(
  table: Omit<DiningTable, 'createdAt' | 'updatedAt'>,
  _isNew: boolean,
  user: AdminActor,
): Promise<void> {
  const path = `tables/${table.id}`;
  try {
    await ensureCatalogInitialized(user);
    const tblRef = doc(db, 'tables', table.id);
    const existingSnap = await getDoc(tblRef);
    const actuallyNew = !existingSnap.exists();
    const cleanCode = table.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');

    const payload: Record<string, unknown> = {
      code: cleanCode,
      label: {
        ar: table.label.ar.trim() || table.label.fr.trim() || cleanCode,
        fr: table.label.fr.trim() || table.label.ar.trim() || cleanCode,
        en: table.label.en.trim() || table.label.fr.trim() || cleanCode,
      },
      zone: table.zone.trim().slice(0, 64) || 'Main Hall',
      seats: Math.max(1, Math.min(30, Math.round(table.seats))),
      qrType: table.qrType,
      targetPath:
        table.qrType === 'restaurant'
          ? '/menu'
          : `/menu?table=${cleanCode}`,
      isActive: table.isActive,
      updatedAt: serverTimestamp(),
    };
    if (actuallyNew) {
      payload.createdAt = serverTimestamp();
      await setDoc(tblRef, payload);
    } else {
      await updateDoc(tblRef, payload);
    }
    await logAdminActivity(
      user,
      actuallyNew ? 'CREATE_TABLE' : 'UPDATE_TABLE',
      'tables',
      `${cleanCode} (${table.isActive ? 'active' : 'inactive'})`,
    );
  } catch (error) {
    handleFirestoreError(error, _isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteTable(tableId: string, code: string, user: AdminActor): Promise<void> {
  const path = `tables/${tableId}`;
  try {
    await ensureCatalogInitialized(user);
    await deleteDoc(doc(db, 'tables', tableId));
    await logAdminActivity(user, 'DELETE_TABLE', 'tables', code);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Admin Access Code (Default: 1234, Changeable in Settings) ---

export const DEFAULT_ADMIN_PIN = '1234';
export const ADMIN_PIN_STORAGE_KEY = 'mf39_admin_pin_v1';

export function getLocalAdminPin(): string {
  try {
    const saved = localStorage.getItem(ADMIN_PIN_STORAGE_KEY);
    if (saved && saved.trim().length >= 4) return saved.trim();
  } catch {
    // ignore storage read error
  }
  return DEFAULT_ADMIN_PIN;
}

export function setLocalAdminPin(nextPin: string): void {
  const clean = nextPin.trim();
  if (clean.length < 4) return;
  try {
    localStorage.setItem(ADMIN_PIN_STORAGE_KEY, clean);
  } catch {
    // ignore storage write error
  }
}

export async function fetchAdminAccessCode(): Promise<string | null> {
  try {
    const snap = await getDoc(doc(db, 'admin_settings', 'security'));
    if (snap.exists()) {
      const code = snap.data()?.accessCode;
      if (typeof code === 'string' && code.length >= 4) {
        setLocalAdminPin(code);
        return code;
      }
    }
  } catch {
    // Silently fall back to local code when unauthenticated
  }
  return null;
}

export async function saveAdminAccessCode(accessCode: string, user: AdminActor): Promise<void> {
  const clean = accessCode.trim();
  if (clean.length < 4 || clean.length > 32) {
    throw new Error('Access code must be between 4 and 32 characters.');
  }
  setLocalAdminPin(clean);
  const path = 'admin_settings/security';
  try {
    await setDoc(doc(db, 'admin_settings', 'security'), {
      accessCode: clean,
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity(user, 'UPDATE_ADMIN_PIN', 'admin_settings', 'Updated admin portal access code');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

