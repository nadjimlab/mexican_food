import React from 'react';
import { AlertTriangle, ArrowDown, ArrowUpRight, Ban, Clock, MapPin, Phone, QrCode } from 'lucide-react';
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
  const mapsUrl = 'https://www.google.com/maps/place/Mexican+food+39/@33.3516459,6.8604636,17z/data=!3m1!4b1!4m6!3m5!1s0x1259110009935377:0x577e7aacdd60053d!8m2!3d33.3516459!4d6.8630385!16s%2Fg%2F11wqyfckg1';

  return (
    <section className="mf39-hero-classic relative isolate overflow-hidden">
      {settings.coverImageUrl && (
        <div className="mf39-hero-classic__photo" aria-hidden="true">
          <img src={settings.coverImageUrl} alt="" />
        </div>
      )}
      <div className="mf39-hero-classic__shade" aria-hidden="true" />
      <div className="container-fluid relative z-10">
        <div className="mf39-hero-classic__utility">
          <LanguageSwitcher />
          <PWAInstallButton />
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

        <div className="mf39-hero-classic__content">
          <div className="mf39-hero-classic__eyebrow">
            <span className="mf39-hero-classic__eyebrow-line" />
            {lang === 'ar' ? 'كل الأذواق، في مكان واحد.' : lang === 'fr' ? 'TOUTES LES SAVEURS, AU MÊME ENDROIT.' : 'EVERY TASTE, ALL IN ONE PLACE.'}
          </div>
          <h1>{settings.restaurantName || 'MEXICAN FOOD 39'}</h1>
          {!isTableLanding && (
            <p className="mf39-hero-classic__welcome">
              {lang === 'ar'
                ? 'أهلاً بكم في MEXICAN FOOD 39! اكتشفوا قائمتنا الرقمية، اختاروا ما تشتهونه من أطباق ومشروبات، خصّصوا طلبكم كما تحبون، ثم قدّموا اختياراتكم للنادل لإتمام الطلب.'
                : lang === 'fr'
                  ? 'Bienvenue chez MEXICAN FOOD 39 ! Découvrez notre menu numérique, choisissez vos plats et boissons préférés, personnalisez votre commande, puis présentez vos choix au serveur pour la confirmer.'
                  : 'Welcome to MEXICAN FOOD 39! Explore our digital menu, choose your favorite food and drinks, customize your order, then show your selections to the waiter to complete it.'}
            </p>
          )}
          <div className="mf39-hero-classic__actions">
            <a href="#catalog" className="mf39-hero-classic__primary">{dict.exploreMenu}<ArrowUpRight size={18} /></a>
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="mf39-hero-classic__secondary"><MapPin size={17} /> {lang === 'ar' ? 'موقعنا على الخريطة' : lang === 'fr' ? 'Nous trouver' : 'Find us'}</a>
          </div>
          <div className="mf39-hero-classic__details">
            <span><MapPin />{settings.address}, {settings.city}</span>
            <span><Clock />{tText(settings.openingHours, lang)}</span>
            {settings.phoneNumber && <a href={`tel:${settings.phoneNumber}`}><Phone />{settings.phoneNumber}</a>}
          </div>
        </div>
        {!isTableLanding && (
          <a href="#mf39-first-visit" className="mf39-hero-classic__discover">
            <span>{lang === 'ar' ? 'تجربة سهلة من أول زيارة' : lang === 'fr' ? 'UNE EXPÉRIENCE SIMPLE' : 'A SIMPLE FIRST VISIT'}</span>
            <ArrowDown size={16} />
          </a>
        )}
      </div>
    </section>
  );
};
