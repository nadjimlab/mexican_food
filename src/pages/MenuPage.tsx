import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, ShoppingBag, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDZD, tText, UI_STRINGS } from '../i18n/translations';
import { OfflineIndicator } from '../components/common/PWAHelpers';
import { MenuHeader } from '../components/menu/MenuHeader';
import { HeroSection } from '../components/menu/HeroSection';
import { FeaturedAndOffers } from '../components/menu/FeaturedAndOffers';
import { ProductCard } from '../components/menu/ProductCard';
import { ProductDetailModal } from '../components/menu/ProductDetailModal';
import { CartDrawer } from '../components/menu/CartDrawer';
import { OrderTrackerModal } from '../components/menu/OrderTrackerModal';
import type { Product } from '../types/restaurant';

export const MenuPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const {
    lang,
    settings,
    categories,
    products,
    loadingData,
    setActiveTableCode,
    setActiveOrderType,
    cartCount,
    cartSubtotal,
    lastOrderId,
  } = useApp();

  const dict = UI_STRINGS[lang];

  const [selectedCatId, setSelectedCatId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [trackerOrderId, setTrackerOrderId] = useState<string | null>(null);

  // Parse QR query parameters (/menu?table=T01 or /menu?mode=takeaway)
  useEffect(() => {
    const tableParam = searchParams.get('table');
    const modeParam = searchParams.get('mode');
    if (tableParam) {
      setActiveTableCode(tableParam.toUpperCase());
      setActiveOrderType('dine_in');
    } else if (modeParam === 'takeaway') {
      setActiveTableCode('');
      setActiveOrderType('takeaway');
    }
  }, [searchParams, setActiveTableCode, setActiveOrderType]);

  const activeCategories = useMemo(
    () => categories.filter((c) => c.isActive).sort((a, b) => a.displayOrder - b.displayOrder),
    [categories],
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((p) => {
        const catActive = activeCategories.some((c) => c.id === p.categoryId);
        if (!catActive) return false;
        if (selectedCatId !== 'all' && p.categoryId !== selectedCatId) return false;
        if (!q) return true;
        return (
          p.name.ar.toLowerCase().includes(q) ||
          p.name.fr.toLowerCase().includes(q) ||
          p.name.en.toLowerCase().includes(q) ||
          p.description.fr.toLowerCase().includes(q) ||
          p.description.en.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [products, activeCategories, selectedCatId, searchQuery]);

  const getCategoryName = (catId: string) => {
    const c = categories.find((x) => x.id === catId);
    return c ? tText(c.name, lang) : '';
  };

  return (
    <div className="min-h-screen bg-[#101010] text-white flex flex-col">
      <OfflineIndicator />
      <MenuHeader
        onOpenCart={() => setCartOpen(true)}
        onOpenTracker={() => lastOrderId && setTrackerOrderId(lastOrderId)}
      />

      <main className="flex-1 pb-24 sm:pb-16">
        <HeroSection
          onOpenTracker={() => lastOrderId && setTrackerOrderId(lastOrderId)}
        />

        <FeaturedAndOffers onSelectProduct={setSelectedProduct} />

        {/* Catalog Section */}
        <section id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              {dict.menuCatalog}
            </h2>

            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-[#BDBDBD] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={dict.searchPlaceholder}
                className="w-full min-h-[44px] ps-10 pe-9 rounded-xl bg-[#1C1C1C] border border-white/10 text-sm text-white placeholder:text-[#BDBDBD]/60 focus:outline-none focus:border-[#D4AF37]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1.5 text-[#BDBDBD] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 -mx-4 px-4 sm:mx-0 sm:px-0">
            <button
              type="button"
              onClick={() => setSelectedCatId('all')}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedCatId === 'all'
                  ? 'bg-[#E53935] text-white'
                  : 'bg-[#1C1C1C] text-[#BDBDBD] border border-white/10 hover:text-white'
              }`}
            >
              {dict.allCategories}
            </button>
            {activeCategories.map((cat) => {
              const active = selectedCatId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCatId(cat.id)}
                  className={`inline-flex items-center gap-2 min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E53935] text-white'
                      : 'bg-[#1C1C1C] text-[#BDBDBD] border border-white/10 hover:text-white'
                  }`}
                >
                  {cat.imageUrl && (
                    <img
                      src={cat.imageUrl}
                      alt=""
                      className="w-6 h-6 rounded-md object-cover shrink-0"
                    />
                  )}
                  <span>{tText(cat.name, lang)}</span>
                </button>
              );
            })}
          </div>

          {/* Product Grid */}
          {loadingData ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-[#1C1C1C] border border-white/10 overflow-hidden animate-pulse"
                >
                  <div className="aspect-[4/3] bg-white/5" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-24 bg-white/10 rounded" />
                    <div className="h-5 w-44 bg-white/10 rounded" />
                    <div className="h-3 w-full bg-white/5 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-2xl bg-[#1C1C1C] border border-white/10 p-10 text-center space-y-3">
              <p className="text-sm text-[#BDBDBD]">{dict.noProductsMatch}</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCatId('all');
                  setSearchQuery('');
                }}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#E53935] text-white text-xs font-semibold cursor-pointer"
              >
                {dict.resetFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  categoryName={getCategoryName(product.categoryId)}
                  onSelect={setSelectedProduct}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Mobile Sticky Bottom Cart Pill (stays <= 15% combined viewport height) */}
      {cartCount > 0 && !cartOpen && !selectedProduct && (
        <div className="sm:hidden fixed bottom-3 inset-x-4 z-40 no-print">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="w-full h-12 px-4 rounded-xl bg-[#E53935] text-white text-sm font-semibold shadow-xl flex items-center justify-between cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              <span>
                {dict.yourOrder} ({cartCount})
              </span>
            </span>
            <span className="font-mono-num font-bold">{formatDZD(cartSubtotal, lang)}</span>
          </button>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#101010] py-8 px-4 sm:px-6 no-print">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#BDBDBD]">
          <div>
            <div className="font-display text-lg font-bold text-white">{settings.restaurantName}</div>
            <p className="mt-1">
              {settings.address}, {settings.city}, {settings.country} · {tText(settings.openingHours, lang)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {settings.instagramUrl && (
              <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                Instagram
              </a>
            )}
            {settings.facebookUrl && (
              <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                Facebook
              </a>
            )}
            {settings.tiktokUrl && (
              <a href={settings.tiktokUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                TikTok
              </a>
            )}
            <Link to="/admin" className="hover:text-[#D4AF37]">
              {dict.navAdmin}
            </Link>
            <span>© {new Date().getFullYear()} {settings.restaurantName}. {dict.footerRights}</span>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAdded={() => setCartOpen(true)}
      />
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onOrderCreated={(newOrderId) => setTrackerOrderId(newOrderId)}
      />
      <OrderTrackerModal
        orderId={trackerOrderId}
        onClose={() => setTrackerOrderId(null)}
      />
    </div>
  );
};
