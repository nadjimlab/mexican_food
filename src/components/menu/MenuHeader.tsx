import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDZD, UI_STRINGS } from '../../i18n/translations';
import { BrandLogo } from '../common/BrandLogo';

interface MenuHeaderProps {
  onOpenCart: () => void;
  onOpenTracker: () => void;
}

export const MenuHeader: React.FC<MenuHeaderProps> = ({ onOpenCart, onOpenTracker }) => {
  const { lang, settings, cartCount, cartSubtotal, lastOrderId } = useApp();
  const dict = UI_STRINGS[lang];

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#101010]/90 backdrop-blur-md border-b border-white/10 no-print">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link to="/menu" className="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D4AF37] rounded-lg">
          <BrandLogo name={settings.restaurantName} logoUrl={settings.logoUrl} compact />
        </Link>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#BDBDBD]" aria-label="Main navigation">
          <a
            href="#catalog"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {dict.navMenu}
          </a>
          <a
            href="#offers"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {dict.navOffers}
          </a>
          {lastOrderId && (
            <button
              type="button"
              onClick={onOpenTracker}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {dict.navTracker}
            </button>
          )}
          <Link
            to="/admin"
            className="hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0"
          >
            {dict.navAdmin}
          </Link>
        </nav>

        {/* Zone 3: Primary Cart CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#E53935] hover:bg-[#d32f2f] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>{dict.cart}</span>
            {cartCount > 0 && (
              <span className="font-mono-num text-xs bg-black/25 px-2 py-0.5 rounded-md">
                {cartCount} · {formatDZD(cartSubtotal, lang)}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
