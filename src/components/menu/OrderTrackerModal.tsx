import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChefHat, Clock, PackageCheck, X, XCircle } from 'lucide-react';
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

  if (!orderId) return null;

  const currentIdx = statusDoc ? STEPS.indexOf(statusDoc.status) : 0;
  const isNegative = statusDoc?.status === 'rejected' || statusDoc?.status === 'cancelled';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-[#1C1C1C] border border-white/10 p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">{dict.trackOrderTitle}</h2>
            <p className="text-xs text-[#BDBDBD]">{dict.enterOrderIdPrompt}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#BDBDBD] hover:text-white cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!statusDoc ? (
          <div className="py-10 text-center text-sm text-[#BDBDBD]">Loading order status...</div>
        ) : (
          <>
            <div className="rounded-xl bg-[#101010] border border-white/10 p-4 flex items-center justify-between">
              <div>
                <div className="font-mono-num text-lg font-bold text-white">
                  #{statusDoc.orderNumber}
                </div>
                <div className="text-xs text-[#BDBDBD] mt-0.5">
                  {statusDoc.itemCount} items ·{' '}
                  {statusDoc.tableCode ? `Table ${statusDoc.tableCode}` : statusDoc.orderType}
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
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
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
                      <div className="flex-1 flex items-center justify-between">
                        <span
                          className={`text-sm ${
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
                          <span className="text-xs font-semibold text-[#D4AF37]">Current</span>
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
