import React, { useEffect, useState } from 'react';
import { Clock, Flame, ListChecks, Minus, Plus, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDZD, tText, UI_STRINGS } from '../../i18n/translations';
import type { Product, ProductExtra, ProductIngredient, ProductVariant } from '../../types/restaurant';
import { ProductVisual } from '../common/ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAdded: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAdded,
}) => {
  const { lang, addToSelection } = useApp();
  const dict = UI_STRINGS[lang];

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(undefined);
  const [selectedExtras, setSelectedExtras] = useState<ProductExtra[]>([]);
  const [removedIngredients, setRemovedIngredients] = useState<ProductIngredient[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [instructions, setInstructions] = useState('');

  useEffect(() => {
    if (!product) return;
    setSelectedImageIdx(0);
    setSelectedVariant(product.variants?.[0]);
    setSelectedExtras([]);
    setRemovedIngredients([]);
    setQuantity(1);
    setInstructions('');
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const images =
    product.galleryUrls && product.galleryUrls.length > 0
      ? product.galleryUrls
      : product.imageUrl
        ? [product.imageUrl]
        : [];

  const basePrice =
    product.discountPrice !== null && product.discountPrice > 0 && product.discountPrice < product.price
      ? product.discountPrice
      : product.price;

  const variantDelta = selectedVariant ? selectedVariant.priceDelta : 0;
  const extrasSum = selectedExtras.reduce((sum, e) => sum + e.price, 0);
  const unitTotal = basePrice + variantDelta + extrasSum;
  const grandTotal = unitTotal * quantity;
  const ingredientsText = tText(product.ingredients, lang).trim();

  const toggleIngredient = (ingredient: ProductIngredient) => {
    if (!ingredient.removable) return;
    setRemovedIngredients((prev) => prev.some((item) => item.id === ingredient.id)
      ? prev.filter((item) => item.id !== ingredient.id)
      : [...prev, ingredient]);
  };

  const toggleExtra = (extra: ProductExtra) => {
    setSelectedExtras((prev) =>
      prev.some((e) => e.id === extra.id) ? prev.filter((e) => e.id !== extra.id) : [...prev, extra],
    );
  };

  const handleAdd = () => {
    if (!product.isAvailable) return;
    addToSelection(product, quantity, selectedVariant, selectedExtras, instructions, removedIngredients);
    onAdded();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-stretch justify-center bg-[#090909]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full h-[100dvh] sm:h-auto sm:max-h-[96dvh] sm:max-w-2xl bg-[#111111] sm:border sm:border-white/10 sm:rounded-[30px] overflow-hidden flex flex-col shadow-[0_-18px_70px_rgba(0,0,0,0.55)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Gallery / Image */}
        <div className="relative h-[39dvh] min-h-[230px] max-h-[390px] sm:h-auto sm:aspect-[16/8] sm:max-h-none w-full bg-[#101010] shrink-0">
          <ProductVisual
            src={images[selectedImageIdx] || product.imageUrl}
            alt={tText(product.name, lang)}
            categoryId={product.categoryId}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-[max(1rem,env(safe-area-inset-top))] start-4 min-w-[46px] min-h-[46px] rounded-2xl border border-white/20 bg-black/55 hover:bg-black/80 backdrop-blur-md text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {images.length > 1 && (
            <div className="absolute bottom-3 start-3 flex items-center gap-2 overflow-x-auto max-w-[calc(100%-1.5rem)]">
              {images.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}_${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  aria-label={`Photo ${idx + 1}`}
                  className={`min-w-[48px] min-h-[44px] w-12 h-11 rounded-lg overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                    idx === selectedImageIdx ? 'border-[#D4AF37]' : 'border-white/25 opacity-75'
                  }`}
                >
                  <img src={imgUrl} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Scrollable Details */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-5 sm:p-7 space-y-6 sm:space-y-7">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#BDBDBD] mb-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] border border-white/[0.08] px-3 py-1.5 font-mono-num">
                <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                {product.prepTimeMinutes} {dict.minutes}
              </span>
              {product.spicyLevel > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#E53935] font-medium">
                    <Flame className="w-3.5 h-3.5" />
                    {dict.spicy} ({product.spicyLevel}/3)
                  </span>
                </>
              )}
              {product.isDemo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 text-[#D4AF37]">Demo Item</span>
                </>
              )}
            </div>
            <div className="flex flex-col items-start gap-3">
              <h2 id="product-modal-title" className="font-display text-[clamp(1.7rem,7vw,2.5rem)] font-black leading-[1.12] tracking-tight text-white">
                {tText(product.name, lang)}
              </h2>
              <div className="flex items-baseline gap-2 shrink-0 rounded-2xl bg-[#D4AF37]/[0.10] border border-[#D4AF37]/20 px-4 py-2">
                <div className="font-mono-num text-lg sm:text-xl font-bold text-[#D4AF37]">
                  {formatDZD(basePrice, lang)}
                </div>
                {product.discountPrice !== null && product.discountPrice > 0 && product.discountPrice < product.price && (
                  <div className="font-mono-num text-xs text-[#BDBDBD] line-through">
                    {formatDZD(product.price, lang)}
                  </div>
                )}
              </div>
            </div>
            <p className="text-sm sm:text-base text-[#BDBDBD] mt-1 leading-7 prose-measure">
              {tText(product.description, lang)}
            </p>

            {product.ingredientOptions && product.ingredientOptions.length > 0 ? (
              <div className="mt-4 rounded-[22px] bg-gradient-to-br from-[#202020] to-[#151515] border border-white/[0.09] p-4 sm:p-5 space-y-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37]">
                  <ListChecks className="w-3.5 h-3.5 shrink-0" />
                  <span>{dict.ingredientsLabel}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.ingredientOptions.map((ingredient) => {
                    const removed = removedIngredients.some((item) => item.id === ingredient.id);
                    return (
                      <button key={ingredient.id} type="button" disabled={!ingredient.removable}
                        aria-pressed={removed} onClick={() => toggleIngredient(ingredient)}
                        className={`min-h-[40px] px-3 rounded-lg border text-xs transition-colors ${removed ? 'border-[#E53935] bg-[#E53935]/15 text-[#E7A09E] line-through' : 'border-white/10 bg-[#101010] text-[#BDBDBD]'} ${ingredient.removable ? 'cursor-pointer hover:border-[#E53935]' : 'cursor-default opacity-80'}`}>
                        {tText(ingredient.name, lang)}{ingredient.removable ? (removed ? ' · ' + (lang === 'ar' ? 'محذوف' : lang === 'fr' ? 'retiré' : 'removed') : ' ×') : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : ingredientsText && (
              <div className="mt-4 rounded-[22px] bg-gradient-to-br from-[#202020] to-[#151515] border border-white/[0.09] p-4 sm:p-5 space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37]">
                  <ListChecks className="w-3.5 h-3.5 shrink-0" />
                  <span>{dict.ingredientsLabel}</span>
                </div>
                <p className="text-xs sm:text-sm text-[#BDBDBD] leading-relaxed">{ingredientsText}</p>
              </div>
            )}
          </div>

          {/* Variants / Sizes */}
          {product.variants && product.variants.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-white mb-2.5">{dict.sizeOrVariant}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {product.variants.map((variant) => {
                  const active = selectedVariant?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedVariant(variant)}
                      className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        active
                          ? 'border-[#E53935] bg-[#E53935]/15 text-white font-semibold'
                          : 'border-white/10 bg-[#141414] text-[#BDBDBD] hover:border-white/25'
                      }`}
                    >
                      <span className="truncate">{tText(variant.name, lang)}</span>
                      <span className="font-mono-num text-xs text-[#D4AF37] shrink-0">
                        {variant.priceDelta > 0 ? `+${formatDZD(variant.priceDelta, lang)}` : '—'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Extras & Sauces */}
          {product.extras && product.extras.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-white mb-2.5">{dict.extrasAndSauces}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {product.extras.map((extra) => {
                  const checked = selectedExtras.some((e) => e.id === extra.id);
                  return (
                    <button
                      key={extra.id}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleExtra(extra)}
                      className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        checked
                          ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-white font-semibold'
                          : 'border-white/10 bg-[#141414] text-[#BDBDBD] hover:border-white/25'
                      }`}
                    >
                      <span className="truncate">{tText(extra.name, lang)}</span>
                      <span className="font-mono-num text-xs text-[#D4AF37] shrink-0">
                        +{formatDZD(extra.price, lang)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Special Notes for Waiter */}
          <div>
            <label htmlFor="item-instructions" className="block text-sm font-semibold text-white mb-2">
              {dict.specialInstructions}
            </label>
            <textarea
              id="item-instructions"
              rows={2}
              maxLength={200}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder={dict.instructionsPlaceholder}
              className="w-full rounded-xl bg-[#141414] border border-white/10 px-4 py-2.5 text-sm text-white placeholder:text-[#BDBDBD]/50 focus:outline-none focus:border-[#D4AF37]"
            />
          </div>
        </div>

        {/* Sticky Bottom Add Bar */}
        <div className="px-4 py-3 sm:p-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-[#0c0c0c]/95 backdrop-blur-2xl border-t border-white/[0.08] flex-row items-center justify-between gap-2.5 sm:gap-3 shrink-0">
          <div className="inline-flex items-center rounded-xl bg-white/[0.06] border border-white/[0.10] p-1 shrink-0">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-white hover:bg-white/10 cursor-pointer"
              aria-label="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-mono-num w-8 text-center text-sm font-bold text-white">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(50, q + 1))}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-white hover:bg-white/10 cursor-pointer"
              aria-label="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={!product.isAvailable}
            onClick={handleAdd}
            className="flex-1 min-w-0 min-h-[50px] px-3 sm:px-4 py-3 rounded-xl bg-gradient-to-r from-[#F04438] to-[#D92D20] hover:bg-[#d32f2f] disabled:bg-white/10 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all shadow-[0_7px_22px_rgba(229,57,53,0.22)] active:scale-[0.98] cursor-pointer"
          >
            <span className="text-center leading-tight">{dict.addToSelection}</span>
            <span className="font-mono-num shrink-0">· {formatDZD(grandTotal, lang)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
