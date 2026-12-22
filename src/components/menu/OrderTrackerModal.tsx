import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChefHat, Clock, PackageCheck, QrCode, X, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDZD, UI_STRINGS } from '../../i18n/translations';
import { subscribeOrderStatus } from '../../services/firestoreService';
import type { OrderStatusDoc, OrderStatusValue } from '../../types/restaurant';

interface OrderTrackerModalProps {
  orderId: string | null;
  onClose: () => void;
}

const STEPS: OrderStatusValue[] = ['pending', 'accepted', 'preparing', 'ready', 'completed'];

export const OrderTrackerModal: React.FC<OrderTrackerModalProps> = ({ orderId, onClose }) => {
  const { lang } = useApp();
  const dict = UI_STRINGS[lang];
  const [statusDoc, setStatusDoc] = useState<OrderStatusDoc | null>(null);

  useEffect(() => {
    if (!orderId) return;
    const unsub = subscribeOrderStatus(orderId, setStatusDoc, () => {});
    return unsub;
  }, [orderId]);

  useEffect(() => {
    if (!orderId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [orderId, onClose]);

  if (!orderId) return null;

  const currentIdx = statusDoc ? STEPS.indexOf(statusDoc.status) : 0;
  const isNegative = statusDoc?.status === 'rejected' || statusDoc?.status === 'cancelled';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tracker-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl bg-[#1C1C1C] border border-white/10 p-5 sm:p-6 space-y-5 pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="tracker-modal-title" className="font-display text-2xl font-bold text-white">
              {dict.trackOrderTitle}
            </h2>
            <p className="text-xs text-[#BDBDBD]">{dict.enterOrderIdPrompt}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#BDBDBD] hover:text-white shrink-0 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!statusDoc ? (
          <div className="py-10 text-center text-sm text-[#BDBDBD]">Loading order status...</div>
        ) : (
          <>
            <div className="rounded-xl bg-[#101010] border border-white/10 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-mono-num text-lg font-bold text-white">
                    #{statusDoc.orderNumber}
                  </div>
                  <div className="text-xs text-[#BDBDBD] mt-0.5">
                    {statusDoc.itemCount} items ·{' '}
                    {statusDoc.tableCode
                      ? `${dict.tableNumber}: ${statusDoc.tableCode}`
                      : statusDoc.orderType === 'takeaway'
                        ? dict.takeaway
                        : dict.delivery}
                  </div>
                </div>
                <div className="text-end">
                  <div className="font-mono-num text-base font-bold text-[#D4AF37]">
                    {formatDZD(statusDoc.total, lang)}
                  </div>
                  <div className="text-xs text-[#BDBDBD] inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> ~{statusDoc.prepTimeMinutes} {dict.minutes}
                  </div>
                </div>
              </div>
              <div className="pt-2 border-t border-white/10 flex items-center gap-2 text-xs font-semibold text-[#D4AF37]">
                {statusDoc.orderType === 'dine_in' ? (
                  <>
                    <QrCode className="w-4 h-4 shrink-0" />
                    <span>
                      {dict.dineInQrConfirmed}: {statusDoc.tableCode}
                    </span>
                  </>
                ) : (
                  <span>
                    {dict.externalOrderLabel} ·{' '}
                    {statusDoc.orderType === 'takeaway' ? dict.takeaway : dict.delivery}
                  </span>
                )}
              </div>
            </div>

            {isNegative ? (
              <div className="rounded-xl bg-[#E53935]/15 border border-[#E53935]/40 p-4 flex items-center gap-3 text-[#E53935]">
                <XCircle className="w-6 h-6 shrink-0" />
                <span className="font-semibold text-sm">
                  {dict.orderStatusLabels[statusDoc.status]}
                </span>
              </div>
            ) : (
              <div className="space-y-3">
                {STEPS.map((step, idx) => {
                  const done = idx <= currentIdx;
                  const active = idx === currentIdx;
                  return (
                    <div key={step} className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                          done
                            ? 'bg-[#E53935] border-[#E53935] text-white'
                            : 'bg-[#101010] border-white/15 text-[#BDBDBD]'
                        }`}
                      >
                        {step === 'preparing' ? (
                          <ChefHat className="w-4 h-4" />
                        ) : step === 'ready' ? (
                          <PackageCheck className="w-4 h-4" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                      </div>
                      <div className="flex-1 flex items-center justify-between gap-2 min-w-0">
                        <span
                          className={`text-sm truncate ${
                            active
                              ? 'font-bold text-white'
                              : done
                                ? 'font-medium text-white/90'
                                : 'text-[#BDBDBD]'
                          }`}
                        >
                          {dict.orderStatusLabels[step]}
                        </span>
                        {active && (
                          <span className="text-xs font-semibold text-[#D4AF37] shrink-0">Current</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
