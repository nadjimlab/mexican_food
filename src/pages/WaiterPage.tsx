import React, { useCallback, useEffect, useState } from 'react';
import { Check, ChefHat, LogOut, RefreshCw, UserRound, Utensils } from 'lucide-react';
import { supabase } from '../lib/supabase';

type OrderRow = {
  id: string; order_number: number; table_id: string; waiter_id: string | null;
  status: 'new' | 'waiter_notified' | 'taken' | 'served' | 'cancelled';
  total: number; customer_note: string | null; created_at: string;
};
type ItemRow = { id: string; order_id: string; product_name: Record<string,string>; quantity: number; line_total: number; note: string | null };
type TableRow = { id: string; code: string; table_number: number };
type WaiterOrder = OrderRow & { items: ItemRow[]; tableCode: string };

export const WaiterPage: React.FC = () => {
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [user,setUser]=useState<any>(null);
  const [authReady,setAuthReady]=useState(false);
  const [loading,setLoading]=useState(false);
  const [orders,setOrders]=useState<WaiterOrder[]>([]);
  const [error,setError]=useState<string|null>(null);
  const [busyOrder,setBusyOrder]=useState<string|null>(null);

  useEffect(()=>{
    let mounted=true;
    const apply=(next:any)=>{if(!mounted)return;setUser(next);setAuthReady(true);};
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>apply(session?.user||null));
    void supabase.auth.getSession().then(({data})=>apply(data.session?.user||null));
    return ()=>{mounted=false;subscription.unsubscribe();};
  },[]);

  const refresh=useCallback(async()=>{
    if(!user || user.app_metadata?.role!=='waiter') return;
    setLoading(true);setError(null);
    try{
      const {data:orderRows,error:orderError}=await supabase.from('orders').select('*').in('status',['waiter_notified','taken']).order('created_at',{ascending:false}).limit(100);
      if(orderError) throw orderError;
      const ids=(orderRows||[]).map((o:any)=>o.id);
      const tableIds=[...new Set((orderRows||[]).map((o:any)=>o.table_id))];
      const [{data:itemRows,error:itemError},{data:tableRows,error:tableError}]=await Promise.all([
        ids.length?supabase.from('order_items').select('*').in('order_id',ids):Promise.resolve({data:[],error:null} as any),
        tableIds.length?supabase.from('restaurant_tables').select('id,code,table_number').in('id',tableIds):Promise.resolve({data:[],error:null} as any),
      ]);
      if(itemError)throw itemError;if(tableError)throw tableError;
      const tableMap=new Map((tableRows||[]).map((t:any)=>[t.id,t.code||String(t.table_number)]));
      setOrders((orderRows||[]).map((o:any)=>({...o,items:(itemRows||[]).filter((it:any)=>it.order_id===o.id),tableCode:tableMap.get(o.table_id)||'—'})));
    }catch(e){setError(e instanceof Error?e.message:'تعذر تحميل الطلبات.');}
    finally{setLoading(false);}
  },[user]);

  useEffect(()=>{
    if(!user || user.app_metadata?.role!=='waiter')return;
    void refresh();
    const channel=supabase.channel('waiter-live-orders')
      .on('postgres_changes',{event:'*',schema:'public',table:'orders'},()=>void refresh())
      .on('postgres_changes',{event:'*',schema:'public',table:'notifications'},()=>void refresh())
      .subscribe();
    return ()=>{void supabase.removeChannel(channel);};
  },[user,refresh]);

  const signIn=async(e:React.FormEvent)=>{
    e.preventDefault();setError(null);setLoading(true);
    try{
      const {data,error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
      if(error)throw error;
      if(data.user?.app_metadata?.role!=='waiter'){await supabase.auth.signOut();throw new Error('هذا الحساب غير مخصص للنادل.');}
      setUser(data.user);
    }catch(e){setError(e instanceof Error?e.message:'تعذر تسجيل الدخول.');}
    finally{setLoading(false);}
  };

  const act=async(orderId:string,action:'take'|'serve')=>{
    setBusyOrder(orderId);setError(null);
    try{
      const {data,error}=await supabase.rpc(action==='take'?'waiter_take_order':'waiter_complete_order',{p_order_id:orderId});
      if(error)throw error;
      if(data!==true)throw new Error('تم استلام الطلب أو تحديثه من موظف آخر.');
      await refresh();
    }catch(e){setError(e instanceof Error?e.message:'تعذر تحديث الطلب.');}
    finally{setBusyOrder(null);}
  };

  if(!authReady)return <div className="min-h-dvh bg-[#101010] text-white grid place-items-center">جارٍ التحقق…</div>;
  if(!user || user.app_metadata?.role!=='waiter')return(
    <main className="min-h-dvh bg-[#101010] text-white grid place-items-center p-4">
      <form onSubmit={signIn} className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#1C1C1C] p-6 space-y-4">
        <div className="flex items-center gap-3"><UserRound className="w-7 h-7 text-[#D4AF37]"/><div><h1 className="text-xl font-black">دخول النادل</h1><p className="text-xs text-white/50">MEXICAN FOOD 39</p></div></div>
        <label className="block text-sm">البريد الإلكتروني<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} className="mt-1 w-full rounded-xl bg-black/30 border border-white/10 p-3"/></label>
        <label className="block text-sm">كلمة المرور<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} className="mt-1 w-full rounded-xl bg-black/30 border border-white/10 p-3"/></label>
        {error&&<p role="alert" className="text-sm text-red-300">{error}</p>}
        <button disabled={loading} className="w-full min-h-12 rounded-xl bg-[#176B3A] font-bold disabled:opacity-50">{loading?'جارٍ الدخول…':'تسجيل الدخول'}</button>
      </form>
    </main>
  );

  const pending=orders.filter(o=>o.status==='waiter_notified');
  const mine=orders.filter(o=>o.status==='taken');
  return(
    <main className="min-h-dvh bg-[#101010] text-white p-4 sm:p-6">
      <header className="max-w-5xl mx-auto flex items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3"><div className="w-11 h-11 rounded-2xl bg-[#176B3A]/20 grid place-items-center"><ChefHat className="text-[#D4AF37]"/></div><div><h1 className="text-xl font-black">طلبات المطعم</h1><p className="text-xs text-white/50">واجهة النادل · طلبات داخل المطعم فقط</p></div></div>
        <div className="flex gap-2"><button onClick={()=>void refresh()} className="min-w-11 min-h-11 rounded-xl bg-white/10 grid place-items-center" aria-label="تحديث"><RefreshCw className="w-4 h-4"/></button><button onClick={()=>void supabase.auth.signOut()} className="min-w-11 min-h-11 rounded-xl bg-white/10 grid place-items-center" aria-label="خروج"><LogOut className="w-4 h-4"/></button></div>
      </header>
      <section className="max-w-5xl mx-auto space-y-6">
        {error&&<p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
        <div><h2 className="font-bold text-lg mb-3">طلبات جديدة <span className="text-[#D4AF37]">({pending.length})</span></h2>
          {pending.length===0?<p className="text-sm text-white/45 rounded-xl border border-dashed border-white/10 p-5">لا توجد طلبات جديدة حالياً.</p>:<div className="grid gap-4 md:grid-cols-2">{pending.map(o=><article key={o.id} className="rounded-2xl border border-[#D4AF37]/30 bg-[#1C1C1C] p-4 space-y-3"><div className="flex justify-between"><div><p className="font-black text-xl">طلب #{o.order_number}</p><p className="text-sm text-[#D4AF37]">الطاولة {o.tableCode}</p></div><p className="font-bold">{Number(o.total).toLocaleString('fr-DZ')} دج</p></div><div className="space-y-2">{o.items.map(it=><div key={it.id} className="text-sm flex justify-between gap-3"><span>{it.product_name?.ar||it.product_name?.fr||it.product_name?.en||'طبق'} × {it.quantity}{it.note&&<small className="block text-white/45">{it.note}</small>}</span><span>{Number(it.line_total).toLocaleString('fr-DZ')} دج</span></div>)}</div>{o.customer_note&&<p className="text-xs text-white/60">ملاحظة: {o.customer_note}</p>}<button disabled={busyOrder===o.id} onClick={()=>void act(o.id,'take')} className="w-full min-h-11 rounded-xl bg-[#176B3A] font-bold disabled:opacity-50">{busyOrder===o.id?'جارٍ الاستلام…':'استلام الطلب'}</button></article>)}</div>}
        </div>
        <div><h2 className="font-bold text-lg mb-3">قيد الخدمة <span className="text-[#D4AF37]">({mine.length})</span></h2>
          {mine.length===0?<p className="text-sm text-white/45 rounded-xl border border-dashed border-white/10 p-5">لا توجد طلبات مستلمة.</p>:<div className="grid gap-4 md:grid-cols-2">{mine.map(o=><article key={o.id} className="rounded-2xl border border-white/10 bg-[#1C1C1C] p-4 space-y-3"><div className="flex justify-between"><div><p className="font-black text-xl">طلب #{o.order_number}</p><p className="text-sm text-[#D4AF37]">الطاولة {o.tableCode}</p></div><p className="font-bold">{Number(o.total).toLocaleString('fr-DZ')} دج</p></div><div className="space-y-2">{o.items.map(it=><div key={it.id} className="text-sm">{it.product_name?.ar||it.product_name?.fr||it.product_name?.en||'طبق'} × {it.quantity}</div>)}</div><button disabled={busyOrder===o.id} onClick={()=>void act(o.id,'serve')} className="w-full min-h-11 rounded-xl bg-white/10 border border-white/10 font-bold disabled:opacity-50"><Check className="inline w-4 h-4 me-2"/>تأكيد التسليم</button></article>)}</div>}
        </div>
      </section>
    </main>
  );
};
