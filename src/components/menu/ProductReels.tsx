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
  const hint = lang === 'ar' ? 'اسحب للأعلى لاكتشاف المزيد' : lang === 'fr' ? 'Faites défiler pour découvrir' : 'Scroll to discover more';
  if (!products.length) return null;

  return (
    <section className="container-fluid pt-8" aria-label={title}>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-black tracking-[.28em] text-[#D7FF45]">{title}</p>
          <h2 className="mt-1 font-display text-2xl font-black text-white">{lang === 'ar' ? 'اختيارات تستحق التجربة' : lang === 'fr' ? 'Nos incontournables' : 'Worth a taste'}</h2>
        </div>
        <span className="text-[11px] text-white/45">{hint}</span>
      </div>
      <div className="flex snap-y snap-mandatory flex-col gap-4 overflow-y-auto overscroll-contain rounded-[28px] md:max-h-[78dvh] md:pe-1">
        {products.slice(0, 8).map((product, index) => (
          <article key={product.id} className="group relative isolate min-h-[72dvh] snap-start overflow-hidden rounded-[28px] border border-white/10 bg-[#171717] md:min-h-[68dvh]">
            <div className="absolute inset-0 -z-20">
              <ProductVisual src={product.imageUrl} alt={tText(product.name, lang)} categoryId={product.categoryId} className="!h-full !w-full" />
            </div>
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/30 to-black/10" />
            <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5">
              <span className="rounded-full border border-white/20 bg-black/35 px-3 py-1.5 text-[10px] font-bold tracking-widest text-white/85 backdrop-blur">{String(index + 1).padStart(2, '0')} / {String(Math.min(products.length, 8)).padStart(2, '0')}</span>
              {product.spicyLevel > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-[#E53935]/80 px-3 py-1.5 text-xs font-bold"><Flame className="h-3.5 w-3.5" /> {product.spicyLevel}/3</span>}
            </div>
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
              <div className="mb-3 inline-flex rounded-full border border-[#D7FF45]/35 bg-[#D7FF45]/10 px-3 py-1.5 text-[10px] font-black tracking-[.16em] text-[#D7FF45]">{lang === 'ar' ? 'من قائمتنا' : lang === 'fr' ? 'À LA CARTE' : 'ON THE MENU'}</div>
              <div className="flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-display text-3xl font-black leading-tight text-white sm:text-4xl">{tText(product.name, lang)}</h3>
                  <p className="mt-2 line-clamp-2 max-w-xl text-sm leading-6 text-white/70">{tText(product.description, lang)}</p>
                  <p className="mt-4 font-mono-num text-xl font-black text-[#D7FF45]">{formatDZD(product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price ? product.discountPrice : product.price, lang)}</p>
                </div>
                <button type="button" onClick={() => onSelect(product)} disabled={!product.isAvailable} className="flex min-h-14 min-w-14 shrink-0 items-center justify-center rounded-2xl bg-[#D7FF45] text-[#101010] shadow-xl transition-transform active:scale-95 disabled:opacity-40" aria-label={lang === 'ar' ? 'خصص هذا الطبق' : lang === 'fr' ? 'Personnaliser' : 'Customize'}>
                  <Plus className="h-6 w-6" />
                </button>
              </div>
              <button type="button" onClick={() => onSelect(product)} className="mt-5 inline-flex min-h-11 items-center gap-2 text-xs font-bold text-white/75 transition-colors hover:text-[#D7FF45]">
                {lang === 'ar' ? 'التفاصيل والتخصيص' : lang === 'fr' ? 'Détails et personnalisation' : 'Details & customize'} <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
