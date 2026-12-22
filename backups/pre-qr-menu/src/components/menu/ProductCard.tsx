import React from 'react';
import { Plus } from 'lucide-react';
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
      className={`cq-card group rounded-2xl bg-[#1C1C1C] border border-white/10 overflow-hidden flex flex-col transition-all duration-150 cursor-pointer hover:-translate-y-0.5 hover:border-[#D4AF37]/45 ${
        !product.isAvailable ? 'opacity-65' : ''
      }`}
    >
      {/* 4:3 Image Area */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141414]">
        <ProductVisual
          src={product.imageUrl}
          alt={tText(product.name, lang)}
          categoryId={product.categoryId}
          className="group-hover:scale-[1.03] transition-transform duration-300"
        />
        {!product.isAvailable && (
          <div className="absolute inset-0 bg-black/65 flex items-center justify-center p-4 text-center">
            <span className="text-sm font-semibold text-white tracking-wide">
              {dict.unavailable}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          {/* Unboxed Metadata (Zero-Pill Rule) */}
          <div className="flex items-center flex-wrap gap-1.5 text-xs text-[#BDBDBD] mb-1.5">
            <span>{categoryName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">
              {product.prepTimeMinutes} {dict.minutes}
            </span>
            {product.spicyLevel > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#E53935] font-medium">
                  {dict.spicy} {Array(product.spicyLevel).fill('•').join('')}
                </span>
              </>
            )}
            {product.isDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#D4AF37]">Demo</span>
              </>
            )}
          </div>

          <h3 className="text-fluid-h3 font-bold text-white leading-snug mb-1.5">
            {tText(product.name, lang)}
          </h3>
          <p className="text-sm text-[#BDBDBD] line-clamp-2 leading-relaxed prose-measure">
            {tText(product.description, lang)}
          </p>
        </div>

        {/* Price + Action Row (wraps cleanly on ultra-narrow 320px/foldable widths) */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-white/8">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="font-mono-num text-base sm:text-lg font-bold text-white whitespace-nowrap">
              {formatDZD(activePrice, lang)}
            </span>
            {hasDiscount && (
              <span className="font-mono-num text-xs text-[#BDBDBD] line-through whitespace-nowrap">
                {formatDZD(product.price, lang)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(product);
            }}
            disabled={!product.isAvailable}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-xl bg-[#E53935] hover:bg-[#d32f2f] disabled:bg-white/10 disabled:text-[#BDBDBD] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{dict.customizeAndAdd}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
