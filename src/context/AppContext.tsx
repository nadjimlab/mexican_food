import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
  DEMO_PROMOTIONS,
  DEMO_TABLES,
} from '../data/demoSeed';
import {
  subscribeCategories,
  subscribeProducts,
  subscribePromotions,
  subscribeSettings,
  subscribeTables,
} from '../services/firestoreService';
import type {
  AdminActor,
  CartItem,
  Category,
  DiningTable,
  Language,
  OrderType,
  Product,
  ProductExtra,
  ProductVariant,
  Promotion,
  RestaurantSettings,
} from '../types/restaurant';

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  isRTL: boolean;

  settings: RestaurantSettings;
  categories: Category[];
  products: Product[];
  promotions: Promotion[];
  tables: DiningTable[];
  isDatabaseSeeded: boolean;
  loadingData: boolean;

  // Admin PIN session state (held in memory only)
  authReady: boolean;
  user: AdminActor | null;
  isAdmin: boolean;
  loginWithPin: (code: string) => Promise<{ ok: true } | { ok: false; reason: 'invalid_code' | 'too_many_attempts' | 'network_error' }>;
  signOutAdmin: () => Promise<void>;

  // QR Context & Cart
  activeTableCode: string;
  setActiveTableCode: (code: string) => void;
  activeOrderType: OrderType;
  setActiveOrderType: (type: OrderType) => void;
  cart: CartItem[];
  addToCart: (
    product: Product,
    quantity: number,
    variant?: ProductVariant,
    selectedExtras?: ProductExtra[],
    instructions?: string,
  ) => void;
  updateCartQty: (cartKey: string, delta: number) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  lastOrderId: string | null;
  setLastOrderId: (id: string | null) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const CART_STORAGE_KEY = 'mf39_cart_v1';
const LANG_STORAGE_KEY = 'mf39_lang_v1';
const LAST_ORDER_KEY = 'mf39_last_order_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'ar' || saved === 'fr' || saved === 'en') return saved;
    return 'fr';
  });

  const [dbSettings, setDbSettings] = useState<RestaurantSettings | null>(null);
  const [dbCategories, setDbCategories] = useState<Category[]>([]);
  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [dbPromotions, setDbPromotions] = useState<Promotion[]>([]);
  const [dbTables, setDbTables] = useState<DiningTable[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [user, setUser] = useState<AdminActor | null>(null);

  const [activeTableCode, setActiveTableCode] = useState<string>('');
  const [activeOrderType, setActiveOrderType] = useState<OrderType>('dine_in');
  const [lastOrderId, setLastOrderIdState] = useState<string | null>(() => {
    return localStorage.getItem(LAST_ORDER_KEY);
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as CartItem[];
    } catch {
      // ignore corrupted storage
    }
    return [];
  });

  const setLang = (next: Language) => {
    setLangState(next);
    localStorage.setItem(LANG_STORAGE_KEY, next);
  };

  const setLastOrderId = (id: string | null) => {
    setLastOrderIdState(id);
    if (id) {
      localStorage.setItem(LAST_ORDER_KEY, id);
    } else {
      localStorage.removeItem(LAST_ORDER_KEY);
    }
  };

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  const loginWithPin = async (
    code: string,
  ): Promise<{ ok: true } | { ok: false; reason: 'invalid_code' | 'too_many_attempts' | 'network_error' }> => {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });

      if (res.status === 429) {
        return { ok: false, reason: 'too_many_attempts' };
      }

      if (!res.ok) {
        return { ok: false, reason: 'invalid_code' };
      }

      const data = (await res.json()) as { token?: string; actor?: AdminActor };
      if (!data.token || !data.actor) {
        return { ok: false, reason: 'invalid_code' };
      }

      setAdminToken(data.token);
      setUser(data.actor);
      return { ok: true };
    } catch {
      return { ok: false, reason: 'network_error' };
    }
  };

  const signOutAdmin = async (): Promise<void> => {
    const token = adminToken;
    setAdminToken(null);
    setUser(null);
    if (token) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // ignore network errors on logout
      }
    }
  };

  // Firestore real-time catalog listeners
  useEffect(() => {
    let settled = false;
    const markSettled = () => {
      if (!settled) {
        settled = true;
        setLoadingData(false);
      }
    };

    const u1 = subscribeSettings(
      (s) => {
        setDbSettings(s);
        markSettled();
      },
      () => markSettled(),
    );
    const u2 = subscribeCategories(
      (c) => {
        setDbCategories(c);
        markSettled();
      },
      () => markSettled(),
    );
    const u3 = subscribeProducts(
      (p) => {
        setDbProducts(p);
        markSettled();
      },
      () => markSettled(),
    );
    const u4 = subscribePromotions(setDbPromotions, () => {});
    const u5 = subscribeTables(setDbTables, () => {});

    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
    };
  }, []);

  const isDatabaseSeeded = Boolean(dbSettings);

  const settings = dbSettings || DEFAULT_SETTINGS;
  const categories = isDatabaseSeeded ? dbCategories : DEMO_CATEGORIES;
  const products = isDatabaseSeeded ? dbProducts : DEMO_PRODUCTS;
  const promotions = isDatabaseSeeded ? dbPromotions : DEMO_PROMOTIONS;
  const tables = isDatabaseSeeded ? dbTables : DEMO_TABLES;

  const addToCart = (
    product: Product,
    quantity: number,
    variant?: ProductVariant,
    selectedExtras: ProductExtra[] = [],
    instructions = '',
  ) => {
    const extrasKey = selectedExtras
      .map((e) => e.id)
      .sort()
      .join(',');
    const cartKey = `${product.id}__${variant?.id || 'base'}__${extrasKey}__${instructions.trim()}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        return prev.map((i) =>
          i.cartKey === cartKey ? { ...i, quantity: Math.min(50, i.quantity + quantity) } : i,
        );
      }
      return [
        ...prev,
        {
          cartKey,
          product,
          quantity,
          variant,
          selectedExtras,
          instructions: instructions.trim(),
        },
      ];
    });
  };

  const updateCartQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.cartKey === cartKey ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0),
    );
  };

  const removeFromCart = (cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const clearCart = () => setCart([]);

  const { cartCount, cartSubtotal } = useMemo(() => {
    let count = 0;
    let subtotal = 0;
    for (const item of cart) {
      const base =
        item.product.discountPrice !== null && item.product.discountPrice > 0
          ? item.product.discountPrice
          : item.product.price;
      const variantDelta = item.variant ? item.variant.priceDelta : 0;
      const extrasSum = item.selectedExtras.reduce((s, e) => s + e.price, 0);
      count += item.quantity;
      subtotal += (base + variantDelta + extrasSum) * item.quantity;
    }
    return { cartCount: count, cartSubtotal: subtotal };
  }, [cart]);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        isRTL: lang === 'ar',
        settings,
        categories,
        products,
        promotions,
        tables,
        isDatabaseSeeded,
        loadingData,
        authReady: true,
        user,
        isAdmin: Boolean(adminToken && user),
        loginWithPin,
        signOutAdmin,
        activeTableCode,
        setActiveTableCode,
        activeOrderType,
        setActiveOrderType,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        lastOrderId,
        setLastOrderId,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
