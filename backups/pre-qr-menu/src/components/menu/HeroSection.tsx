import React from 'react';
import { Clock, MapPin, Phone, QrCode, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { tText, UI_STRINGS } from '../../i18n/translations';
import { GENERATED_IMAGES } from '../../data/demoSeed';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { PWAInstallButton } from '../common/PWAHelpers';

interface HeroSectionProps {
  onOpenTracker: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenTracker }) => {
  const { lang, settings, activeTableCode, activeOrderType, isDatabaseSeeded, lastOrderId } = useApp();
  const dict = UI_STRINGS[lang];

  const coverSrc = settings.coverImageUrl || GENERATED_IMAGES.hero;

  return (
    <section className="relative overflow-hidden border-b border-white/10">
      {/* Background Cover with Measured Scrim */}
      <div className="absolute inset-0">
        <img
          src={coverSrc}
          alt={settings.restaurantName}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-[#101010]/80 to-[#101010]/45" />
      </div>

      <div className="relative container-fluid pt-6 pb-9 sm:pt-12 sm:pb-14">
        {/* Top Utility Strip: Language Switcher + PWA Install + Quick Mobile Links */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 mb-6 sm:mb-8">
          <LanguageSwitcher />
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <PWAInstallButton />
            {lastOrderId && (
              <button
                type="button"
                onClick={onOpenTracker}
                className="md:hidden inline-flex items-center min-h-[44px] px-3.5 py-2 rounded-xl bg-[#1C1C1C] border border-[#D4AF37]/40 text-xs font-semibold text-[#D4AF37] whitespace-nowrap cursor-pointer"
              >
                {dict.navTracker}
              </button>
            )}
            <Link
              to="/admin"
              className="md:hidden inline-flex items-center min-h-[44px] px-3.5 py-2 rounded-xl bg-[#1C1C1C] border border-white/15 text-xs font-semibold text-[#BDBDBD] hover:text-white whitespace-nowrap"
            >
              {dict.navAdmin}
            </Link>
          </div>
        </div>

        {/* Context Banner for QR Table or Takeaway */}
        {activeTableCode && (
          <div className="mb-5 inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] text-sm font-semibold max-w-full">
            <QrCode className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {dict.tableBanner}: <strong className="font-mono-num">{activeTableCode}</strong>
            </span>
          </div>
        )}
        {!activeTableCode && activeOrderType === 'takeaway' && (
          <div className="mb-5 inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#E53935]/15 border border-[#E53935]/40 text-white text-sm font-semibold max-w-full">
            <ShoppingBag className="w-4 h-4 text-[#E53935] shrink-0" />
            <span className="truncate">{dict.takeawayBanner}</span>
          </div>
        )}

        {/* Headline & Welcome Copy */}
        <div className="max-w-3xl">
          <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#D4AF37] mb-2">
            {tText(settings.tagline, lang)}
          </p>
          <h1
            className="font-display text-fluid-hero font-bold tracking-tight text-white mb-4"
            style={{ textWrap: 'balance' }}
          >
            {settings.restaurantName}
          </h1>
          <p className="text-fluid-body text-[#BDBDBD] prose-measure mb-6">
            {tText(settings.welcomeMessage, lang)}
          </p>

          {/* Unboxed Restaurant Metadata */}
          <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-2 text-xs sm:text-sm text-[#BDBDBD] mb-7">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#E53935] shrink-0" />
              <span>
                {settings.address}, {settings.city}
              </span>
            </span>
            <span aria-hidden="true" className="text-white/25 hidden min-[380px]:inline">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <span>{tText(settings.openingHours, lang)}</span>
            </span>
            {settings.phoneNumber && (
              <>
                <span aria-hidden="true" className="text-white/25 hidden min-[380px]:inline">·</span>
                <a
                  href={`tel:${settings.phoneNumber}`}
                  className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 hover:text-white transition-colors font-mono-num"
                >
                  <Phone className="w-4 h-4 text-[#E53935] shrink-0" />
                  <span>{settings.phoneNumber}</span>
                </a>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#catalog"
              className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-xl bg-[#E53935] hover:bg-[#d32f2f] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              {dict.exploreMenu}
            </a>
            {(settings.demoModeActive || !isDatabaseSeeded) && (
              <span className="text-xs text-[#D4AF37]/90 prose-measure">
                {dict.demoPreviewBanner}
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
