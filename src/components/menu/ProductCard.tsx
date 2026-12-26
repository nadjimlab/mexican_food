import React from 'react';
import { Plus, Flame, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDZD, tText, UI_STRINGS } from '../../i18n/translations';
import type { Product } from '../../types/restaurant';
import { ProductVisual } from '../common/ProductVisual';

interface ProductCardProps {
  product: Product;
  categoryName: string;
  onSelect: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, categoryName, onSelect }) => {
  const { lang } = useApp();
  const dict = UI_STRINGS[lang];
  const hasDiscount = product.discountPrice !== null && product.discountPrice > 0 && product.discountPrice < product.price;
  const price = hasDiscount ? product.discountPrice! : product.price;
  const description = tText(product.description, lang);
  const ingredients = product.ingredientOptions || [];

  return (
    <article
      onClick={() => onSelect(product)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect(product);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`${tText(product.name, lang)} — ${formatDZD(price, lang)}`}
      className={`group flex min-w-0 flex-col overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#171719] shadow-[0_14px_34px_rgba(0,0,0,0.30)] transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:border-[#FF6321]/45 hover:shadow-[0_18px_42px_rgba(0,0,0,0.4)] ${!product.isAvailable ? 'opacity-65' : ''}`}
    >
      <div className="relative aspect-[5/4] w-full overflow-hidden bg-[#0B0B0C]">
        <ProductVisual
          src={product.imageUrl}
          alt={tText(product.name, lang)}
          categoryId={product.categoryId}
          className="!h-full !w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171719]/65 via-transparent to-black/20" />
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="max-w-[70%] truncate rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-[10px] font-extrabold text-white backdrop-blur-md">
            {categoryName}
          </span>
          <div className="flex items-center gap-1.5">
            {product.spicyLevel > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E54835] px-2.5 py-1.5 text-[10px] font-black text-white shadow-lg">
                <Flame className="h-3 w-3" /> {product.spicyLevel}/3
              </span>
            )}
            {product.isDemo && (
              <span className="inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1.5 text-[10px] font-bold text-[#FFB27D] backdrop-blur-md">
                <Sparkles className="h-3 w-3" /> Demo
              </span>
            )}
          </div>
        </div>
        {!product.isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/65">
            <span className="rounded-full border border-white/20 bg-black/60 px-4 py-2 text-sm font-bold text-white">{dict.unavailable}</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col px-4 pb-4 pt-3.5 text-center sm:px-5 sm:pb-5">
        <h3 className="font-display text-xl font-black leading-tight text-white transition-colors group-hover:text-[#FF8A50] sm:text-2xl">
          {tText(product.name, lang)}
        </h3>
        {description && (
          <p className="mx-auto mt-2 line-clamp-2 max-w-[38ch] text-[11px] leading-5 text-white/55 sm:text-xs">
            {description}
          </p>
        )}

        {ingredients.length > 0 && (
          <div className="mt-3 flex min-h-6 flex-wrap justify-center gap-1.5">
            {ingredients.slice(0, 3).map((ingredient) => (
              <span key={ingredient.id} className="rounded-full border border-white/[0.08] bg-black/25 px-2.5 py-1 text-[9px] font-medium text-white/55">
                {tText(ingredient.name, lang)}
              </span>
            ))}
            {ingredients.length > 3 && <span className="self-center text-[9px] text-white/40">+{ingredients.length - 3}</span>}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-3.5">
          <div className="min-w-0 text-start">
            <span className="mb-0.5 block text-[9px] font-bold uppercase tracking-[.16em] text-white/40">
              {lang === 'ar' ? 'السعر' : lang === 'fr' ? 'PRIX' : 'PRICE'}
            </span>
            <div className="flex flex-wrap items-baseline gap-1.5">
              <span className="font-mono-num text-lg font-black text-[#FF6321] sm:text-xl">{formatDZD(price, lang)}</span>
              {hasDiscount && <span className="font-mono-num text-[10px] text-white/35 line-through">{formatDZD(product.price, lang)}</span>}
            </div>
          </div>
          <button
            type="button"
            disabled={!product.isAvailable}
            onClick={(event) => { event.stopPropagation(); onSelect(product); }}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-[#FF6321] px-4 py-2.5 text-xs font-black text-[#17100C] shadow-[0_5px_18px_rgba(255,99,33,0.22)] transition-all hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/35"
          >
            <span>{lang === 'ar' ? 'خصص طلبك' : lang === 'fr' ? 'Personnaliser' : 'Customize'}</span>
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
};
