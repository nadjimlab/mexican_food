import React from 'react';
import { ArrowUpRight, Flame, Plus } from 'lucide-react';
import { formatDZD, tText } from '../../i18n/translations';
import { ProductVisual } from '../common/ProductVisual';
import type { Language, Product } from '../../types/restaurant';

interface Props {
  products: Product[];
  lang: Language;
  onSelect: (product: Product) => void;
}

export const ProductReels: React.FC<Props> = ({ products, lang, onSelect }) => {
  const title = lang === 'ar' ? 'اكتشف النكهات' : lang === 'fr' ? 'À DÉCOUVRIR' : 'DISCOVER THE FLAVORS';
  const hint = lang === 'ar' ? 'اسحب لاكتشاف المزيد' : lang === 'fr' ? 'Faites défiler pour découvrir' : 'Swipe to discover';
  if (!products.length) return null;

  return (
    <section className="container-fluid pt-7 sm:pt-8" aria-label={title}>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-black tracking-[.28em] text-[#D7FF45]">{title}</p>
          <h2 className="mt-1 font-display text-xl font-black text-white sm:text-2xl">{lang === 'ar' ? 'اختيارات تستحق التجربة' : lang === 'fr' ? 'Nos incontournables' : 'Worth a taste'}</h2>
        </div>
        <span className="shrink-0 text-[10px] text-white/45 sm:text-[11px]">{hint}</span>
      </div>

      <div className="mf39-reels no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-3">
        {products.slice(0, 5).map((product, index) => (
          <article key={product.id} className="mf39-reel-card group relative isolate h-[min(64svh,500px)] min-h-[340px] w-[82vw] max-w-[360px] shrink-0 snap-start overflow-hidden rounded-2xl border border-white/10 bg-[#171717] sm:rounded-[24px] md:h-[min(68svh,560px)] md:w-[min(32vw,420px)] md:max-w-none">
            <div className="absolute inset-0 -z-20">
              <ProductVisual src={product.imageUrl} alt={tText(product.name, lang)} categoryId={product.categoryId} className="!h-full !w-full" />
            </div>
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/45 to-black/10" />
            <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3 sm:p-5">
              <span className="rounded-full border border-white/20 bg-black/40 px-2.5 py-1 text-[10px] font-bold tracking-widest text-white/85 backdrop-blur">{String(index + 1).padStart(2, '0')} / {String(Math.min(products.length, 5)).padStart(2, '0')}</span>
              {product.spicyLevel > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-[#E53935]/85 px-2.5 py-1 text-[10px] font-bold"><Flame className="h-3 w-3" /> {product.spicyLevel}/3</span>}
            </div>
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
              <div className="mb-2 inline-flex rounded-full border border-[#D7FF45]/35 bg-[#D7FF45]/10 px-2.5 py-1 text-[9px] font-black tracking-[.14em] text-[#D7FF45]">{lang === 'ar' ? 'من قائمتنا' : lang === 'fr' ? 'À LA CARTE' : 'ON THE MENU'}</div>
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="line-clamp-2 font-display text-2xl font-black leading-tight text-white sm:text-3xl">{tText(product.name, lang)}</h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-white/70 sm:text-sm">{tText(product.description, lang)}</p>
                  <p className="mt-3 font-mono-num text-lg font-black text-[#D7FF45]">{formatDZD(product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price ? product.discountPrice : product.price, lang)}</p>
                </div>
                <button type="button" onClick={() => onSelect(product)} disabled={!product.isAvailable} className="flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-xl bg-[#D7FF45] text-[#101010] shadow-xl transition-transform active:scale-95 disabled:opacity-40" aria-label={lang === 'ar' ? 'خصص هذا الطبق' : lang === 'fr' ? 'Personnaliser' : 'Customize'}>
                  <Plus className="h-5 w-5" />
                </button>
              </div>
              <button type="button" onClick={() => onSelect(product)} className="mt-3 inline-flex min-h-10 items-center gap-2 text-[11px] font-bold text-white/75 transition-colors hover:text-[#D7FF45]">
                {lang === 'ar' ? 'التفاصيل والتخصيص' : lang === 'fr' ? 'Détails et personnalisation' : 'Details & customize'} <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
