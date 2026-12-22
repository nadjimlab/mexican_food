import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Package,
  QrCode,
  Settings,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ADMIN_STRINGS } from '../i18n/adminTranslations';
import {
  clearDemoItems,
  seedDemoDatabase,
  subscribeActivityLogs,
  subscribeOrders,
} from '../services/firestoreService';
import type { ActivityLog, Order } from '../types/restaurant';
import { BrandLogo } from '../components/common/BrandLogo';
import { LanguageSwitcher } from '../components/common/LanguageSwitcher';
import { AdminOverview } from '../components/admin/AdminOverview';
import { AdminOrders } from '../components/admin/AdminOrders';
import { AdminCategories } from '../components/admin/AdminCategories';
import { AdminProducts } from '../components/admin/AdminProducts';
import { AdminPromotions } from '../components/admin/AdminPromotions';
import { AdminQRStudio } from '../components/admin/AdminQRStudio';
import { AdminSettings } from '../components/admin/AdminSettings';

type AdminTab = 'overview' | 'orders' | 'categories' | 'products' | 'promotions' | 'qr' | 'settings';

export const AdminPage: React.FC = () => {
  const {
    lang,
    settings,
    categories,
    products,
    promotions,
    tables,
    isDatabaseSeeded,
    authReady,
    user,
    isAdmin,
    loginWithPin,
    signOutAdmin,
  } = useApp();

  const t = ADMIN_STRINGS[lang];

  const [tab, setTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [seeding, setSeeding] = useState(false);
  const [pinCode, setPinCode] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    const uOrders = subscribeOrders(setOrders, () => {});
    const uLogs = subscribeActivityLogs(setLogs, () => {});
    return () => {
      uOrders();
      uLogs();
    };
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileNavOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileNavOpen]);

  const normalizePinDigits = (val: string) =>
    val
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
      .trim();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = normalizePinDigits(pinCode);
    if (!cleaned || signingIn) return;
    setAuthError(null);
    setSigningIn(true);
    try {
      const res = await loginWithPin(cleaned);
      if (res.ok) {
        setPinCode('');
      } else if (res.reason === 'too_many_attempts') {
        setAuthError(t.tooManyAttempts);
      } else if (res.reason === 'network_error') {
        setAuthError(t.networkError);
      } else {
        setAuthError(t.invalidPin);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSeed = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      await seedDemoDatabase(user);
    } finally {
      setSeeding(false);
    }
  };

  const handleClearDemo = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      await clearDemoItems(user);
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-dvh bg-[#101010] text-white flex items-center justify-center p-6">
        <div className="text-sm text-[#BDBDBD]">{t.verifyingSession}</div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-dvh bg-[#101010] text-white flex flex-col items-center justify-center p-4 sm:p-6 pt-safe pb-safe gap-5">
        <LanguageSwitcher />
        <div className="w-full max-w-md rounded-2xl bg-[#1C1C1C] border border-white/10 p-6 sm:p-8 space-y-6 text-center">
          <div className="flex justify-center">
            <BrandLogo name="MEXICAN FOOD 39" />
          </div>
          <div>
            <h1 className="font-display text-fluid-h2 font-bold text-white">{t.portalTitle}</h1>
            <p className="text-sm text-[#BDBDBD] mt-2 prose-measure mx-auto">{t.portalSubtitle}</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 text-start">
            <div>
              <label htmlFor="admin-pin-input" className="block text-xs font-semibold text-[#BDBDBD] mb-1.5">
                {t.pinLabel}
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-[#D4AF37] absolute start-3.5 pointer-events-none" />
                <input
                  id="admin-pin-input"
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  autoComplete="current-password"
                  maxLength={12}
                  required
                  dir="ltr"
                  autoFocus
                  value={pinCode}
                  onChange={(e) => {
                    setPinCode(normalizePinDigits(e.target.value));
                    if (authError) setAuthError(null);
                  }}
                  placeholder={t.pinPlaceholder}
                  className="w-full min-h-[48px] rounded-xl bg-[#101010] border border-white/15 focus:border-[#D4AF37] ps-10 pe-12 text-center tracking-[0.35em] font-mono-num text-lg font-bold text-white placeholder:tracking-normal placeholder:text-sm placeholder:font-normal placeholder:text-[#7A7A7A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPin((v) => !v)}
                  aria-label={showPin ? t.hidePin : t.showPin}
                  className="absolute end-1 min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center text-[#BDBDBD] hover:text-white cursor-pointer"
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <div
                role="alert"
                className="text-xs text-[#E53935] bg-[#E53935]/10 border border-[#E53935]/30 rounded-xl p-3 text-center"
              >
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={signingIn || !pinCode.trim()}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#E53935] hover:bg-[#d32f2f] disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {signingIn ? t.signingIn : t.signInPin}
            </button>
          </form>

          <Link to="/menu" className="inline-flex items-center justify-center min-h-[44px] text-xs text-[#BDBDBD] hover:text-white">
            {t.returnToMenu}
          </Link>
        </div>
      </div>
    );
  }

  const pendingBadge = orders.filter((o) => o.status === 'pending').length || undefined;

  const navItems: { key: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { key: 'overview', label: t.tabs.overview, icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
    {
      key: 'orders',
      label: t.tabs.orders,
      icon: <ShoppingBag className="w-4 h-4 shrink-0" />,
      badge: pendingBadge,
    },
    { key: 'categories', label: t.tabs.categories, icon: <FolderKanban className="w-4 h-4 shrink-0" /> },
    { key: 'products', label: t.tabs.products, icon: <Package className="w-4 h-4 shrink-0" /> },
    { key: 'promotions', label: t.tabs.promotions, icon: <Sparkles className="w-4 h-4 shrink-0" /> },
    { key: 'qr', label: t.tabs.qr, icon: <QrCode className="w-4 h-4 shrink-0" /> },
    { key: 'settings', label: t.tabs.settings, icon: <Settings className="w-4 h-4 shrink-0" /> },
  ];

  const mobileBottomTabs: AdminTab[] = ['overview', 'orders', 'products', 'qr'];
  const hasDemoItems = products.some((p) => p.isDemo) || categories.some((c) => c.isDemo);

  const selectTab = (next: AdminTab) => {
    setTab(next);
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-dvh bg-[#101010] text-white flex flex-col lg:flex-row">
      {/* Desktop Sticky Sidebar (lg+) */}
      <aside className="hidden lg:flex lg:w-64 xl:w-72 lg:sticky lg:top-0 lg:h-dvh lg:shrink-0 bg-[#141414] border-e border-white/10 p-5 flex-col justify-between gap-6 no-print overflow-y-auto">
        <div className="space-y-6">
          <Link to="/menu" className="block rounded-lg">
            <BrandLogo name={settings.restaurantName} logoUrl={settings.logoUrl} compact />
          </Link>

          <nav className="flex flex-col gap-1.5" aria-label="Admin sections">
            {navItems.map((item) => {
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => selectTab(item.key)}
                  className={`flex items-center justify-between gap-2.5 min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E53935] text-white'
                      : 'text-[#BDBDBD] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="font-mono-num text-[11px] bg-black/30 px-2 py-0.5 rounded-md shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-white/10">
          <div className="text-xs text-[#BDBDBD] truncate">{t.adminSessionLabel}</div>
          <div className="flex gap-2">
            <Link
              to="/menu"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" /> {t.menuLink}
            </Link>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl bg-[#1C1C1C] border border-white/10 hover:border-[#E53935] text-xs font-semibold text-[#BDBDBD] hover:text-[#E53935] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" /> {t.signOut}
            </button>
          </div>
        </div>
      </aside>

      {/* Collapsible Mobile Admin Drawer (<lg) */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/75 backdrop-blur-sm flex no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation drawer"
          onClick={() => setMobileNavOpen(false)}
        >
          <aside
            className="w-[min(86vw,20rem)] h-dvh bg-[#141414] border-e border-white/10 p-5 pt-safe pb-safe flex flex-col justify-between gap-6 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-2">
                <Link to="/menu" onClick={() => setMobileNavOpen(false)} className="min-w-0">
                  <BrandLogo name={settings.restaurantName} logoUrl={settings.logoUrl} compact />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label={t.closeSidebar}
                  className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#BDBDBD] hover:text-white hover:bg-white/5 shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex flex-col gap-1.5" aria-label="Mobile admin sections">
                {navItems.map((item) => {
                  const active = tab === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      aria-current={active ? 'page' : undefined}
                      onClick={() => selectTab(item.key)}
                      className={`flex items-center justify-between gap-2.5 min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E53935] text-white'
                          : 'text-[#BDBDBD] hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 min-w-0">
                        {item.icon}
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge && (
                        <span className="font-mono-num text-[11px] bg-black/30 px-2 py-0.5 rounded-md shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/10">
              <div className="text-xs text-[#BDBDBD] truncate">{t.adminSessionLabel}</div>
              <div className="flex gap-2">
                <Link
                  to="/menu"
                  onClick={() => setMobileNavOpen(false)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" /> {t.menuLink}
                </Link>
                <button
                  type="button"
                  onClick={() => void signOutAdmin()}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl bg-[#1C1C1C] border border-white/10 hover:border-[#E53935] text-xs font-semibold text-[#BDBDBD] hover:text-[#E53935] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" /> {t.signOut}
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 min-h-16 pt-safe py-2 px-3.5 sm:px-6 border-b border-white/10 bg-[#101010]/95 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label={t.openSidebar}
              aria-expanded={mobileNavOpen}
              className="lg:hidden min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#BDBDBD] hover:text-white hover:bg-white/5 shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs sm:text-sm font-semibold text-white truncate">
              {t.adminBreadcrumb} <span className="text-[#BDBDBD] mx-1">/</span>{' '}
              <span className="text-[#D4AF37]">
                {navItems.find((n) => n.key === tab)?.label}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            {!isDatabaseSeeded && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeed}
                className="inline-flex items-center gap-2 min-h-[44px] px-3.5 sm:px-4 rounded-xl bg-[#D4AF37] hover:bg-[#c49f2d] text-black text-xs font-bold cursor-pointer"
              >
                <Database className="w-4 h-4 shrink-0" />
                <span>{seeding ? t.seeding : t.seedDemo}</span>
              </button>
            )}
            {isDatabaseSeeded && hasDemoItems && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleClearDemo}
                className="inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-xl bg-[#1C1C1C] border border-[#E53935]/40 text-[#E53935] text-xs font-semibold hover:bg-[#E53935]/10 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" />
                <span>{t.removeDemo}</span>
              </button>
            )}
          </div>
        </header>

        {/* Clear DEMO Notice Banner */}
        {(settings.demoModeActive || !isDatabaseSeeded || hasDemoItems) && (
          <div className="bg-[#D4AF37]/10 border-b border-[#D4AF37]/25 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs no-print">
            <span className="text-[#D4AF37] prose-measure">
              <strong>{t.demoNoticeTitle}</strong> {t.demoNoticeBody}
            </span>
            {!isDatabaseSeeded && (
              <button
                type="button"
                onClick={handleSeed}
                disabled={seeding}
                className="min-h-[44px] sm:min-h-0 px-2 font-bold text-white underline cursor-pointer"
              >
                {t.publishDemoNow}
              </button>
            )}
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10">
          <div className="w-full max-w-[1600px] mx-auto">
            {tab === 'overview' && (
              <AdminOverview
                orders={orders}
                logs={logs}
                lang={lang}
                onNavigateOrders={() => setTab('orders')}
              />
            )}
            {tab === 'orders' && (
              <AdminOrders orders={orders} products={products} lang={lang} user={user} />
            )}
            {tab === 'categories' && (
              <AdminCategories categories={categories} lang={lang} user={user} isSeeded={isDatabaseSeeded} />
            )}
            {tab === 'products' && (
              <AdminProducts
                products={products}
                categories={categories}
                lang={lang}
                user={user}
                isSeeded={isDatabaseSeeded}
              />
            )}
            {tab === 'promotions' && (
              <AdminPromotions
                promotions={promotions}
                products={products}
                lang={lang}
                user={user}
                isSeeded={isDatabaseSeeded}
              />
            )}
            {tab === 'qr' && (
              <AdminQRStudio
                tables={tables}
                settings={settings}
                lang={lang}
                user={user}
                isSeeded={isDatabaseSeeded}
              />
            )}
            {tab === 'settings' && (
              <AdminSettings settings={settings} lang={lang} user={user} isSeeded={isDatabaseSeeded} />
            )}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (<lg) */}
      <nav
        aria-label="Quick admin tabs"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#141414]/95 backdrop-blur-md border-t border-white/10 pb-safe px-1.5 pt-1.5 flex items-center justify-around gap-1 no-print"
      >
        {mobileBottomTabs.map((key) => {
          const item = navItems.find((n) => n.key === key)!;
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => selectTab(key)}
              className={`relative flex-1 min-h-[48px] px-1 py-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                active ? 'text-[#E53935] bg-[#E53935]/10' : 'text-[#BDBDBD] hover:text-white'
              }`}
            >
              {item.icon}
              <span className="truncate max-w-full px-0.5">{item.label}</span>
              {item.badge && (
                <span className="absolute top-1 end-2 font-mono-num text-[9px] bg-[#E53935] text-white px-1.5 rounded-full leading-4">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label={t.openSidebar}
          className="flex-1 min-h-[48px] px-1 py-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-[#BDBDBD] hover:text-white cursor-pointer"
        >
          <Menu className="w-4 h-4 shrink-0" />
          <span className="truncate max-w-full px-0.5">+</span>
        </button>
      </nav>
    </div>
  );
};
