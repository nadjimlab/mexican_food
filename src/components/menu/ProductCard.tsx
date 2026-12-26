import React from 'react';
import { Clock, Plus, SlidersHorizontal, Flame, Sparkles } from 'lucide-react';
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
  const ingredients = product.ingredientOptions || [];
  const description = tText(product.description, lang);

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
      className={`group flex min-w-0 flex-col overflow-hidden rounded-[26px] border border-white/[0.07] bg-[#1A1A1C] shadow-[0_12px_30px_rgba(0,0,0,0.24)] transition-all duration-300 hover:-translate-y-1 hover:border-[#FF6321]/45 hover:bg-[#202023] ${!product.isAvailable ? 'opacity-60' : ''}`}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A0A0B]">
        <ProductVisual
          src={product.imageUrl}
          alt={tText(product.name, lang)}
          categoryId={product.categoryId}
          className="!h-full !w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A1A1C]/90 via-transparent to-black/25" />
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="rounded-lg border border-[#FF6321]/30 bg-[#FF6321] px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-black shadow-lg">
            {categoryName}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/60 px-2.5 py-1.5 text-[10px] font-bold text-white/90 backdrop-blur-md">
            <Clock className="h-3 w-3 text-[#FF6321]" />
            {product.prepTimeMinutes} {dict.minutes}
          </span>
        </div>
        {product.isDemo && (
          <span className="absolute bottom-3 start-3 inline-flex items-center gap-1 rounded-lg bg-black/65 px-2.5 py-1 text-[10px] font-bold text-[#FFB27D] backdrop-blur-md">
            <Sparkles className="h-3 w-3" /> Demo
          </span>
        )}
        {!product.isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/65">
            <span className="rounded-full border border-white/20 bg-black/50 px-4 py-2 text-sm font-bold text-white">{dict.unavailable}</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-2 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-lg font-black leading-tight text-white transition-colors group-hover:text-[#FF7A3D] sm:text-xl">
              {tText(product.name, lang)}
            </h3>
            <p className="mt-1 text-xs font-semibold text-[#FF7A3D]">{categoryName}</p>
          </div>
          {product.spicyLevel > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-red-500/10 px-2 py-1 text-[10px] font-bold text-red-300">
              <Flame className="h-3 w-3" /> {Array(product.spicyLevel).fill('•').join('')}
            </span>
          )}
        </div>

        {description && <p className="mb-3 line-clamp-2 text-xs leading-6 text-gray-400 sm:text-sm">{description}</p>}

        {ingredients.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            {ingredients.slice(0, 4).map((ingredient) => (
              <span key={ingredient.id} className="rounded-md border border-white/[0.06] bg-[#0F0F10] px-2 py-1 text-[10px] font-medium text-gray-400">
                {tText(ingredient.name, lang)}
              </span>
            ))}
            {ingredients.length > 4 && <span className="self-center text-[10px] text-gray-500">+{ingredients.length - 4}</span>}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/[0.07] pt-3">
          <div className="min-w-0">
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-gray-500">
              {lang === 'ar' ? 'السعر' : lang === 'fr' ? 'Prix' : 'Price'}
            </span>
            <div className="flex flex-wrap items-baseline gap-1.5">
              <span className="font-mono-num text-xl font-black text-[#FF6321]">{formatDZD(price, lang)}</span>
              {hasDiscount && <span className="font-mono-num text-xs text-gray-500 line-through">{formatDZD(product.price, lang)}</span>}
            </div>
          </div>
          <button
            type="button"
            disabled={!product.isAvailable}
            onClick={(event) => { event.stopPropagation(); onSelect(product); }}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-[#FF6321] px-3.5 py-2.5 text-xs font-black text-black shadow-[0_2px_12px_rgba(255,99,33,0.25)] transition-all hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-gray-500"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>{lang === 'ar' ? 'تخصيص' : lang === 'fr' ? 'Personnaliser' : 'Customize'}</span>
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};
