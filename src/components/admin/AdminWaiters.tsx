import React, { useCallback, useEffect, useState } from 'react';
import { UserPlus, Users, RefreshCw, ShieldCheck, UserX } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type Waiter = { id: string; display_name: string; is_active: boolean; auth_user_id: string | null; last_login_at: string | null; created_at: string };

export const AdminWaiters: React.FC<{ isOwner: boolean }> = ({ isOwner }) => {
  const [waiters,setWaiters]=useState<Waiter[]>([]);
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [displayName,setDisplayName]=useState('');
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState<string|null>(null);
  const [notice,setNotice]=useState<string|null>(null);

  const refresh=useCallback(async()=>{
    setLoading(true);setError(null);
    try{
      const {data,error}=await supabase.functions.invoke<{waiters:Waiter[]}>('manage-waiters',{body:{action:'list'}});
      if(error)throw error;
      setWaiters(data?.waiters||[]);
    }catch(e){setError(e instanceof Error?e.message:'تعذر تحميل قائمة النادلين.');}
    finally{setLoading(false);}
  },[]);
  useEffect(()=>{void refresh();},[refresh]);

  const add=async(e:React.FormEvent)=>{
    e.preventDefault();setLoading(true);setError(null);setNotice(null);
    try{
      const {data,error}=await supabase.functions.invoke<{success:boolean}>('manage-waiters',{
        body:{action:'grant',email:email.trim(),password,displayName:displayName.trim()}
      });
      if(error)throw error;
      if(!data?.success)throw new Error('لم يتم إنشاء حساب النادل.');
      setEmail('');setPassword('');setDisplayName('');
      setNotice('تم إنشاء حساب النادل وربطه بصلاحية waiter. يمكنه الآن الدخول من صفحة /waiter.');
      await refresh();
    }catch(e){setError(e instanceof Error?e.message:'تعذر إنشاء حساب النادل.');}
    finally{setLoading(false);}
  };

  const revoke=async(waiter:Waiter)=>{
    if(!waiter.auth_user_id)return;
    setLoading(true);setError(null);setNotice(null);
    try{
      const {error}=await supabase.functions.invoke('manage-waiters',{body:{action:'revoke',uid:waiter.auth_user_id}});
      if(error)throw error;
      setNotice('تم إيقاف صلاحية النادل.');
      await refresh();
    }catch(e){setError(e instanceof Error?e.message:'تعذر إيقاف حساب النادل.');}
    finally{setLoading(false);}
  };

  return <section className="space-y-5">
    <div className="rounded-2xl border border-white/10 bg-[#1C1C1C] p-4 sm:p-5">
      <div className="flex items-center gap-3 mb-3"><Users className="w-6 h-6 text-[#D4AF37]"/><div><h2 className="text-lg font-bold text-white">حسابات النادلين</h2><p className="text-xs text-white/50">إنشاء وربط مباشر وآمن عبر Supabase Auth</p></div></div>
      <p className="text-sm text-white/70 leading-6">أنشئ حساب النادل من هنا مباشرة. سيُنشأ مستخدم Supabase Auth ويُربط تلقائياً بدور waiter، دون الحاجة إلى إنشاء الحساب يدوياً من لوحة Supabase.</p>
      {!isOwner&&<p className="mt-3 text-xs text-amber-200">يمكن للمدير الاطلاع على القائمة. إنشاء النادلين أو إيقافهم متاح للمالك فقط.</p>}
      {isOwner&&<form onSubmit={add} className="grid gap-3 sm:grid-cols-2 mt-4">
        <label className="text-xs text-white/70">اسم النادل<input required minLength={2} maxLength={100} value={displayName} onChange={e=>setDisplayName(e.target.value)} className="mt-1 w-full min-h-11 rounded-xl bg-black/30 border border-white/10 px-3 text-sm text-white"/></label>
        <label className="text-xs text-white/70">البريد الإلكتروني<input type="email" autoComplete="off" required value={email} onChange={e=>setEmail(e.target.value)} className="mt-1 w-full min-h-11 rounded-xl bg-black/30 border border-white/10 px-3 text-sm text-white"/></label>
        <label className="text-xs text-white/70 sm:col-span-2">كلمة المرور (8 أحرف على الأقل)<input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} className="mt-1 w-full min-h-11 rounded-xl bg-black/30 border border-white/10 px-3 text-sm text-white"/></label>
        <button disabled={loading} className="sm:col-span-2 min-h-11 rounded-xl bg-[#176B3A] text-white font-bold disabled:opacity-50"><UserPlus className="inline w-4 h-4 me-2"/>{loading?'جارٍ إنشاء الحساب…':'إنشاء حساب النادل'}</button>
      </form>}
    </div>
    {error&&<p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
    {notice&&<p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">{notice}</p>}
    <div className="rounded-2xl border border-white/10 bg-[#1C1C1C] overflow-hidden">
      <div className="p-4 flex justify-between items-center"><h3 className="font-bold">النادلون المسجلون ({waiters.length})</h3><button onClick={()=>void refresh()} disabled={loading} className="min-w-10 min-h-10 rounded-xl bg-white/10 grid place-items-center" aria-label="تحديث"><RefreshCw className="w-4 h-4"/></button></div>
      {waiters.length===0?<p className="px-4 pb-5 text-sm text-white/45">لا توجد حسابات نادلين بعد.</p>:waiters.map(w=><div key={w.id} className="border-t border-white/10 p-4 flex items-center justify-between gap-3"><div className="min-w-0"><p className="font-semibold text-white">{w.display_name}</p><p className="text-xs text-white/45">{w.is_active?'حساب نشط':'حساب موقوف'} · {w.last_login_at?'آخر دخول '+new Date(w.last_login_at).toLocaleString():'لم يسجل الدخول بعد'}</p></div><div className="flex items-center gap-2 shrink-0"><span className="text-xs text-emerald-300"><ShieldCheck className="inline w-4 h-4 me-1"/>Auth</span>{isOwner&&w.is_active&&w.auth_user_id&&<button onClick={()=>void revoke(w)} disabled={loading} className="min-w-10 min-h-10 rounded-xl bg-red-500/10 text-red-300 grid place-items-center" title="إيقاف الحساب" aria-label="إيقاف الحساب"><UserX className="w-4 h-4"/></button>}</div></div>)}
    </div>
  </section>;
};
