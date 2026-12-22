import React, { useMemo } from 'react';
import { ADMIN_STRINGS } from '../../i18n/adminTranslations';
import { formatDZD } from '../../i18n/translations';
import type { ActivityLog, Language, Order } from '../../types/restaurant';

interface AdminOverviewProps {
  orders: Order[];
  logs: ActivityLog[];
  lang: Language;
  onNavigateOrders: () => void;
}

function getDateFromTimestamp(ts: unknown): Date | null {
  if (!ts) return null;
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date }).toDate();
  }
  return null;
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  orders,
  logs,
  lang,
  onNavigateOrders,
}) => {
  const t = ADMIN_STRINGS[lang].overview;

  const stats = useMemo(() => {
    const today = new Date();
    const isToday = (d: Date | null) =>
      Boolean(
        d &&
          d.getDate() === today.getDate() &&
          d.getMonth() === today.getMonth() &&
          d.getFullYear() === today.getFullYear(),
      );

    let todayOrders = 0;
    let todaySales = 0;
    let pendingOrders = 0;
    let completedOrders = 0;
    const productCounts: Record<string, { name: string; qty: number; revenue: number }> = {};

    for (const o of orders) {
      const created = getDateFromTimestamp(o.createdAt);
      if (isToday(created)) {
        todayOrders += 1;
        if (o.status !== 'rejected' && o.status !== 'cancelled') {
          todaySales += o.total;
        }
      }
      if (o.status === 'pending' || o.status === 'accepted' || o.status === 'preparing') {
        pendingOrders += 1;
      }
      if (o.status === 'completed') {
        completedOrders += 1;
      }
      if (o.status !== 'rejected' && o.status !== 'cancelled') {
        for (const item of o.items || []) {
          if (!productCounts[item.productId]) {
            productCounts[item.productId] = { name: item.productName, qty: 0, revenue: 0 };
          }
          productCounts[item.productId].qty += item.quantity;
          productCounts[item.productId].revenue += item.lineTotal;
        }
      }
    }

    const bestSellers = Object.values(productCounts)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 6);

    return {
      totalOrders: orders.length,
      todayOrders,
      todaySales,
      pendingOrders,
      completedOrders,
      bestSellers,
    };
  }, [orders]);

  const kpis = [
    { label: t.totalOrders, value: String(stats.totalOrders), accent: 'text-white' },
    { label: t.todayOrders, value: String(stats.todayOrders), accent: 'text-white' },
    { label: t.todaySales, value: formatDZD(stats.todaySales, lang), accent: 'text-[#D4AF37]' },
    { label: t.activePending, value: String(stats.pendingOrders), accent: 'text-[#E53935]' },
    { label: t.completed, value: String(stats.completedOrders), accent: 'text-emerald-400' },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl bg-[#1C1C1C] border border-white/10 p-4 sm:p-5 min-w-0"
          >
            <div className="text-xs font-medium text-[#BDBDBD] mb-1.5 truncate">{kpi.label}</div>
            <div className={`font-mono-num text-xl sm:text-2xl font-bold truncate ${kpi.accent}`}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Best-Selling Products */}
        <div className="rounded-2xl bg-[#1C1C1C] border border-white/10 overflow-hidden min-w-0">
          <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
            <h3 className="text-base font-bold text-white truncate">{t.bestSelling}</h3>
            <button
              type="button"
              onClick={onNavigateOrders}
              className="min-h-[44px] px-2 text-xs font-semibold text-[#D4AF37] hover:underline shrink-0 cursor-pointer"
            >
              {t.viewOrders}
            </button>
          </div>
          {stats.bestSellers.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#BDBDBD]">
              {t.noOrdersYet}
            </div>
          ) : (
            <>
              {/* Mobile Stacked Cards */}
              <div className="sm:hidden divide-y divide-white/8">
                {stats.bestSellers.map((row) => (
                  <div key={row.name} className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-medium text-sm text-white truncate">{row.name}</div>
                      <div className="text-xs text-[#BDBDBD] font-mono-num mt-0.5">
                        {t.qtyCol}: {row.qty}
                      </div>
                    </div>
                    <div className="font-mono-num text-sm font-semibold text-[#D4AF37] shrink-0">
                      {formatDZD(row.revenue, lang)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Tablet/Desktop Table */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-xs text-[#BDBDBD]">
                      <th className="text-start px-5 py-3 font-medium">{t.productCol}</th>
                      <th className="text-end px-4 py-3 font-medium">{t.qtyCol}</th>
                      <th className="text-end px-5 py-3 font-medium">{t.revenueCol}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.bestSellers.map((row) => (
                      <tr key={row.name} className="border-b border-white/5 hover:bg-white/[0.02]">
                        <td className="px-5 py-3 font-medium text-white">{row.name}</td>
                        <td className="px-4 py-3 text-end font-mono-num text-[#BDBDBD]">{row.qty}</td>
                        <td className="px-5 py-3 text-end font-mono-num font-semibold text-[#D4AF37]">
                          {formatDZD(row.revenue, lang)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Recent Activity Log */}
        <div className="rounded-2xl bg-[#1C1C1C] border border-white/10 overflow-hidden min-w-0">
          <div className="px-4 sm:px-5 py-4 border-b border-white/10">
            <h3 className="text-base font-bold text-white">{t.recentActivity}</h3>
          </div>
          {logs.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#BDBDBD]">
              {t.noActivityYet}
            </div>
          ) : (
            <div className="divide-y divide-white/8 max-h-80 overflow-y-auto">
              {logs.slice(0, 12).map((log) => {
                const dt = getDateFromTimestamp(log.createdAt);
                return (
                  <div key={log.id} className="px-4 sm:px-5 py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-white truncate">{log.summary}</div>
                      <div className="text-xs text-[#BDBDBD] mt-0.5 truncate">
                        {log.action} · {log.actorEmail}
                      </div>
                    </div>
                    {dt && (
                      <span className="font-mono-num text-xs text-[#BDBDBD] shrink-0">
                        {dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
