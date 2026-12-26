import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { ArrowLeft, CheckCircle2, Clock3, MapPin, QrCode, ShieldCheck } from 'lucide-react';
import type { Language, SelectionItem } from '../../types/restaurant';
import { formatDZD, tText } from '../../i18n/translations';
import { ProductVisual } from '../common/ProductVisual';
import { getDineInOrderStatus, submitDineInOrder, type DineInOrderStatus } from '../../services/supabaseService';

interface Props {
  lang: Language;
  items: SelectionItem[];
  tableLabel: string;
  onBack: () => void;
  tableToken: string;
  onOrderSubmitted: () => void;
}

const copy = {
  ar: {
    title: 'مراجعة طلبك', subtitle: 'تأكد من اختياراتك قبل إرسالها إلى فريق المطعم.',
    table: 'طاولتك', items: 'تفاصيل الأطباق', total: 'المجموع التقديري',
    service: 'الخدمة داخل المطعم فقط', serviceDesc: 'لا نوفر التوصيل أو الطلبات الخارجية عبر هذه الصفحة.',
    next: 'تأكيد الطلب', pending: 'سيصل الطلب إلى النادل فور تأكيده',
    pendingDesc: 'بعد التأكيد سيظهر طلبك مباشرة في شاشة النادل.',
    back: 'العودة إلى السلة', note: 'ملاحظاتك للنادل', secure: 'السعر النهائي يحسب ويتحقق منه الخادم.',
    sent: 'تم إرسال طلبك بنجاح', order: 'رقم الطلب', qr: 'امسح هذا الرمز لفتح طلبك لدى النادل',
    status: 'حالة الطلب', refresh: 'تتحدث الحالة تلقائياً', done: 'تصفح أطباق أخرى', qrMissing: 'رمز الطاولة الآمن غير موجود في هذا الرابط. امسح رمز QR المحدّث للطاولة أو اطلب من النادل إعادة طباعته.',
    new: 'جديد', notified: 'وصل إلى النادل', taken: 'تم استلامه', preparing: 'قيد التحضير', served: 'تم تقديمه', cancelled: 'ملغى',
  },
  fr: {
    title: 'Vérifier votre commande', subtitle: 'Vérifiez votre sélection avant son envoi à l’équipe.',
    table: 'Votre table', items: 'Détail des plats', total: 'Total estimé',
    service: 'Service sur place uniquement', serviceDesc: 'La livraison et les commandes externes ne sont pas disponibles.',
    next: 'Confirmer la commande', pending: 'Votre commande sera transmise au serveur',
    pendingDesc: 'Après confirmation, elle apparaîtra dans l’espace serveur.',
    back: 'Retour à la sélection', note: 'Notes pour le serveur', secure: 'Le prix final est calculé et vérifié par le serveur.',
    sent: 'Commande envoyée', order: 'N° de commande', qr: 'Scannez ce code pour retrouver la commande',
    status: 'État de la commande', refresh: 'Mise à jour automatique', done: 'Découvrir d’autres plats', qrMissing: 'Le code sécurisé de la table est absent. Scannez le QR mis à jour ou demandez au serveur de le réimprimer.',
    new: 'Nouvelle', notified: 'Transmise', taken: 'Prise en charge', preparing: 'En préparation', served: 'Servie', cancelled: 'Annulée',
  },
  en: {
    title: 'Review your order', subtitle: 'Check your selection before sending it to the restaurant team.',
    table: 'Your table', items: 'Order details', total: 'Estimated total',
    service: 'Dine-in only', serviceDesc: 'Delivery and off-premises orders are not available here.',
    next: 'Confirm order', pending: 'Your order will reach the waiter',
    pendingDesc: 'After confirmation, it appears in the waiter workspace.',
    back: 'Back to selection', note: 'Notes for the waiter', secure: 'The final price is calculated and verified by the server.',
    sent: 'Order sent successfully', order: 'Order number', qr: 'Scan this code to open the order for the waiter',
    status: 'Order status', refresh: 'Updates automatically', done: 'Browse more dishes', qrMissing: 'The secure table token is missing from this link. Scan the updated table QR or ask the waiter to reprint it.',
    new: 'New', notified: 'Sent to waiter', taken: 'Accepted', preparing: 'Preparing', served: 'Served', cancelled: 'Cancelled',
  },
};

