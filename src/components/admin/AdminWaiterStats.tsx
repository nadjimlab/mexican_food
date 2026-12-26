import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, Users, ClipboardList, Clock3, CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type WaiterRow = { id: string; display_name: string; is_active: boolean };
type OrderRow = { id: string; waiter_id: string | null; status: string; total: number; created_at: string };

type RangeKey = 'all' | 'today' | '7days';

export const AdminWaiterStats: React.FC<{ lang: 'ar' | 'fr' | 'en' }> = ({ lang }) => {
  const [waiters, setWaiters] = useState<WaiterRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [range, setRange] = useState<RangeKey>('today');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const ar = lang === 'ar';
  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [{ data: waiterRows, error: waiterError }, { data: orderRows, error: orderError }] = await Promise.all([
        supabase.from('waiters').select('id,display_name,is_active').order('created_at', { ascending: true }),
        supabase.from('orders').select('id,waiter_id,status,total,created_at').order('created_at', { ascending: false }).limit(5000),
      ]);
      if (waiterError) throw waiterError;
      if (orderError) throw orderError;
      setWaiters((waiterRows || []) as WaiterRow[]);
      setOrders((orderRows || []) as OrderRow[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : (ar ? 'تعذر تحميل إحصائيات النادلين.' : 'Unable to load waiter statistics.'));
    } finally {
      setLoading(false);
    }
  }, [ar]);

  useEffect(() => {
    void refresh();
    const channel = supabase.channel('admin-waiter-order-stats')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => void refresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'waiters' }, () => void refresh())
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [refresh]);

  const visibleOrders = useMemo(() => {
    if (range === 'all') return orders;
    const now = new Date();
    const start = new Date(now);
    if (range === 'today') start.setHours(0, 0, 0, 0);
    else start.setDate(start.getDate() - 6), start.setHours(0, 0, 0, 0);
    return orders.filter(order => new Date(order.created_at) >= start);
  }, [orders, range]);

  const assignedTotal = visibleOrders.filter(order => order.waiter_id).length;
  const unassigned = visibleOrders.filter(order => !order.waiter_id && ['new', 'waiter_notified'].includes(order.status)).length;

  const labels = ar
    ? { title: 'إحصائيات الطلبيات حسب النادل', subtitle: 'عدد الطلبات التي استلمها كل نادل من الزبائن، مع تحديث مباشر.', all: 'كل الفترات', today: 'اليوم', seven: 'آخر 7 أيام', assigned: 'طلبات مستلمة', active: 'حساب نشط', pending: 'بانتظار نادل', empty: 'لا توجد حسابات نادلين مسجلة.', total: 'إجمالي الطلبات المسندة', refresh: 'تحديث' }
    : lang === 'fr'
      ? { title: 'Commandes par serveur', subtitle: 'Commandes prises par chaque serveur, mises à jour en direct.', all: 'Toutes', today: "Aujourd'hui", seven: '7 derniers jours', assigned: 'Commandes prises', active: 'Compte actif', pending: 'En attente', empty: 'Aucun serveur enregistré.', total: 'Total attribué', refresh: 'Actualiser' }
      : { title: 'Orders by waiter', subtitle: 'Orders accepted by each waiter, updated live.', all: 'All time', today: 'Today', seven: 'Last 7 days', assigned: 'Orders taken', active: 'Active account', pending: 'Waiting for waiter', empty: 'No waiters registered.', total: 'Total assigned', refresh: 'Refresh' };

  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#1C1C1C]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-4 sm:px-5">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#D4AF37]/10 text-[#D4AF37]"><Users className="h-5 w-5" /></div>
          <div><h3 className="text-base font-bold text-white">{labels.title}</h3><p className="mt-1 text-xs text-white/50">{labels.subtitle}</p></div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select value={range} onChange={e => setRange(e.target.value as RangeKey)} className="min-h-10 rounded-xl border border-white/10 bg-[#101010] px-3 text-xs text-white">
            <option value="today">{labels.today}</option><option value="7days">{labels.seven}</option><option value="all">{labels.all}</option>
          </select>
          <button type="button" onClick={() => void refresh()} disabled={loading} aria-label={labels.refresh} className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-white"><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /></button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3">
        <div className="rounded-xl bg-[#101010] p-3"><p className="text-xs text-white/50">{labels.total}</p><p className="mt-1 font-mono-num text-2xl font-black text-[#D4AF37]">{assignedTotal}</p></div>
        <div className="rounded-xl bg-[#101010] p-3"><p className="text-xs text-white/50">{labels.pending}</p><p className="mt-1 font-mono-num text-2xl font-black text-[#E84A27]">{unassigned}</p></div>
        <div className="col-span-2 rounded-xl bg-[#101010] p-3 sm:col-span-1"><p className="text-xs text-white/50">{ar ? 'عدد النادلين' : lang === 'fr' ? 'Serveurs' : 'Waiters'}</p><p className="mt-1 font-mono-num text-2xl font-black text-white">{waiters.length}</p></div>
      </div>
      {error && <p role="alert" className="mx-4 mb-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">{error}</p>}
      {!loading && waiters.length === 0 ? <p className="px-5 pb-5 text-sm text-white/45">{labels.empty}</p> : (
        <div className="divide-y divide-white/8">
          {waiters.map(waiter => {
            const mine = visibleOrders.filter(order => order.waiter_id === waiter.id);
            const completed = mine.filter(order => ['served', 'completed'].includes(order.status)).length;
            const taken = mine.filter(order => ['taken', 'preparing', 'served', 'completed'].includes(order.status)).length;
            const amount = mine.reduce((sum, order) => sum + Number(order.total || 0), 0);
            return <div key={waiter.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
              <div className="min-w-0"><p className="truncate text-sm font-bold text-white">{waiter.display_name}</p><p className={`mt-1 text-[11px] ${waiter.is_active ? 'text-emerald-300' : 'text-white/40'}`}>{waiter.is_active ? labels.active : (ar ? 'حساب موقوف' : lang === 'fr' ? 'Compte désactivé' : 'Inactive account')}</p></div>
              <div className="flex items-center gap-4 text-end">
                <div><p className="font-mono-num text-xl font-black text-[#D4AF37]">{mine.length}</p><p className="text-[10px] text-white/45">{labels.assigned}</p></div>
                <div><p className="font-mono-num text-base font-bold text-emerald-300">{taken}</p><p className="text-[10px] text-white/45">{ar ? 'استلمها' : lang === 'fr' ? 'Prises' : 'Taken'}</p></div>
                <div className="hidden sm:block"><p className="font-mono-num text-sm font-bold text-white">{amount.toLocaleString('fr-DZ')} دج</p><p className="text-[10px] text-white/45">{ar ? 'قيمة الطلبات' : lang === 'fr' ? 'Montant' : 'Order value'}</p></div>
              </div>
            </div>;
          })}
        </div>
      )}
      <div className="flex items-center gap-2 border-t border-white/10 px-4 py-3 text-[11px] text-white/35 sm:px-5"><ClipboardList className="h-4 w-4" /><span>{ar ? 'يُحتسب الطلب على النادل الذي استلمه فعلياً، ولا تُنسب الطلبات الجديدة غير المستلمة لأي نادل.' : lang === 'fr' ? 'Une commande est attribuée au serveur qui l’a réellement prise.' : 'Orders are attributed only to the waiter who actually accepted them.'}</span></div>
    </section>
  );
};
