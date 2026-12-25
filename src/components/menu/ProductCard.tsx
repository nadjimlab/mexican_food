import React from 'react';
import { Clock, Plus } from 'lucide-react';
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
  const hasDiscount =
    product.discountPrice !== null && product.discountPrice > 0 && product.discountPrice < product.price;
  const activePrice = hasDiscount ? product.discountPrice! : product.price;

  return (
    <article
      onClick={() => onSelect(product)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(product);
        }
      }}
      className={`group relative cq-card aspect-[0.78] sm:aspect-auto sm:rounded-2xl rounded-[22px] bg-[#171717] border border-white/[0.09] overflow-hidden flex flex-col transition-all duration-300 cursor-pointer hover:-translate-y-1 hover:border-[#D7FF45]/60 hover:shadow-[0_12px_34px_rgba(215,255,69,0.08)] ${!product.isAvailable ? 'opacity-65' : ''}`}
    >
      <div className="absolute inset-0 sm:relative sm:aspect-[4/3] sm:w-full sm:shrink-0 overflow-hidden bg-[#141414]">
        <ProductVisual
          src={product.imageUrl}
          alt={tText(product.name, lang)}
          categoryId={product.categoryId}
          className="!absolute inset-0 !h-full !w-full object-cover transition-transform duration-700 group-hover:scale-110 sm:!relative sm:!inset-auto sm:!aspect-[4/3]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/0 sm:hidden" />
        {!product.isAvailable && (
          <div className="absolute inset-0 bg-black/65 flex items-center justify-center p-4 text-center">
            <span className="text-sm font-semibold text-white tracking-wide">{dict.unavailable}</span>
          </div>
        )}
        <div className="absolute top-3 start-3 hidden sm:flex items-center gap-1.5 rounded-full bg-black/65 backdrop-blur-md px-2.5 py-1.5 text-[11px] text-white">
          <Clock className="w-3 h-3 text-[#D7FF45]" />
          {product.prepTimeMinutes} {dict.minutes}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 p-3.5 sm:hidden flex flex-col gap-2 text-start">
        <div className="text-[10px] font-bold tracking-wide text-[#D7FF45] uppercase">{categoryName}</div>
        <h3 className="text-[clamp(0.9rem,3.7vw,1.15rem)] font-extrabold text-white leading-snug line-clamp-2 drop-shadow-lg">
          {tText(product.name, lang)}
        </h3>
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/20">
          <span className="font-mono-num text-base font-black text-[#D7FF45] whitespace-nowrap">
            {formatDZD(activePrice, lang)}
          </span>
          <span className="w-8 h-8 rounded-full bg-[#D7FF45] text-black inline-flex items-center justify-center shrink-0 shadow-lg">
            <Plus className="w-4 h-4" />
          </span>
        </div>
      </div>

      <div className="hidden sm:flex p-4 sm:p-5 flex-1 flex-col justify-between gap-4">
        <div>
          <div className="flex items-center flex-wrap gap-1.5 text-xs text-[#BDBDBD] mb-1.5">
            <span>{categoryName}</span><span aria-hidden="true">·</span>
            <span className="font-mono-num">{product.prepTimeMinutes} {dict.minutes}</span>
            {product.spicyLevel > 0 && <><span aria-hidden="true">·</span><span className="text-[#E53935] font-medium">{dict.spicy} {Array(product.spicyLevel).fill('•').join('')}</span></>}
            {product.isDemo && <><span aria-hidden="true">·</span><span className="text-[#D4AF37]">Demo</span></>}
          </div>
          <h3 className="text-fluid-h3 font-bold text-white leading-snug mb-1.5">{tText(product.name, lang)}</h3>
          <p className="text-sm text-[#BDBDBD] line-clamp-2 leading-relaxed prose-measure">{tText(product.description, lang)}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-white/8">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="font-mono-num text-base sm:text-lg font-bold text-white whitespace-nowrap">{formatDZD(activePrice, lang)}</span>
            {hasDiscount && <span className="font-mono-num text-xs text-[#BDBDBD] line-through whitespace-nowrap">{formatDZD(product.price, lang)}</span>}
          </div>
          <button type="button" onClick={(e) => { e.stopPropagation(); onSelect(product); }} disabled={!product.isAvailable}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-xl bg-[#E53935] hover:bg-[#d32f2f] disabled:bg-white/10 disabled:text-[#BDBDBD] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer">
            <Plus className="w-4 h-4 shrink-0" /><span>{dict.customizeAndAdd}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