type Confirmed = { orderNumber: number; total: number };
type StatusKey = DineInOrderStatus['status'];

export const CustomerOrderReview: React.FC<Props> = ({ lang, items, tableLabel, tableToken, onBack, onOrderSubmitted }) => {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Confirmed | null>(null);
  const [liveStatus, setLiveStatus] = useState<StatusKey>('waiter_notified');
  const [qrData, setQrData] = useState('');
  const [statusError, setStatusError] = useState('');
  const idempotencyKey = useRef(crypto.randomUUID());
  const text = copy[lang];

  useEffect(() => {
    if (!confirmedOrder || liveStatus === 'served' || liveStatus === 'cancelled') return;
    let active = true;
    const refresh = async () => {
      try {
        const result = await getDineInOrderStatus(tableToken, confirmedOrder.orderNumber);
        if (active) { setLiveStatus(result.status); setStatusError(''); }
      } catch (error) {
        if (active) setStatusError(error instanceof Error ? error.message : 'تعذر تحديث الحالة.');
      }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 5000);
    return () => { active = false; window.clearInterval(timer); };
  }, [confirmedOrder, tableToken, liveStatus]);

  useEffect(() => {
    if (!confirmedOrder) return;
    let active = true;
    void QRCode.toDataURL(`MF39-ORDER:${confirmedOrder.orderNumber}`, {
      errorCorrectionLevel: 'H', margin: 2, width: 240,
      color: { dark: '#174D35', light: '#FFF9EA' },
    }).then((url) => { if (active) setQrData(url); }).catch(() => { if (active) setQrData(''); });
    return () => { active = false; };
  }, [confirmedOrder]);

  const handleSubmit = async () => {
    if (submitting || confirmedOrder !== null) return;
    setSubmitting(true); setSubmitError(null);
    try {
      const result = await submitDineInOrder(tableToken, items, idempotencyKey.current);
      setConfirmedOrder({ orderNumber: result.orderNumber, total: Number(result.total) });
      setLiveStatus((result.status as StatusKey) || 'waiter_notified');
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'تعذر إرسال الطلب.');
    } finally { setSubmitting(false); }
  };

  const estimatedTotal = items.reduce((sum, item) => {
    const base = item.product.discountPrice !== null && item.product.discountPrice > 0 && item.product.discountPrice < item.product.price
      ? item.product.discountPrice : item.product.price;
    const extras = item.selectedExtras.reduce((s, extra) => s + extra.price, 0);
    return sum + (base + (item.variant?.priceDelta || 0) + extras) * item.quantity;
  }, 0);

  const statusLabel: Record<StatusKey, string> = {
    new: text.new, waiter_notified: text.notified, taken: text.taken,
    preparing: text.preparing, served: text.served, cancelled: text.cancelled,
  };

  return (
    <section className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5" aria-labelledby="customer-review-title">
      <div className="flex items-start gap-3">
        {!confirmedOrder && <button type="button" onClick={onBack} aria-label={text.back} className="min-h-11 min-w-11 rounded-xl bg-white/5 flex items-center justify-center text-white"><ArrowLeft className="w-5 h-5" /></button>}
        <div className="min-w-0">
          <h3 id="customer-review-title" className="text-xl font-bold text-white">{confirmedOrder ? text.sent : text.title}</h3>
          <p className="mt-1 text-sm text-[#BDBDBD]">{text.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 p-4">
        <MapPin className="h-5 w-5 shrink-0 text-[#D4AF37]" />
        <div><p className="text-xs text-[#D4AF37]">{text.table}</p><p className="font-bold text-white">{tableLabel}</p></div>
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-bold text-white">{text.items}</h4>
        {items.map((item) => {
          const base = item.product.discountPrice !== null && item.product.discountPrice > 0 && item.product.discountPrice < item.product.price ? item.product.discountPrice : item.product.price;
          const extras = item.selectedExtras.reduce((s, extra) => s + extra.price, 0);
          const line = (base + (item.variant?.priceDelta || 0) + extras) * item.quantity;
          return (
            <article key={item.selectionKey} className="rounded-xl border border-white/15 bg-[#242424] p-3.5 shadow-[0_8px_24px_rgba(0,0,0,0.12)] backdrop-blur-md">
              <div className="flex gap-3">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#101010]"><ProductVisual src={item.product.imageUrl} alt={tText(item.product.name, lang)} categoryId={item.product.categoryId} /></div>
                <div className="flex min-w-0 flex-1 justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-white">{tText(item.product.name, lang)}</p>
                    <p className="mt-1 text-xs text-[#BDBDBD]">{item.variant ? tText(item.variant.name, lang) : ''}{item.selectedExtras.length ? ' · ' + item.selectedExtras.map((x) => tText(x.name, lang)).join(', ') : ''}</p>
                    {item.removedIngredients?.length ? <p className="mt-1 text-xs text-[#E7A09E]">{lang === 'ar' ? 'بدون: ' : 'Sans: '}{item.removedIngredients.map((x) => tText(x.name, lang)).join(', ')}</p> : null}
                    {item.instructions ? <p className="mt-1 text-xs text-[#BDBDBD]">{text.note}: {item.instructions}</p> : null}
                  </div>
                  <div className="shrink-0 text-end"><p className="text-xs text-[#BDBDBD]">× {item.quantity}</p><p className="mt-1 font-bold text-white">{formatDZD(line, lang)}</p></div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="space-y-2 rounded-2xl border border-[#8A6A2B]/45 bg-[#292319] p-4 shadow-[0_10px_28px_rgba(0,0,0,0.14)] backdrop-blur-lg">
        <div className="flex items-center justify-between"><span className="text-sm text-[#BDBDBD]">{text.total}</span><strong className="text-2xl font-black text-[#FFC247]">{formatDZD(confirmedOrder?.total ?? estimatedTotal, lang)}</strong></div>
        <div className="flex items-center gap-2 text-xs text-white/75"><ShieldCheck className="h-4 w-4 text-emerald-400" />{text.secure}</div>
      </div>

      {confirmedOrder ? (
        <div className="space-y-4 rounded-2xl border border-emerald-400/30 bg-[#10271F] p-4 shadow-[0_12px_32px_rgba(0,0,0,0.16)] backdrop-blur-lg">
          <div className="text-center">
            <p className="text-xs text-emerald-100/70">{text.order}</p>
            <p className="mt-1 font-mono-num text-4xl font-black text-white">#{confirmedOrder.orderNumber}</p>
          </div>
          <div className="mx-auto w-fit rounded-2xl bg-[#FFF9EA] p-3">
            {qrData ? <img src={qrData} alt={`QR order ${confirmedOrder.orderNumber}`} className="h-48 w-48" /> : <div className="grid h-48 w-48 place-items-center text-sm text-black"><QrCode className="h-8 w-8" /></div>}
          </div>
          <p className="text-center text-xs text-emerald-100/80">{text.qr}</p>
          <div className="rounded-xl border border-white/10 bg-black/20 p-3">
            <div className="flex items-center justify-between gap-3"><span className="text-sm font-bold text-white">{text.status}</span><span className="rounded-full bg-emerald-400/15 px-3 py-1.5 text-xs font-bold text-emerald-300">{statusLabel[liveStatus]}</span></div>
            <p className="mt-2 text-xs text-white/50">{text.refresh}</p>
            {statusError && <p role="status" className="mt-2 text-xs text-amber-200">{statusError}</p>}
          </div>
          <button type="button" onClick={onOrderSubmitted} className="w-full min-h-12 rounded-xl bg-[#E84A27] hover:bg-[#D93D20] font-bold text-white">{text.done}</button>
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-white/10 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-white"><CheckCircle2 className="h-4 w-4 text-[#D4AF37]" />{text.service}</div>
            <p className="text-xs leading-relaxed text-[#BDBDBD]">{text.serviceDesc}</p>
          </div>
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-200"><Clock3 className="h-4 w-4" />{text.pending}</div>
            <p className="text-xs leading-relaxed text-amber-100/80">{text.pendingDesc}</p>
          </div>
          {!tableToken && <p role="alert" className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm leading-6 text-amber-200">{text.qrMissing}</p>}
          {submitError && <p role="alert" className="text-sm text-red-300">{submitError}</p>}
          <button type="button" onClick={() => void handleSubmit()} disabled={submitting} className="w-full min-h-12 rounded-xl bg-[#176B3A] font-bold text-white disabled:bg-white/10 disabled:text-white/40">{submitting ? 'جارٍ إرسال الطلب…' : text.next}</button>
          <button type="button" onClick={onBack} className="w-full min-h-11 text-sm text-white/80">{text.back}</button>
        </>
      )}
    </section>
  );
};
