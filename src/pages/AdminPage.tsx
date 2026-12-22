import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Database,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Package,
  QrCode,
  Settings,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ADMIN_STRINGS } from '../i18n/adminTranslations';
import { signInAdminWithGoogle, signOutAdmin } from '../lib/firebase';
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
  } = useApp();

  const t = ADMIN_STRINGS[lang];

  const [tab, setTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [seeding, setSeeding] = useState(false);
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

  const handleLogin = async () => {
    setAuthError(null);
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed');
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
      <div className="min-h-screen bg-[#101010] text-white flex items-center justify-center">
        <div className="text-sm text-[#BDBDBD]">{t.verifyingSession}</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#101010] text-white flex flex-col items-center justify-center p-6 gap-5">
        <LanguageSwitcher />
        <div className="w-full max-w-md rounded-2xl bg-[#1C1C1C] border border-white/10 p-8 space-y-6 text-center">
          <div className="flex justify-center">
            <BrandLogo name="MEXICAN FOOD 39" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-white">{t.portalTitle}</h1>
            <p className="text-sm text-[#BDBDBD] mt-2">{t.portalSubtitle}</p>
          </div>
          {authError && (
            <div className="text-xs text-[#E53935] bg-[#E53935]/10 border border-[#E53935]/30 rounded-xl p-3">
              {authError}
            </div>
          )}
          <button
            type="button"
            onClick={handleLogin}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#E53935] hover:bg-[#d32f2f] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {t.signInGoogle}
          </button>
          <Link to="/menu" className="block text-xs text-[#BDBDBD] hover:text-white">
            {t.returnToMenu}
          </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#101010] text-white flex flex-col items-center justify-center p-6 gap-5">
        <LanguageSwitcher />
        <div className="w-full max-w-md rounded-2xl bg-[#1C1C1C] border border-[#E53935]/30 p-8 space-y-5 text-center">
          <AlertCircle className="w-10 h-10 text-[#E53935] mx-auto" />
          <h1 className="text-xl font-bold text-white">{t.accessRestricted}</h1>
          <p className="text-sm text-[#BDBDBD]">
            {t.notAuthorized} (<strong className="text-white">{user.email}</strong>)
          </p>
          <div className="rounded-xl bg-[#101010] border border-white/10 p-3 text-xs font-mono-num text-[#D4AF37] break-all">
            UID: {user.uid}
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => signOutAdmin()}
              className="flex-1 min-h-[44px] rounded-xl bg-[#E53935] text-white text-sm font-semibold cursor-pointer"
            >
              {t.signOut}
            </button>
            <Link
              to="/menu"
              className="flex-1 min-h-[44px] rounded-xl bg-white/10 flex items-center justify-center text-white text-sm font-semibold"
            >
              {t.customerMenu}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { key: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { key: 'overview', label: t.tabs.overview, icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      key: 'orders',
      label: t.tabs.orders,
      icon: <ShoppingBag className="w-4 h-4" />,
      badge: orders.filter((o) => o.status === 'pending').length || undefined,
    },
    { key: 'categories', label: t.tabs.categories, icon: <FolderKanban className="w-4 h-4" /> },
    { key: 'products', label: t.tabs.products, icon: <Package className="w-4 h-4" /> },
    { key: 'promotions', label: t.tabs.promotions, icon: <Sparkles className="w-4 h-4" /> },
    { key: 'qr', label: t.tabs.qr, icon: <QrCode className="w-4 h-4" /> },
    { key: 'settings', label: t.tabs.settings, icon: <Settings className="w-4 h-4" /> },
  ];

  const hasDemoItems = products.some((p) => p.isDemo) || categories.some((c) => c.isDemo);

  return (
    <div className="min-h-screen bg-[#101010] text-white flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#141414] border-b lg:border-b-0 lg:border-e border-white/10 p-5 flex flex-col justify-between gap-6 no-print">
        <div className="space-y-6">
          <div className="flex items-center justify-between lg:block">
            <Link to="/menu">
              <BrandLogo name={settings.restaurantName} logoUrl={settings.logoUrl} compact />
            </Link>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map((item) => {
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`flex items-center justify-between gap-2.5 min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E53935] text-white'
                      : 'text-[#BDBDBD] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="font-mono-num text-[11px] bg-black/30 px-2 py-0.5 rounded-md">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block space-y-3 pt-4 border-t border-white/10">
          <div className="text-xs text-[#BDBDBD] truncate">{user.email}</div>
          <div className="flex gap-2">
            <Link
              to="/menu"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
            >
              <ExternalLink className="w-3.5 h-3.5" /> {t.menuLink}
            </Link>
            <button
              type="button"
              onClick={() => signOutAdmin()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-xl bg-[#1C1C1C] border border-white/10 hover:border-[#E53935] text-xs font-semibold text-[#BDBDBD] hover:text-[#E53935] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> {t.signOut}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="min-h-16 py-2 px-4 sm:px-6 border-b border-white/10 bg-[#101010] flex flex-wrap items-center justify-between gap-4 no-print">
          <div className="text-sm font-semibold text-white">
            {t.adminBreadcrumb} <span className="text-[#BDBDBD] mx-1.5">/</span>{' '}
            <span className="text-[#D4AF37]">
              {navItems.find((n) => n.key === tab)?.label}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <LanguageSwitcher />
            {!isDatabaseSeeded && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeed}
                className="inline-flex items-center gap-2 min-h-[38px] px-4 rounded-xl bg-[#D4AF37] hover:bg-[#c49f2d] text-black text-xs font-bold cursor-pointer"
              >
                <Database className="w-4 h-4" />
                {seeding ? t.seeding : t.seedDemo}
              </button>
            )}
            {isDatabaseSeeded && hasDemoItems && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleClearDemo}
                className="inline-flex items-center gap-2 min-h-[38px] px-3.5 rounded-xl bg-[#1C1C1C] border border-[#E53935]/40 text-[#E53935] text-xs font-semibold hover:bg-[#E53935]/10 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t.removeDemo}
              </button>
            )}
          </div>
        </header>

        {/* Clear DEMO Notice Banner */}
        {(settings.demoModeActive || !isDatabaseSeeded || hasDemoItems) && (
          <div className="bg-[#D4AF37]/10 border-b border-[#D4AF37]/25 px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs no-print">
            <span className="text-[#D4AF37]">
              <strong>{t.demoNoticeTitle}</strong> {t.demoNoticeBody}
            </span>
            {!isDatabaseSeeded && (
              <button
                type="button"
                onClick={handleSeed}
                disabled={seeding}
                className="font-bold text-white underline cursor-pointer"
              >
                {t.publishDemoNow}
              </button>
            )}
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 overflow-y-auto">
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
        </main>
      </div>
    </div>
  );
};
