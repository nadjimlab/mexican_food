import React from 'react';
import { useApp } from '../../context/AppContext';
import type { Language } from '../../types/restaurant';

const LANGS: { code: Language; label: string }[] = [
  { code: 'ar', label: 'العربية' },
  { code: 'fr', label: 'FR' },
  { code: 'en', label: 'EN' },
];

export const LanguageSwitcher: React.FC = () => {
  const { lang, setLang } = useApp();

  return (
    <div
      className="inline-flex items-center p-1 rounded-lg bg-[#1C1C1C] border border-white/10 shrink-0"
      role="group"
      aria-label="Language selector"
    >
      {LANGS.map((item) => {
        const active = lang === item.code;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => setLang(item.code)}
            className={`min-h-[36px] px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
