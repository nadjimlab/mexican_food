import React from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_STRINGS } from '../i18n/translations';
import { BrandLogo } from '../components/common/BrandLogo';

export const OfflinePage: React.FC = () => {
  const { lang } = useApp();
  const dict = UI_STRINGS[lang];

  return (
    <div className="min-h-dvh bg-[#101010] text-white flex flex-col items-center justify-center p-4 sm:p-6 pt-safe pb-safe text-center">
      <div className="max-w-md w-full rounded-2xl bg-[#1C1C1C] border border-white/10 p-6 sm:p-8 space-y-5">
        <div className="flex justify-center">
          <BrandLogo name="MEXICAN FOOD 39" compact />
        </div>
        <div className="w-14 h-14 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] flex items-center justify-center mx-auto">
          <WifiOff className="w-7 h-7" />
        </div>
        <h1 className="font-display text-fluid-h2 font-bold text-white">{dict.offlinePageTitle}</h1>
        <p className="text-sm text-[#BDBDBD] leading-relaxed prose-measure mx-auto">{dict.offlinePageDesc}</p>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#E53935] text-white text-sm font-semibold cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 shrink-0" />
            <span>{dict.retryConnection}</span>
          </button>
          <Link
            to="/menu"
            className="flex-1 inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-white/10 text-white text-sm font-semibold"
          >
            {dict.browseDishes}
          </Link>
        </div>
      </div>
    </div>
  );
};
