import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Database,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Package,
  QrCode,
  Settings,
  ShieldAlert,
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
} from '../services/firestoreService';
import type { ActivityLog } from '../types/restaurant';
import { BrandLogo } from '../components/common/BrandLogo';
import { LanguageSwitcher } from '../components/common/LanguageSwitcher';
import { AdminOverview } from '../components/admin/AdminOverview';
import { AdminCategories } from '../components/admin/AdminCategories';
import { AdminProducts } from '../components/admin/AdminProducts';
import { AdminPromotions } from '../components/admin/AdminPromotions';
import { AdminQRStudio } from '../components/admin/AdminQRStudio';
import { AdminSettings } from '../components/admin/AdminSettings';

type AdminTab = 'overview' | 'categories' | 'products' | 'promotions' | 'qr' | 'settings';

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
    signInWithGoogle,
    signOutAdmin,
  } = useApp();

  const t = ADMIN_STRINGS[lang];

  const [tab, setTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [seeding, setSeeding] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    const uLogs = subscribeActivityLogs(setLogs, () => {});
    return () => {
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

  const handleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : t.authError);
    } finally {
      setSigningIn(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-dvh bg-[#101010] text-white flex items-center justify-center p-6 text-sm text-[#BDBDBD]">
        {t.verifyingSession}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-dvh bg-[#101010] text-white flex flex-col items-center justify-center p-4 sm:p-6 pt-safe pb-safe">
        <div className="mb-6">
          <LanguageSwitcher />
        </div>
        <div className="w-full max-w-md rounded-2xl bg-[#1C1C1C] border border-white/10 p-6 sm:p-8 space-y-6 text-center">
          <div className="flex justify-center">
            <BrandLogo name={settings.restaurantName} logoUrl={settings.logoUrl} />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-white">{t.portalTitle}</h1>
            <p className="text-xs sm:text-sm text-[#BDBDBD] leading-relaxed">{t.portalSubtitle}</p>
          </div>
          {authError && (
            <div className="text-xs text-[#E53935] bg-[#E53935]/10 border border-[#E53935]/30 p-3 rounded-xl text-start">
              {authError}
            </div>
          )}
          <button
            type="button"
            disabled={signingIn}
            onClick={handleSignIn}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#E53935] hover:bg-[#d32f2f] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            <span>{signingIn ? t.signingIn : t.signInGoogle}</span>
          </button>
          <Link
            to="/menu"
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] text-xs font-semibold text-[#BDBDBD] hover:text-white"
          >
            <ExternalLink className="w-3.5 h-3.5" /> {t.returnToMenu}
          </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-dvh bg-[#101010] text-white flex flex-col items-center justify-center p-4 sm:p-6 pt-safe pb-safe">
        <div className="mb-6">
          <LanguageSwitcher />
        </div>
        <div className="w-full max-w-md rounded-2xl bg-[#1C1C1C] border border-[#E53935]/40 p-6 sm:p-8 space-y-5 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#E53935]/15 text-[#E53935] flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-xl font-bold text-white">{t.accessRestrictedTitle}</h1>
            <p className="text-xs sm:text-sm text-[#BDBDBD] leading-relaxed">{t.accessRestrictedBody}</p>
          </div>
          <div className="rounded-xl bg-[#101010] border border-white/10 p-3.5 text-start space-y-1.5 text-xs">
            <div className="text-[#BDBDBD]">
              {t.signedInAs} <strong className="text-white">{user.email}</strong>
            </div>
            <div className="text-[#BDBDBD] break-all font-mono-num">
              {t.yourUid} <strong className="text-[#D4AF37]">{user.uid}</strong>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={signOutAdmin}
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> {t.signOut}
            </button>
            <Link
              to="/menu"
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#E53935] text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" /> {t.returnToMenu}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedDemoDatabase(user);
    } finally {
      setSeeding(false);
    }
  };

  const handleClearDemo = async () => {
    setSeeding(true);
    try {
      await clearDemoItems(user);
    } finally {
      setSeeding(false);
    }
  };

  const navItems: { key: AdminTab; label: string; icon: React.ReactNode }[] = [
    { key: 'overview', label: t.tabs.overview, icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
    { key: 'categories', label: t.tabs.categories, icon: <FolderKanban className="w-4 h-4 shrink-0" /> },
    { key: 'products', label: t.tabs.products, icon: <Package className="w-4 h-4 shrink-0" /> },
    { key: 'promotions', label: t.tabs.promotions, icon: <Sparkles className="w-4 h-4 shrink-0" /> },
    { key: 'qr', label: t.tabs.qr, icon: <QrCode className="w-4 h-4 shrink-0" /> },
    { key: 'settings', label: t.tabs.settings, icon: <Settings className="w-4 h-4 shrink-0" /> },
  ];

  const mobileBottomTabs: AdminTab[] = ['overview', 'products', 'categories', 'qr'];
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
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-white/10 space-y-2.5">
          <div className="text-[11px] text-[#BDBDBD] truncate px-1">{user.email}</div>
          <Link
            to="/menu"
            className="w-full inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" /> {t.returnToMenu}
          </Link>
          <button
            type="button"
            onClick={signOutAdmin}
            className="w-full inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl bg-[#1C1C1C] border border-white/10 hover:border-[#E53935]/40 text-xs font-semibold text-[#BDBDBD] hover:text-white cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" /> {t.signOut}
          </button>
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
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <div className="text-[11px] text-[#BDBDBD] truncate px-1">{user.email}</div>
              <Link
                to="/menu"
                onClick={() => setMobileNavOpen(false)}
                className="w-full inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" /> {t.returnToMenu}
              </Link>
              <button
                type="button"
                onClick={signOutAdmin}
                className="w-full inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl bg-[#1C1C1C] border border-white/10 text-xs font-semibold text-[#BDBDBD] hover:text-white cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" /> {t.signOut}
              </button>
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
                categories={categories}
                products={products}
                promotions={promotions}
                tables={tables}
                logs={logs}
                lang={lang}
                onNavigateProducts={() => setTab('products')}
                onNavigateQr={() => setTab('qr')}
              />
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
