import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Menu, X, Facebook, Instagram, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDZD, UI_STRINGS } from '../../i18n/translations';
import { BrandLogo } from '../common/BrandLogo';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { PWAInstallButton } from '../common/PWAHelpers';

interface MenuHeaderProps {
  onOpenSelection: () => void;
  minimal?: boolean;
}

export const MenuHeader: React.FC<MenuHeaderProps> = ({ onOpenSelection, minimal = false }) => {
  const { lang, settings, selectionCount, selectionSubtotal, activeTableCode } = useApp();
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

  const menuLinkHref = activeTableCode ? `/menu?table=${encodeURIComponent(activeTableCode)}` : '/menu';
  const socialLinks = [
    { label: 'Instagram', href: 'https://www.instagram.com/mexican.food39/', Icon: Instagram, brand: 'text-[#E1306C]', glow: 'hover:shadow-[0_0_22px_rgba(225,48,108,0.38)]', background: 'from-[#833AB4]/30 via-[#E1306C]/25 to-[#FCAF45]/30' },
    { label: 'Facebook', href: 'https://www.facebook.com/share/1RvZpRdtCx/', Icon: Facebook, brand: 'text-[#1877F2]', glow: 'hover:shadow-[0_0_22px_rgba(24,119,242,0.38)]', background: 'from-[#1877F2]/35 to-[#0866FF]/15' },
    { label: 'WhatsApp', href: 'https://wa.me/213774818059', Icon: MessageCircle, brand: 'text-[#25D366]', glow: 'hover:shadow-[0_0_22px_rgba(37,211,102,0.38)]', background: 'from-[#25D366]/30 to-[#128C7E]/15' },
    { label: 'Call', href: 'tel:+213774818059', Icon: Phone, brand: 'text-[#F4C542]', glow: 'hover:shadow-[0_0_22px_rgba(244,197,66,0.3)]', background: 'from-[#F4C542]/25 to-[#E53935]/15' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 min-h-16 pt-safe bg-[#101010]/95 backdrop-blur-md border-b border-white/10 no-print">
        <div className="container-fluid h-16 flex items-center justify-between gap-2 sm:gap-6">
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
            <Link to={menuLinkHref} className="min-w-0 rounded-lg py-1">
              <BrandLogo name={minimal ? "" : settings.restaurantName} logoUrl={settings.logoUrl} compact />
            </Link>
          </div>

          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#BDBDBD]"
            aria-label="Main navigation"
          >
            <a href="#catalog" className="inline-flex items-center min-h-[44px] px-1 hover:text-white transition-colors whitespace-nowrap shrink-0">
              {dict.navMenu}
            </a>
            <a href="#offers" className="inline-flex items-center min-h-[44px] px-1 hover:text-white transition-colors whitespace-nowrap shrink-0">
              {dict.navOffers}
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {!minimal && socialLinks.length > 0 && (
              <div className="mf39-menu-header-social flex items-center gap-1.5 sm:gap-2" aria-label="Social media links">
                {socialLinks.map(({ label, href, Icon, brand, glow, background }) => (
                  <a
                    key={label}
                    href={href}
                    target={label === 'Call' ? undefined : '_blank'}
                    rel={label === 'Call' ? undefined : 'noopener noreferrer'}
                    aria-label={label}
                    title={label}
                    className={`group w-9 h-9 sm:w-10 sm:h-10 rounded-full inline-flex items-center justify-center ${brand} bg-gradient-to-br ${background} backdrop-blur-xl border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.38),0_5px_18px_rgba(0,0,0,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 ${glow}`}
                  >
                    <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px] transition-transform duration-300 group-hover:scale-110" />
                  </a>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={onOpenSelection}
              aria-label={`${dict.selectionBtn} (${selectionCount})`}
              className="inline-flex items-center gap-1.5 sm:gap-2.5 min-h-[44px] min-w-[44px] px-3 sm:px-4 py-2 rounded-xl bg-[#E53935] hover:bg-[#d32f2f] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ClipboardList className="w-4 h-4 shrink-0" />
              <span className="hidden min-[380px]:inline">{dict.selectionBtn}</span>
              {selectionCount > 0 && (
                <span className="font-mono-num text-[11px] sm:text-xs bg-black/25 px-1.5 sm:px-2 py-0.5 rounded-md">
                  {selectionCount}
                  <span className="hidden sm:inline"> · {formatDZD(selectionSubtotal, lang)}</span>
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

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
                <a href="#catalog" onClick={() => setMobileMenuOpen(false)} className="min-h-[44px] px-4 rounded-xl flex items-center text-sm font-semibold text-white hover:bg-white/5">
                  {dict.navMenu}
                </a>
                <a href="#offers" onClick={() => setMobileMenuOpen(false)} className="min-h-[44px] px-4 rounded-xl flex items-center text-sm font-semibold text-white hover:bg-white/5">
                  {dict.navOffers}
                </a>
              </nav>

              <div className="pt-4 border-t border-white/10 space-y-3">
                <div className="flex items-center gap-3" aria-label="Social media and contact links">
                  {socialLinks.map(({ label, href, Icon, brand, glow, background }) => (
                    <a key={label} href={href} target={label === 'Call' ? undefined : '_blank'} rel={label === 'Call' ? undefined : 'noopener noreferrer'} aria-label={label} title={label}
                      className={`w-11 h-11 rounded-full inline-flex items-center justify-center ${brand} bg-gradient-to-br ${background} backdrop-blur-xl border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.38),0_5px_18px_rgba(0,0,0,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 ${glow}`}>
                      <Icon className="w-5 h-5" />
                    </a>
                  ))}
                </div>
                <LanguageSwitcher />
                <div><PWAInstallButton /></div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 text-xs text-[#BDBDBD] space-y-1">
              <div className="font-semibold text-white">{settings.restaurantName}</div>
              <div>{settings.address}, {settings.city}</div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
