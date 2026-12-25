import React from 'react';
import { ArrowDown, ArrowUpRight, Clock, MapPin, Phone, QrCode, Sparkles, AlertTriangle, Ban } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp, type TableResolution } from '../../context/AppContext';
import { tText, UI_STRINGS } from '../../i18n/translations';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { PWAInstallButton } from '../common/PWAHelpers';

interface HeroSectionProps {
  tableResolution: TableResolution;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ tableResolution }) => {
  const { lang, settings } = useApp();
  const dict = UI_STRINGS[lang];
  const isTableLanding = tableResolution.status === 'active' && Boolean(tableResolution.table);
  const googleMapsUrl = 'https://www.google.com/maps/place/Mexican+food+39/@33.3516459,6.8604636,17z/data=!3m1!4b1!4m6!3m5!1s0x1259110009935377:0x577e7aacdd60053d!8m2!3d33.3516459!4d6.8630385!16s%2Fg%2F11wqyfckg1';

  return (
    <section className="mf39-hero-v2 relative isolate overflow-hidden">
      {settings.coverImageUrl && (
        <div className="mf39-hero-v2__photo" aria-hidden="true">
          <img src={settings.coverImageUrl} alt="" />
        </div>
      )}
      <div className="mf39-hero-v2__texture" aria-hidden="true" />
      <div className="container-fluid relative z-10">
        <div className="mf39-hero-v2__top">
          <div className="mf39-hero-v2__edition"><span className="mf39-hero-v2__live" /> {lang === 'ar' ? 'نكهة جريئة. تجربة مختلفة.' : lang === 'fr' ? 'SAVEURS AUDACIEUSES. EXPÉRIENCE UNIQUE.' : 'BOLD FLAVOR. DIFFERENT EXPERIENCE.'}</div>
          <div className="mf39-hero-v2__controls">
            <LanguageSwitcher />
            <PWAInstallButton />
          </div>
        </div>

        {tableResolution.status === 'active' && tableResolution.table && (
          <div role="status" className="mf39-table-state mf39-table-state--active mb-5">
            <QrCode className="w-4 h-4 shrink-0" />
            <span>{dict.tableBanner}: <strong className="font-mono-num">{tableResolution.table.code}</strong> · {tText(tableResolution.table.label, lang)}</span>
          </div>
        )}
        {tableResolution.status === 'inactive' && (
          <div role="alert" className="mf39-table-state mf39-table-state--danger mb-5">
            <Ban className="w-4 h-4 shrink-0" />
            <div><strong>{dict.tableInactiveTitle} ({tableResolution.requestedCode})</strong><p>{dict.tableInactiveDesc}</p><Link to="/menu">{dict.openGeneralMenu}</Link></div>
          </div>
        )}
        {tableResolution.status === 'invalid' && (
          <div role="alert" className="mf39-table-state mf39-table-state--warning mb-5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <div><strong>{dict.tableInvalidTitle} ({tableResolution.requestedCode})</strong><p>{dict.tableInvalidDesc}</p><Link to="/menu">{dict.openGeneralMenu}</Link></div>
          </div>
        )}

        <div className={`mf39-hero-v2__stage ${isTableLanding ? 'is-table' : ''}`}>
          <div className="mf39-hero-v2__copy">
            <div className="mf39-hero-v2__kicker"><Sparkles size={15} /> {tText(settings.tagline, lang)}</div>
            <h1 className="mf39-hero-v2__title">
              <span>MEXICAN</span>
              <span>FOOD <em>39</em></span>
            </h1>
            {!isTableLanding && <p className="mf39-hero-v2__description">{tText(settings.welcomeMessage, lang)}</p>}
            <div className="mf39-hero-v2__actions">
              <a href="#catalog" className="mf39-hero-v2__primary">{dict.exploreMenu}<ArrowUpRight size={18} /></a>
              <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className="mf39-hero-v2__secondary"><MapPin size={17} /> {lang === 'ar' ? 'اعثر علينا' : lang === 'fr' ? 'Nous trouver' : 'Find us'}</a>
            </div>
            <div className="mf39-hero-v2__meta">
              <span><MapPin />{settings.address}, {settings.city}</span>
              <span><Clock />{tText(settings.openingHours, lang)}</span>
              {settings.phoneNumber && <a href={`tel:${settings.phoneNumber}`}><Phone />{settings.phoneNumber}</a>}
            </div>
          </div>
          <div className="mf39-hero-v2__art" aria-hidden="true">
            <div className="mf39-hero-v2__ring mf39-hero-v2__ring--outer" />
            <div className="mf39-hero-v2__ring mf39-hero-v2__ring--inner" />
            <div className="mf39-hero-v2__number">39</div>
            <div className="mf39-hero-v2__art-label"><span>MF</span><span>EST. FOR FLAVOR</span></div>
            <div className="mf39-hero-v2__vertical">MEXICAN FOOD CULTURE · EL OUED</div>
          </div>
        </div>
        {!isTableLanding && <div className="mf39-hero-v2__footer"><span>01 — THE MENU</span><span><ArrowDown size={14} /> {lang === 'ar' ? 'اكتشف قائمتنا' : lang === 'fr' ? 'DÉCOUVRIR LE MENU' : 'SCROLL TO DISCOVER'}</span></div>}
      </div>
    </section>
  );
};
