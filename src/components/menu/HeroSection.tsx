import React from 'react';
import { AlertTriangle, Ban, Clock, MapPin, Phone, QrCode } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp, type TableResolution } from '../../context/AppContext';
import { tText, UI_STRINGS } from '../../i18n/translations';
import { GENERATED_IMAGES } from '../../data/demoSeed';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { PWAInstallButton } from '../common/PWAHelpers';

interface HeroSectionProps {
  tableResolution: TableResolution;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ tableResolution }) => {
  const { lang, settings, isDatabaseSeeded } = useApp();
  const dict = UI_STRINGS[lang];

  const coverSrc = settings.coverImageUrl || GENERATED_IMAGES.hero;
  const isTableLanding = tableResolution.status === 'active' && Boolean(tableResolution.table);
  const googleMapsUrl = 'https://www.google.com/maps/place/Mexican+food+39/@33.3516459,6.8604636,17z/data=!3m1!4b1!4m6!3m5!1s0x1259110009935377:0x577e7aacdd60053d!8m2!3d33.3516459!4d6.8630385!16s%2Fg%2F11wqyfckg1?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D';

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

      <div className={`relative container-fluid ${isTableLanding ? 'pt-4 pb-5 sm:pt-7 sm:pb-8' : 'pt-6 pb-9 sm:pt-12 sm:pb-14'}`}>
        {/* Top Utility Strip: Language Switcher + PWA Install */}
        <div className={`flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 ${isTableLanding ? 'mb-4' : 'mb-6 sm:mb-8'}`}>
          <LanguageSwitcher />
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <PWAInstallButton />
          </div>
        </div>

        {/* QR Dining Table Validation States */}
        {tableResolution.status === 'active' && tableResolution.table && (
          <div
            role="status"
            className="mb-5 inline-flex flex-wrap items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/45 text-[#D4AF37] text-sm font-semibold max-w-full"
          >
            <QrCode className="w-4 h-4 shrink-0" />
            <span>
              {dict.tableBanner}:{' '}
              <strong className="font-mono-num text-white">{tableResolution.table.code}</strong>
              {' · '}
              <span className="text-white/90">{tText(tableResolution.table.label, lang)}</span>
              {tableResolution.table.zone && (
                <span className="text-[#BDBDBD] font-normal">
                  {' '}
                  ({tableResolution.table.zone})
                </span>
              )}
            </span>
          </div>
        )}

        {tableResolution.status === 'inactive' && (
          <div
            role="alert"
            className="mb-6 rounded-2xl bg-[#E53935]/15 border border-[#E53935]/45 p-4 sm:p-5 max-w-2xl space-y-2"
          >
            <div className="flex items-center gap-2 text-[#E53935] font-bold text-sm">
              <Ban className="w-4 h-4 shrink-0" />
              <span>
                {dict.tableInactiveTitle} ({tableResolution.requestedCode})
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#BDBDBD] leading-relaxed">
              {dict.tableInactiveDesc}
            </p>
            <Link
              to="/menu"
              className="inline-flex items-center min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
            >
              {dict.openGeneralMenu}
            </Link>
          </div>
        )}

        {tableResolution.status === 'invalid' && (
          <div
            role="alert"
            className="mb-6 rounded-2xl bg-amber-500/15 border border-amber-500/45 p-4 sm:p-5 max-w-2xl space-y-2"
          >
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                {dict.tableInvalidTitle} ({tableResolution.requestedCode})
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#BDBDBD] leading-relaxed">
              {dict.tableInvalidDesc}
            </p>
            <Link
              to="/menu"
              className="inline-flex items-center min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
            >
              {dict.openGeneralMenu}
            </Link>
          </div>
        )}

        {/* Headline & Welcome Copy */}
        <div className="max-w-3xl">
          {!isTableLanding && (
            <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#D4AF37] mb-2">
              {tText(settings.tagline, lang)}
            </p>
          )}
          <h1
            className={`font-display font-bold tracking-tight text-white ${isTableLanding ? 'text-2xl sm:text-3xl mb-2' : 'text-fluid-hero mb-4'}`}
            style={{ textWrap: 'balance' }}
          >
            {settings.restaurantName}
          </h1>
          {!isTableLanding && (
            <p className="text-fluid-body text-[#BDBDBD] prose-measure mb-6">
              {tText(settings.welcomeMessage, lang)}
            </p>
          )}

          {/* Unboxed Restaurant Metadata */}
          <div className={`flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-2 text-xs sm:text-sm text-[#BDBDBD] ${isTableLanding ? 'mb-4' : 'mb-7'}`}>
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

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <a
              href="#catalog"
              className={`inline-flex items-center justify-center rounded-xl bg-[#E53935] hover:bg-[#d32f2f] text-white text-sm font-semibold transition-colors whitespace-nowrap ${isTableLanding ? 'min-h-[44px] px-5 py-2.5' : 'min-h-[48px] px-6 py-3'}`}
            >
              {dict.exploreMenu}
            </a>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={lang === 'ar' ? 'افتح موقع المطعم على خرائط Google' : 'Open restaurant location in Google Maps'}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl border border-[#D4AF37]/60 bg-black/35 hover:bg-[#D4AF37]/15 text-[#F1D58A] text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap"
            >
              <MapPin className="w-4 h-4 shrink-0" />
              <span>{lang === 'ar' ? 'موقعنا على الخريطة' : lang === 'fr' ? 'Nous trouver' : 'Find Us on Google Maps'}</span>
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
