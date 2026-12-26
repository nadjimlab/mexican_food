import React, { useMemo } from 'react';
import { AdminWaiterStats } from './AdminWaiterStats';
import { ADMIN_STRINGS } from '../../i18n/adminTranslations';
import { tText } from '../../i18n/translations';
import type { ActivityLog, Category, DiningTable, Language, Product, Promotion } from '../../types/restaurant';

interface AdminOverviewProps {
  categories: Category[];
  products: Product[];
  promotions: Promotion[];
  tables: DiningTable[];
  logs: ActivityLog[];
  lang: Language;
  onNavigateProducts: () => void;
  onNavigateQr: () => void;
}

function getDateFromTimestamp(ts: unknown): Date | null {
  if (!ts) return null;
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date }).toDate();
  }
  return null;
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  categories,
  products,
  promotions,
  tables,
  logs,
  lang,
  onNavigateProducts,
  onNavigateQr,
}) => {
  const t = ADMIN_STRINGS[lang].overview;

  const stats = useMemo(() => {
    const activeCats = categories.filter((c) => c.isActive).length;
    const availProds = products.filter((p) => p.isAvailable).length;
    const featuredCount = products.filter((p) => p.isFeatured).length;
    const activePromos = promotions.filter((p) => p.isActive).length;
    const activeTbls = tables.filter((tbl) => tbl.qrType === 'table' && tbl.isActive).length;
    const totalTbls = tables.filter((tbl) => tbl.qrType === 'table').length;

    const byCategory = [...categories]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((cat) => {
        const items = products.filter((p) => p.categoryId === cat.id);
        return {
          id: cat.id,
          name: tText(cat.name, lang),
          total: items.length,
          available: items.filter((p) => p.isAvailable).length,
          isActive: cat.isActive,
        };
      });

    return {
      activeCats,
      totalCats: categories.length,
      availProds,
      totalProds: products.length,
      featuredCount,
      activePromos,
      activeTbls,
      totalTbls,
      byCategory,
    };
  }, [categories, products, promotions, tables, lang]);

  const kpis = [
    {
      label: t.activeCategories,
      value: `${stats.activeCats} / ${stats.totalCats}`,
      accent: 'text-white',
    },
    {
      label: t.availableProducts,
      value: `${stats.availProds} / ${stats.totalProds}`,
      accent: 'text-emerald-400',
    },
    {
      label: t.featuredItems,
      value: String(stats.featuredCount),
      accent: 'text-[#D4AF37]',
    },
    {
      label: t.activePromotions,
      value: String(stats.activePromos),
      accent: 'text-[#E53935]',
    },
    {
      label: t.activeTables,
      value: `${stats.activeTbls} / ${stats.totalTbls}`,
      accent: 'text-[#D4AF37]',
    },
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
        {/* Category Catalog Summary */}
        <div className="rounded-2xl bg-[#1C1C1C] border border-white/10 overflow-hidden min-w-0">
          <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-white truncate">{t.categorySummary}</h3>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onNavigateProducts}
                className="min-h-[44px] px-2 text-xs font-semibold text-[#D4AF37] hover:underline shrink-0 cursor-pointer"
              >
                {t.manageProducts}
              </button>
              <button
                type="button"
                onClick={onNavigateQr}
                className="min-h-[44px] px-2 text-xs font-semibold text-[#BDBDBD] hover:text-white hover:underline shrink-0 cursor-pointer"
              >
                {t.manageQr}
              </button>
            </div>
          </div>
          <div className="divide-y divide-white/8 max-h-80 overflow-y-auto">
            {stats.byCategory.map((row) => (
              <div key={row.id} className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      row.isActive ? 'bg-emerald-400' : 'bg-white/20'
                    }`}
                  />
                  <span className="text-sm font-medium text-white truncate">{row.name}</span>
                </div>
                <span className="font-mono-num text-xs text-[#BDBDBD] shrink-0">
                  {row.available} / {row.total} {t.itemsUnit}
                </span>
              </div>
            ))}
          </div>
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

      <AdminWaiterStats lang={lang} />

      {/* Dining tables are surfaced directly on the dashboard for quick access. */}
      <section className="rounded-2xl bg-[#1C1C1C] border border-white/10 overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">{lang === 'ar' ? 'طاولات المطعم' : lang === 'fr' ? 'Tables du restaurant' : 'Restaurant tables'}</h3>
            <p className="mt-1 text-xs text-[#BDBDBD]">{tables.filter((table) => table.qrType === 'table').length} {lang === 'ar' ? 'طاولة مسجلة' : lang === 'fr' ? 'tables enregistrées' : 'registered tables'}</p>
          </div>
          <button type="button" onClick={onNavigateQr} className="min-h-[42px] rounded-xl bg-[#E84A27] px-4 text-xs font-bold text-white">
            {lang === 'ar' ? 'إدارة الطاولات و QR' : lang === 'fr' ? 'Gérer les tables et QR' : 'Manage tables & QR'}
          </button>
        </div>
        {tables.filter((table) => table.qrType === 'table').length === 0 ? (
          <p className="p-5 text-sm text-[#BDBDBD]">{lang === 'ar' ? 'لا توجد طاولات مسجلة حالياً.' : lang === 'fr' ? 'Aucune table enregistrée.' : 'No tables registered yet.'}</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 p-3 sm:p-4">
            {tables.filter((table) => table.qrType === 'table').sort((x, y) => x.code.localeCompare(y.code)).map((table) => (
              <button key={table.id} type="button" onClick={onNavigateQr} className="min-w-0 rounded-xl border border-white/10 bg-[#101010] p-3 text-start hover:border-[#D4AF37]/50">
                <span className="block font-mono-num text-lg font-bold text-white">{table.code}</span>
                <span className="mt-1 block truncate text-xs text-[#BDBDBD]">{tText(table.label, lang)}</span>
                <span className={`mt-2 inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${table.isActive ? 'bg-emerald-500/10 text-emerald-300' : 'bg-white/10 text-white/50'}`}>
                  {table.isActive ? (lang === 'ar' ? 'نشطة' : lang === 'fr' ? 'Active' : 'Active') : (lang === 'ar' ? 'متوقفة' : lang === 'fr' ? 'Inactive' : 'Inactive')}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
