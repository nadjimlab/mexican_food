import React from 'react';
import { useApp } from '../../context/AppContext';
import type { Language } from '../../types/restaurant';

const LANGS: { code: Language; label: string; ariaLabel: string }[] = [
  { code: 'ar', label: 'العربية', ariaLabel: 'العربية' },
  { code: 'fr', label: 'FR', ariaLabel: 'Français' },
  { code: 'en', label: 'EN', ariaLabel: 'English' },
];

export const LanguageSwitcher: React.FC = () => {
  const { lang, setLang } = useApp();

  return (
    <div
      className="inline-flex items-center p-1 rounded-xl bg-[#1C1C1C] border border-white/10 shrink-0 max-w-full"
      role="group"
      aria-label="Language selector"
    >
      {LANGS.map((item) => {
        const active = lang === item.code;
        return (
          <button
            key={item.code}
            type="button"
            aria-pressed={active}
            aria-label={item.ariaLabel}
            onClick={() => setLang(item.code)}
            className={`min-h-[44px] sm:min-h-[38px] min-w-[44px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-[#E53935] text-white'
                : 'text-[#BDBDBD] hover:text-white hover:bg-white/5'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
};
