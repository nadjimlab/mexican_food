import React from 'react';
import { Flame, Tag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDZD, tText, UI_STRINGS } from '../../i18n/translations';
import type { Product } from '../../types/restaurant';
import { ProductCard } from './ProductCard';

interface FeaturedAndOffersProps {
  onSelectProduct: (product: Product) => void;
}

export const FeaturedAndOffers: React.FC<FeaturedAndOffersProps> = ({ onSelectProduct }) => {
  const { lang, products, promotions, categories } = useApp();
  const dict = UI_STRINGS[lang];

  const activePromos = promotions.filter((p) => p.isActive);
  const featuredProducts = products.filter((p) => p.isFeatured && p.isAvailable).slice(0, 8);

  const getCategoryName = (catId: string) => {
    const cat = categories.find((c) => c.id === catId);
    return cat ? tText(cat.name, lang) : '';
  };

  if (activePromos.length === 0 && featuredProducts.length === 0) return null;

  return (
    <section id="offers" className="container-fluid pt-8 sm:pt-10 pb-6 space-y-10">
      {/* Special Offers */}
      {activePromos.length > 0 && (
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <Tag className="w-5 h-5 text-[#D4AF37] shrink-0" />
            <h2 className="font-display text-fluid-h2 font-bold tracking-tight text-white">
              {dict.specialOffers}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {activePromos.map((promo) => {
              const linkedProduct = promo.productId
                ? products.find((p) => p.id === promo.productId)
                : undefined;
              return (
                <div
                  key={promo.id}
                  onClick={() => linkedProduct && onSelectProduct(linkedProduct)}
                  role={linkedProduct ? 'button' : undefined}
                  tabIndex={linkedProduct ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (linkedProduct && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onSelectProduct(linkedProduct);
                    }
                  }}
                  className={`rounded-2xl bg-[#1C1C1C] border border-[#D4AF37]/30 p-4 sm:p-5 flex items-center justify-between gap-4 transition-transform duration-150 ${
                    linkedProduct ? 'cursor-pointer hover:-translate-y-0.5 hover:border-[#D4AF37]/60' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#D4AF37] mb-1">
                      {tText(promo.badgeText, lang)}
                    </div>
                    <h3 className="text-fluid-h3 font-bold text-white truncate">
                      {tText(promo.title, lang)}
                    </h3>
                    <p className="text-sm text-[#BDBDBD] mt-1 line-clamp-2 prose-measure">
                      {tText(promo.subtitle, lang)}
                    </p>
                  </div>
                  {linkedProduct && (
                    <div className="shrink-0 text-end">
                      <span className="font-mono-num text-base font-bold text-[#E53935]">
                        {formatDZD(linkedProduct.discountPrice || linkedProduct.price, lang)}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Featured Dishes */}
      {featuredProducts.length > 0 && (
        <div>
          <div className="flex items-center gap-2.5 mb-5">
            <Flame className="w-5 h-5 text-[#E53935] shrink-0" />
            <h2 className="font-display text-fluid-h2 font-bold tracking-tight text-white">
              {dict.featuredDishes}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5 sm:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                categoryName={getCategoryName(product.categoryId)}
                onSelect={onSelectProduct}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
