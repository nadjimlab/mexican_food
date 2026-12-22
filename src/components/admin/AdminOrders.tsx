import React, { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { Check, ChefHat, Clock, PackageCheck, ShieldCheck, X } from 'lucide-react';
import { ADMIN_STRINGS } from '../../i18n/adminTranslations';
import { formatDZD } from '../../i18n/translations';
import { updateOrderStatus } from '../../services/firestoreService';
import type { Language, Order, OrderStatusValue, Product } from '../../types/restaurant';

interface AdminOrdersProps {
  orders: Order[];
  products: Product[];
  lang: Language;
  user: User;
}

export const AdminOrders: React.FC<AdminOrdersProps> = ({ orders, products, lang, user }) => {
  const t = ADMIN_STRINGS[lang].orders;
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatusValue>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filters: { key: 'all' | OrderStatusValue; label: string }[] = [
    { key: 'all', label: t.all },
    { key: 'pending', label: t.statusLabels.pending },
    { key: 'accepted', label: t.statusLabels.accepted },
    { key: 'preparing', label: t.statusLabels.preparing },
    { key: 'ready', label: t.statusLabels.ready },
    { key: 'completed', label: t.statusLabels.completed },
    { key: 'cancelled', label: t.statusLabels.cancelled },
  ];

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return orders;
    if (statusFilter === 'cancelled') {
      return orders.filter((o) => o.status === 'cancelled' || o.status === 'rejected');
    }
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || filtered[0] || null;

  const handleStatusChange = async (order: Order, nextStatus: OrderStatusValue) => {
    setUpdatingId(order.id);
    try {
      await updateOrderStatus(order.id, order.orderNumber, nextStatus, user);
    } finally {
      setUpdatingId(null);
    }
  };

  const verifyCatalogAudit = (order: Order): boolean => {
    for (const item of order.items || []) {
      const catProd = products.find((p) => p.id === item.productId);
      if (!catProd) continue;
      const base =
        catProd.discountPrice !== null && catProd.discountPrice > 0
          ? catProd.discountPrice
          : catProd.price;
      if (item.unitPrice < base) return false;
    }
    return order.total === order.subtotal + order.deliveryFee;
  };

  return (
    <div className="space-y-6">
      {/* Status Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
        {filters.map((f) => {
          const active = statusFilter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              aria-pressed={active}
              onClick={() => setStatusFilter(f.key)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#E53935] text-white'
                  : 'bg-[#1C1C1C] text-[#BDBDBD] border border-white/10 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#1C1C1C] border border-white/10 p-10 sm:p-12 text-center text-sm text-[#BDBDBD]">
          {t.noOrdersQueue}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {/* Orders List */}
          <div className="lg:col-span-5 space-y-3">
            {filtered.map((order) => {
              const isSelected = selectedOrder?.id === order.id;
              return (
                <button
                  key={order.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedOrderId(order.id)}
                  className={`w-full min-h-[44px] text-start rounded-2xl p-4 border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#222222] border-[#D4AF37]'
                      : 'bg-[#1C1C1C] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono-num text-sm font-bold text-white">
                      #{order.orderNumber}
                    </span>
                    <span className="text-xs font-semibold text-[#D4AF37]">
                      {t.statusLabels[order.status]}
                    </span>
                  </div>
                  <div className="text-sm text-white mt-1 font-medium truncate">
                    {order.customerName ? (
                      <>
                        {order.customerName}
                        {order.customerPhone && (
                          <>
                            {' '}
                            · <span className="font-mono-num text-xs text-[#BDBDBD]">{order.customerPhone}</span>
                          </>
                        )}
                      </>
                    ) : (
                      <span>
                        {t.dineInTable} {order.tableCode}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-2 text-xs text-[#BDBDBD]">
                    <span className="truncate">
                      {order.orderType === 'dine_in'
                        ? `${t.dineInTable} ${order.tableCode}`
                        : order.orderType === 'takeaway'
                          ? t.takeaway
                          : t.delivery}
                    </span>
                    <span className="font-mono-num font-bold text-white shrink-0">
                      {formatDZD(order.total, lang)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Order Detail & Kitchen Actions */}
          {selectedOrder && (
            <div className="lg:col-span-7 rounded-2xl bg-[#1C1C1C] border border-white/10 p-4 sm:p-6 space-y-6 h-fit">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-white/10">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-display text-2xl font-bold text-white">
                      {t.orderHeading} #{selectedOrder.orderNumber}
                    </h3>
                    <span className="text-xs font-semibold text-[#D4AF37]">
                      {t.statusLabels[selectedOrder.status]}
                    </span>
                  </div>
                  <p className="text-xs text-[#BDBDBD] mt-1 break-words">
                    {[
                      selectedOrder.customerName,
                      selectedOrder.customerPhone,
                      selectedOrder.orderType === 'dine_in'
                        ? `${t.tableLabel} ${selectedOrder.tableCode}`
                        : '',
                      selectedOrder.orderType === 'delivery' ? selectedOrder.deliveryAddress : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs text-emerald-400 shrink-0">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>
                    {verifyCatalogAudit(selectedOrder) ? t.priceVerified : t.customPrice}
                  </span>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-3">
                {selectedOrder.items.map((item, idx) => (
                  <div
                    key={`${item.productId}_${idx}`}
                    className="flex items-start justify-between gap-4 text-sm py-2 border-b border-white/5"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-white">
                        <span className="font-mono-num text-[#D4AF37]">{item.quantity}x</span>{' '}
                        {item.productName}
                        {item.variantName && (
                          <span className="text-[#BDBDBD] font-normal"> ({item.variantName})</span>
                        )}
                      </div>
                      {item.extras && item.extras.length > 0 && (
                        <div className="text-xs text-[#BDBDBD] mt-0.5">
                          + {item.extras.map((e) => e.name).join(', ')}
                        </div>
                      )}
                      {item.notes && (
                        <div className="text-xs text-[#D4AF37] italic mt-0.5">
                          {t.noteLabel} {item.notes}
                        </div>
                      )}
                    </div>
                    <span className="font-mono-num font-semibold text-white shrink-0">
                      {formatDZD(item.lineTotal, lang)}
                    </span>
                  </div>
                ))}
              </div>

              {selectedOrder.notes && (
                <div className="rounded-xl bg-[#101010] border border-white/10 p-3 text-xs text-[#BDBDBD]">
                  <strong className="text-white">{t.orderNoteLabel}</strong> {selectedOrder.notes}
                </div>
              )}

              {/* Totals */}
              <div className="space-y-1 text-sm pt-2">
                <div className="flex justify-between text-[#BDBDBD]">
                  <span>{t.subtotal}</span>
                  <span className="font-mono-num">{formatDZD(selectedOrder.subtotal, lang)}</span>
                </div>
                {selectedOrder.deliveryFee > 0 && (
                  <div className="flex justify-between text-[#BDBDBD]">
                    <span>{t.deliveryFee}</span>
                    <span className="font-mono-num">{formatDZD(selectedOrder.deliveryFee, lang)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-white pt-1">
                  <span>{t.total}</span>
                  <span className="font-mono-num text-[#D4AF37]">
                    {formatDZD(selectedOrder.total, lang)}
                  </span>
                </div>
              </div>

              {/* Workflow Actions */}
              <div className="flex flex-wrap gap-2.5 pt-3 border-t border-white/10">
                <button
                  type="button"
                  disabled={updatingId === selectedOrder.id}
                  onClick={() => handleStatusChange(selectedOrder, 'accepted')}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                >
                  <Check className="w-4 h-4 shrink-0" /> {t.accept}
                </button>
                <button
                  type="button"
                  disabled={updatingId === selectedOrder.id}
                  onClick={() => handleStatusChange(selectedOrder, 'preparing')}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer"
                >
                  <ChefHat className="w-4 h-4 shrink-0" /> {t.preparing}
                </button>
                <button
                  type="button"
                  disabled={updatingId === selectedOrder.id}
                  onClick={() => handleStatusChange(selectedOrder, 'ready')}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer"
                >
                  <Clock className="w-4 h-4 shrink-0" /> {t.markReady}
                </button>
                <button
                  type="button"
                  disabled={updatingId === selectedOrder.id}
                  onClick={() => handleStatusChange(selectedOrder, 'completed')}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#c49f2d] text-black text-xs font-semibold cursor-pointer"
                >
                  <PackageCheck className="w-4 h-4 shrink-0" /> {t.complete}
                </button>
                <button
                  type="button"
                  disabled={updatingId === selectedOrder.id}
                  onClick={() => handleStatusChange(selectedOrder, 'rejected')}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#E53935]/15 border border-[#E53935]/40 text-[#E53935] text-xs font-semibold cursor-pointer"
                >
                  <X className="w-4 h-4 shrink-0" /> {t.reject}
                </button>
                <button
                  type="button"
                  disabled={updatingId === selectedOrder.id}
                  onClick={() => handleStatusChange(selectedOrder, 'cancelled')}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-[#BDBDBD] text-xs font-semibold cursor-pointer"
                >
                  {t.cancelOrder}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
