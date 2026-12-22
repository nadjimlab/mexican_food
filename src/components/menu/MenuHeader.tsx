import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDZD, UI_STRINGS } from '../../i18n/translations';
import { BrandLogo } from '../common/BrandLogo';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { PWAInstallButton } from '../common/PWAHelpers';

interface MenuHeaderProps {
  onOpenCart: () => void;
  onOpenTracker: () => void;
}

export const MenuHeader: React.FC<MenuHeaderProps> = ({ onOpenCart, onOpenTracker }) => {
  const { lang, settings, cartCount, cartSubtotal, lastOrderId } = useApp();
  const dict = UI_STRINGS[lang];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 min-h-16 pt-safe bg-[#101010]/95 backdrop-blur-md border-b border-white/10 no-print">
        <div className="container-fluid h-16 flex items-center justify-between gap-2 sm:gap-6">
          {/* Mobile Menu Toggle + Brand Wordmark */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={dict.openNav}
              aria-expanded={mobileMenuOpen}
              className="md:hidden min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#BDBDBD] hover:text-white hover:bg-white/5 shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/menu" className="min-w-0 rounded-lg py-1">
              <BrandLogo name={settings.restaurantName} logoUrl={settings.logoUrl} compact />
            </Link>
          </div>

          {/* Desktop & Tablet Horizontal Nav */}
          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#BDBDBD]"
            aria-label="Main navigation"
          >
            <a
              href="#catalog"
              className="inline-flex items-center min-h-[44px] px-1 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {dict.navMenu}
            </a>
            <a
              href="#offers"
              className="inline-flex items-center min-h-[44px] px-1 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {dict.navOffers}
            </a>
            {lastOrderId && (
              <button
                type="button"
                onClick={onOpenTracker}
                className="inline-flex items-center min-h-[44px] px-1 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {dict.navTracker}
              </button>
            )}
            <Link
              to="/admin"
              className="inline-flex items-center min-h-[44px] px-1 hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0"
            >
              {dict.navAdmin}
            </Link>
          </nav>

          {/* Primary Cart CTA */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`${dict.cart} (${cartCount})`}
              className="inline-flex items-center gap-1.5 sm:gap-2.5 min-h-[44px] min-w-[44px] px-3 sm:px-4 py-2 rounded-xl bg-[#E53935] hover:bg-[#d32f2f] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="hidden min-[380px]:inline">{dict.cart}</span>
              {cartCount > 0 && (
                <span className="font-mono-num text-[11px] sm:text-xs bg-black/25 px-1.5 sm:px-2 py-0.5 rounded-md">
                  {cartCount}
                  <span className="hidden sm:inline"> · {formatDZD(cartSubtotal, lang)}</span>
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Collapsible Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden bg-black/75 backdrop-blur-sm flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-[min(86vw,21rem)] h-dvh bg-[#141414] border-e border-white/10 flex flex-col justify-between p-5 pt-safe pb-safe overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-3">
                <BrandLogo name={settings.restaurantName} logoUrl={settings.logoUrl} compact />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label={dict.closeNav}
                  className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#BDBDBD] hover:text-white hover:bg-white/5 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex flex-col gap-1.5" aria-label="Mobile drawer links">
                <a
                  href="#catalog"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] px-4 rounded-xl flex items-center text-sm font-semibold text-white hover:bg-white/5"
                >
                  {dict.navMenu}
                </a>
                <a
                  href="#offers"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] px-4 rounded-xl flex items-center text-sm font-semibold text-white hover:bg-white/5"
                >
                  {dict.navOffers}
                </a>
                {lastOrderId && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenTracker();
                    }}
                    className="min-h-[44px] px-4 rounded-xl flex items-center text-start text-sm font-semibold text-[#D4AF37] hover:bg-white/5 cursor-pointer"
                  >
                    {dict.navTracker}
                  </button>
                )}
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] px-4 rounded-xl flex items-center text-sm font-semibold text-[#BDBDBD] hover:text-[#D4AF37] hover:bg-white/5"
                >
                  {dict.navAdmin}
                </Link>
              </nav>

              <div className="pt-4 border-t border-white/10 space-y-3">
                <LanguageSwitcher />
                <div>
                  <PWAInstallButton />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 text-xs text-[#BDBDBD] space-y-1">
              <div className="font-semibold text-white">{settings.restaurantName}</div>
              <div>
                {settings.address}, {settings.city}
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
