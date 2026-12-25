import React from 'react';
import { AlertTriangle, ArrowDownRight, Ban, Clock, MapPin, Phone, QrCode, Sparkles } from 'lucide-react';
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
  const officialLogoSrc = settings.logoUrl || '/mf39-official-logo.jpg';
  const isTableLanding = tableResolution.status === 'active' && Boolean(tableResolution.table);
  const googleMapsUrl = 'https://www.google.com/maps/place/Mexican+food+39/@33.3516459,6.8604636,17z/data=!3m1!4b1!4m6!3m5!1s0x1259110009935377:0x577e7aacdd60053d!8m2!3d33.3516459!4d6.8630385!16s%2Fg%2F11wqyfckg1?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D';

  return (
    <section className="mf39-hero relative isolate overflow-hidden">
      <div className="mf39-hero__backdrop" aria-hidden="true">
        <img src={coverSrc} alt="" referrerPolicy="no-referrer" />
        <div className="mf39-hero__shade" />
        <div className="mf39-hero__grain" />
      </div>

      <div className="relative z-10 container-fluid">
        <div className="mf39-hero__utility">
          <div className="mf39-hero__brandline">
            {officialLogoSrc ? (
              <img className="mf39-brand-logo" src={officialLogoSrc} alt={settings.restaurantName} />
            ) : (
              <span className="mf39-hero__brandmark">MF<span>39</span></span>
            )}
            <span className="mf39-hero__brandcaption">MEXICAN FOOD CULTURE</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <LanguageSwitcher />
            <PWAInstallButton />
          </div>
        </div>

        {tableResolution.status === 'active' && tableResolution.table && (
          <div role="status" className="mf39-table-state mf39-table-state--active mb-6">
            <QrCode className="w-4 h-4 shrink-0" />
            <span>{dict.tableBanner}: <strong className="font-mono-num">{tableResolution.table.code}</strong> · {tText(tableResolution.table.label, lang)}{tableResolution.table.zone ? ` (${tableResolution.table.zone})` : ''}</span>
          </div>
        )}
        {tableResolution.status === 'inactive' && (
          <div role="alert" className="mf39-table-state mf39-table-state--danger mb-6">
            <Ban className="w-4 h-4 shrink-0" />
            <div className="min-w-0"><strong>{dict.tableInactiveTitle} ({tableResolution.requestedCode})</strong><p>{dict.tableInactiveDesc}</p><Link to="/menu">{dict.openGeneralMenu}</Link></div>
          </div>
        )}
        {tableResolution.status === 'invalid' && (
          <div role="alert" className="mf39-table-state mf39-table-state--warning mb-6">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <div className="min-w-0"><strong>{dict.tableInvalidTitle} ({tableResolution.requestedCode})</strong><p>{dict.tableInvalidDesc}</p><Link to="/menu">{dict.openGeneralMenu}</Link></div>
          </div>
        )}

        <div className={`mf39-hero__stage ${isTableLanding ? 'mf39-hero__stage--table' : ''}`}>
          <div className="mf39-hero__copy">
            {!isTableLanding && (
              <div className="mf39-hero__eyebrow"><span /><span>{tText(settings.tagline, lang)}</span><Sparkles className="w-4 h-4" /></div>
            )}
            <h1 className="mf39-hero__title">
              <span>{settings.restaurantName}</span>
              {!isTableLanding && <em aria-hidden="true">39</em>}
            </h1>
            {!isTableLanding && (
              <p className="mf39-hero__description">{tText(settings.welcomeMessage, lang)}</p>
            )}
            <div className="mf39-hero__actions">
              <a href="#catalog" className="mf39-hero__primary">
                <span>{dict.exploreMenu}</span><ArrowDownRight className="w-5 h-5" />
              </a>
              <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className="mf39-hero__secondary">
                <MapPin className="w-4 h-4" />
                <span>{lang === 'ar' ? 'موقعنا على الخريطة' : lang === 'fr' ? 'Nous trouver' : 'Find us'}</span>
              </a>
            </div>
            <div className="mf39-hero__details">
              <span><MapPin />{settings.address}, {settings.city}</span>
              <span><Clock />{tText(settings.openingHours, lang)}</span>
              {settings.phoneNumber && <a href={`tel:${settings.phoneNumber}`}><Phone />{settings.phoneNumber}</a>}
            </div>
          </div>

          <div className="mf39-hero__visual" aria-hidden="true">
            <div className="mf39-hero__visual-ring mf39-hero__visual-ring--one" />
            <div className="mf39-hero__visual-ring mf39-hero__visual-ring--two" />
            <div className="mf39-hero__imageframe">
              {settings.logoUrl ? (
                <div className="mf39-logo-orbit">
                  <span className="mf39-logo-orbit__halo mf39-logo-orbit__halo--one" />
                  <span className="mf39-logo-orbit__halo mf39-logo-orbit__halo--two" />
                  <img className="mf39-logo-3d" src={settings.logoUrl} alt={settings.restaurantName} />
                </div>
              ) : (
                <div className="mf39-logo-placeholder" aria-label="MEXICAN FOOD 39">
                  <span className="mf39-logo-placeholder__top">MEXICAN FOOD</span>
                  <strong>39</strong>
                  <span className="mf39-logo-placeholder__bottom">REAL FLAVOR · REAL CULTURE</span>
                </div>
              )}
            </div>
            <div className="mf39-hero__stamp"><span>39</span><small>BUILT<br />TO CRAVE</small></div>
            <div className="mf39-hero__vertical">BOLD TASTE · REAL ATTITUDE</div>
          </div>
        </div>

        {!isTableLanding && (
          <div className="mf39-hero__bottomline">
            <span>01 / DISCOVER THE MENU</span>
            <span className="mf39-hero__scroll"><span /> SCROLL TO EXPLORE</span>
            {(settings.demoModeActive || !isDatabaseSeeded) && <span className="text-[#F4C542]">{dict.demoPreviewBanner}</span>}
          </div>
        )}
      </div>
    </section>
  );
};
