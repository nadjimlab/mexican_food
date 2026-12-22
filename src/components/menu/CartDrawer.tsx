import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, Minus, Plus, QrCode, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDZD, tText, UI_STRINGS } from '../../i18n/translations';
import {
  buildWhatsAppOrderText,
  buildWhatsAppUrl,
  submitOrderToFirestore,
} from '../../services/firestoreService';
import type { OrderItem, OrderType } from '../../types/restaurant';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  onOrderCreated: (orderId: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ open, onClose, onOrderCreated }) => {
  const {
    lang,
    settings,
    cart,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartSubtotal,
    activeTableCode,
    activeOrderType,
    setActiveOrderType,
    isDatabaseSeeded,
    setLastOrderId,
  } = useApp();

  const dict = UI_STRINGS[lang];

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [tableCode, setTableCode] = useState(activeTableCode || 'T01');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [waConfirmData, setWaConfirmData] = useState<{
    orderNumber: string;
    orderType: OrderType;
    tableCode: string;
    isQrTable: boolean;
    waUrl: string | null;
    waMessage: string;
  } | null>(null);

  useEffect(() => {
    if (activeTableCode) {
      setTableCode(activeTableCode);
    }
  }, [activeTableCode]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const deliveryFee =
    activeOrderType === 'delivery' && settings.deliveryEnabled
      ? settings.freeDeliveryThreshold > 0 && cartSubtotal >= settings.freeDeliveryThreshold
        ? 0
        : settings.deliveryFee
      : 0;
  const total = cartSubtotal + deliveryFee;

  const buildOrderItemsPreview = (): OrderItem[] =>
    cart.map((item) => {
      const base =
        item.product.discountPrice !== null && item.product.discountPrice > 0
          ? item.product.discountPrice
          : item.product.price;
      const vDelta = item.variant ? item.variant.priceDelta : 0;
      const exSum = item.selectedExtras.reduce((s, e) => s + e.price, 0);
      const unitPrice = base + vDelta + exSum;
      return {
        productId: item.product.id,
        productName: tText(item.product.name, lang),
        quantity: item.quantity,
        variantId: item.variant?.id,
        variantName: item.variant ? tText(item.variant.name, lang) : undefined,
        extras: item.selectedExtras.map((e) => ({
          id: e.id,
          name: tText(e.name, lang),
          price: e.price,
        })),
        notes: item.instructions,
        unitPrice,
        lineTotal: unitPrice * item.quantity,
      };
    });

  const validateForm = (): string | null => {
    if (cart.length === 0) return dict.emptyCartTitle;
    if (activeOrderType !== 'dine_in') {
      if (customerName.trim().length < 2) return `${dict.fullName} (min 2 chars)`;
      if (customerPhone.trim().length < 6) return `${dict.phoneNumber} (min 6 digits)`;
    }
    if (activeOrderType === 'dine_in' && tableCode.trim().length < 1) return dict.tableNumber;
    if (activeOrderType === 'delivery' && deliveryAddress.trim().length < 4) return dict.deliveryAddress;
    return null;
  };

  const handleCheckout = async (channel: 'web' | 'whatsapp') => {
    const validationErr = validateForm();
    if (validationErr) {
      setErrorMsg(validationErr);
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);

    try {
      let orderNumber = `MF39-${String(Date.now()).slice(-4)}`;
      let finalItems = buildOrderItemsPreview();
      let finalSubtotal = cartSubtotal;
      let finalDeliveryFee = deliveryFee;
      let finalTotal = total;
      let createdOrderId: string | null = null;

      const effectiveName = activeOrderType === 'dine_in' ? '' : customerName.trim();
      const effectivePhone = activeOrderType === 'dine_in' ? '' : customerPhone.trim();

      if (isDatabaseSeeded) {
        const res = await submitOrderToFirestore(
          {
            cart,
            orderType: activeOrderType,
            tableCode,
            customerName: effectiveName,
            customerPhone: effectivePhone,
            deliveryAddress,
            notes: orderNotes,
            language: lang,
            channel,
          },
          settings,
        );
        orderNumber = res.orderNumber;
        finalItems = res.items;
        finalSubtotal = res.subtotal;
        finalDeliveryFee = res.deliveryFee;
        finalTotal = res.total;
        createdOrderId = res.orderId;
        setLastOrderId(res.orderId);
      } else if (channel === 'web') {
        throw new Error(
          'Live menu catalog is currently in Demo Preview mode. An administrator must sign in to /admin and click "Seed Demo Catalog" before saving live orders to the database.',
        );
      }

      const waMessage = buildWhatsAppOrderText({
        restaurantName: settings.restaurantName,
        orderNumber,
        orderType: activeOrderType,
        tableCode,
        customerName: effectiveName,
        customerPhone: effectivePhone,
        deliveryAddress: deliveryAddress.trim(),
        notes: orderNotes.trim(),
        items: finalItems,
        subtotal: finalSubtotal,
        deliveryFee: finalDeliveryFee,
        total: finalTotal,
        lang,
      });

      const waUrl = buildWhatsAppUrl(settings.whatsappNumber, waMessage);

      if (channel === 'whatsapp') {
        setWaConfirmData({
          orderNumber,
          orderType: activeOrderType,
          tableCode: tableCode.trim().toUpperCase(),
          isQrTable: Boolean(activeTableCode),
          waUrl,
          waMessage,
        });
        clearCart();
      } else if (createdOrderId) {
        clearCart();
        onClose();
        onOrderCreated(createdOrderId);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit order');
    } finally {
      setSubmitting(false);
    }
  };

  const orderMethods: { key: OrderType; label: string; enabled: boolean }[] = [
    { key: 'dine_in', label: dict.dineIn, enabled: settings.dineInEnabled },
    { key: 'takeaway', label: dict.takeaway, enabled: settings.takeawayEnabled },
    { key: 'delivery', label: dict.delivery, enabled: settings.deliveryEnabled },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-dvh bg-[#141414] border-s border-white/10 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-4 sm:px-5 py-3.5 pt-safe border-b border-white/10 flex items-center justify-between bg-[#101010] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShoppingBag className="w-5 h-5 text-[#E53935] shrink-0" />
            <h2 id="cart-drawer-title" className="font-display text-2xl font-bold text-white truncate">
              {dict.yourOrder}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#BDBDBD] hover:text-white hover:bg-white/5 shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-6">
          {waConfirmData ? (
            <div className="rounded-2xl bg-[#1C1C1C] border border-[#D4AF37]/40 p-5 space-y-4">
              <div className="flex items-center gap-2.5 text-[#D4AF37]">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <div>
                  <div className="font-bold text-white">#{waConfirmData.orderNumber}</div>
                  <div className="text-xs text-[#BDBDBD]">{dict.orderConfirmed}</div>
                </div>
              </div>
              <div className="rounded-xl bg-[#101010] border border-[#D4AF37]/30 px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#D4AF37]">
                <QrCode className="w-4 h-4 shrink-0" />
                <span>
                  {waConfirmData.orderType === 'dine_in'
                    ? `${waConfirmData.isQrTable ? dict.dineInQrConfirmed : dict.dineInManualConfirmed}: ${waConfirmData.tableCode}`
                    : `${dict.externalOrderLabel} · ${waConfirmData.orderType === 'takeaway' ? dict.takeaway : dict.delivery}`}
                </span>
              </div>
              <pre className="text-xs text-[#BDBDBD] whitespace-pre-wrap bg-[#101010] p-3 rounded-xl border border-white/10 font-sans overflow-x-auto">
                {waConfirmData.waMessage}
              </pre>
              {waConfirmData.waUrl ? (
                <a
                  href={waConfirmData.waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-5 h-5 shrink-0" />
                  <span>{dict.orderViaWhatsApp}</span>
                </a>
              ) : (
                <p className="text-xs text-[#D4AF37] bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded-xl p-3">
                  {dict.whatsappNotConfigured}
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  setWaConfirmData(null);
                  onClose();
                }}
                className="w-full min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium cursor-pointer"
              >
                {dict.browseDishes}
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-[#1C1C1C] border border-white/10 flex items-center justify-center mx-auto text-[#BDBDBD]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">{dict.emptyCartTitle}</h3>
              <p className="text-sm text-[#BDBDBD] max-w-xs mx-auto">{dict.emptyCartDesc}</p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#E53935] text-white text-sm font-semibold cursor-pointer"
              >
                {dict.browseDishes}
              </button>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <div className="space-y-3">
                {cart.map((item) => {
                  const base =
                    item.product.discountPrice !== null && item.product.discountPrice > 0
                      ? item.product.discountPrice
                      : item.product.price;
                  const vDelta = item.variant ? item.variant.priceDelta : 0;
                  const exSum = item.selectedExtras.reduce((s, e) => s + e.price, 0);
                  const lineTotal = (base + vDelta + exSum) * item.quantity;

                  return (
                    <div
                      key={item.cartKey}
                      className="rounded-2xl bg-[#1C1C1C] border border-white/10 p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-white">
                            {tText(item.product.name, lang)}
                          </h4>
                          {item.variant && (
                            <p className="text-xs text-[#D4AF37]">
                              {tText(item.variant.name, lang)}
                            </p>
                          )}
                          {item.selectedExtras.length > 0 && (
                            <p className="text-xs text-[#BDBDBD] mt-0.5">
                              + {item.selectedExtras.map((e) => tText(e.name, lang)).join(', ')}
                            </p>
                          )}
                          {item.instructions && (
                            <p className="text-xs text-[#BDBDBD]/80 italic mt-0.5">
                              “{item.instructions}”
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartKey)}
                          className="min-w-[44px] min-h-[44px] -mt-1.5 -me-1.5 rounded-xl flex items-center justify-center text-[#BDBDBD] hover:text-[#E53935] shrink-0 cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/8">
                        <div className="inline-flex items-center rounded-xl bg-[#101010] border border-white/10">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.cartKey, -1)}
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-white hover:bg-white/10 rounded-s-xl cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-mono-num w-8 text-center text-xs font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.cartKey, 1)}
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-white hover:bg-white/10 rounded-e-xl cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="font-mono-num text-sm font-bold text-white whitespace-nowrap">
                          {formatDZD(lineTotal, lang)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Order Method */}
              <div>
                <h3 className="text-xs font-semibold text-[#BDBDBD] uppercase tracking-wider mb-2.5">
                  {dict.orderMethod}
                </h3>
                <div className="grid grid-cols-1 min-[360px]:grid-cols-3 gap-2">
                  {orderMethods
                    .filter((m) => m.enabled)
                    .map((m) => {
                      const active = activeOrderType === m.key;
                      return (
                        <button
                          key={m.key}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setActiveOrderType(m.key)}
                          className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#E53935] border-[#E53935] text-white'
                              : 'bg-[#1C1C1C] border-white/10 text-[#BDBDBD] hover:text-white'
                          }`}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* Customer / Table Details */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-[#BDBDBD] uppercase tracking-wider">
                  {dict.customerDetails}
                </h3>

                {activeOrderType === 'dine_in' ? (
                  <div className="space-y-2.5">
                    <div className="rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/35 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-[#D4AF37]">
                      <QrCode className="w-4 h-4 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <div className="font-semibold">
                          {activeTableCode
                            ? `${dict.dineInQrConfirmed}: ${tableCode.toUpperCase()}`
                            : `${dict.dineInManualConfirmed}: ${tableCode.toUpperCase()}`}
                        </div>
                        <div className="text-[#BDBDBD]">{dict.noContactNeededForTable}</div>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={tableCode}
                      onChange={(e) => setTableCode(e.target.value)}
                      placeholder={dict.tableNumber}
                      aria-label={dict.tableNumber}
                      maxLength={32}
                      className="w-full min-h-[44px] rounded-xl bg-[#1C1C1C] border border-white/10 px-3.5 text-sm text-white placeholder:text-[#BDBDBD]/50 focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                ) : (
                  <>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={`${dict.fullName} *`}
                      aria-label={dict.fullName}
                      maxLength={100}
                      className="w-full min-h-[44px] rounded-xl bg-[#1C1C1C] border border-white/10 px-3.5 text-sm text-white placeholder:text-[#BDBDBD]/50 focus:outline-none focus:border-[#D4AF37]"
                    />
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder={`${dict.phoneNumber} *`}
                      aria-label={dict.phoneNumber}
                      maxLength={32}
                      className="w-full min-h-[44px] rounded-xl bg-[#1C1C1C] border border-white/10 px-3.5 text-sm text-white placeholder:text-[#BDBDBD]/50 focus:outline-none focus:border-[#D4AF37]"
                    />
                    {activeOrderType === 'delivery' && (
                      <input
                        type="text"
                        required
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder={`${dict.deliveryAddress} *`}
                        aria-label={dict.deliveryAddress}
                        maxLength={250}
                        className="w-full min-h-[44px] rounded-xl bg-[#1C1C1C] border border-white/10 px-3.5 text-sm text-white placeholder:text-[#BDBDBD]/50 focus:outline-none focus:border-[#D4AF37]"
                      />
                    )}
                  </>
                )}

                <textarea
                  rows={2}
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder={`${dict.orderNotes} (${dict.optionalLabel})`}
                  aria-label={dict.orderNotes}
                  maxLength={400}
                  className="w-full rounded-xl bg-[#1C1C1C] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-[#BDBDBD]/50 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </>
          )}
        </div>

        {/* Totals & Checkout Actions */}
        {cart.length > 0 && !waConfirmData && (
          <div className="p-4 sm:p-5 pb-safe bg-[#101010] border-t border-white/10 space-y-3 shrink-0">
            {errorMsg && (
              <div className="text-xs text-[#E53935] bg-[#E53935]/10 border border-[#E53935]/30 rounded-xl p-3">
                {errorMsg}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 text-xs px-3 py-2 rounded-xl bg-[#1C1C1C] border border-white/10">
              <span className="inline-flex items-center gap-1.5 text-[#D4AF37] font-semibold">
                {activeOrderType === 'dine_in' ? (
                  <>
                    <QrCode className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {activeTableCode
                        ? `${dict.dineInQrConfirmed}: ${tableCode.toUpperCase()}`
                        : `${dict.dineInManualConfirmed}: ${tableCode.toUpperCase()}`}
                    </span>
                  </>
                ) : (
                  <span>
                    {dict.externalOrderLabel}:{' '}
                    {activeOrderType === 'takeaway' ? dict.takeaway : dict.delivery}
                  </span>
                )}
              </span>
            </div>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#BDBDBD]">
                <span>{dict.subtotal}</span>
                <span className="font-mono-num">{formatDZD(cartSubtotal, lang)}</span>
              </div>
              {activeOrderType === 'delivery' && (
                <div className="flex justify-between text-[#BDBDBD]">
                  <span>{dict.deliveryFee}</span>
                  <span className="font-mono-num text-[#D4AF37]">
                    {deliveryFee === 0 ? dict.freeDelivery : formatDZD(deliveryFee, lang)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-white pt-1.5 border-t border-white/10">
                <span>{dict.total}</span>
                <span className="font-mono-num text-[#D4AF37]">{formatDZD(total, lang)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 pt-1">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleCheckout('web')}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#E53935] hover:bg-[#d32f2f] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {submitting ? dict.placingOrder : `${dict.placeOrder} · ${formatDZD(total, lang)}`}
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => handleCheckout('whatsapp')}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1C1C1C] hover:bg-[#252525] border border-emerald-500/40 text-emerald-400 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>{dict.orderViaWhatsApp}</span>
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
