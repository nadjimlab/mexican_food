import React, { useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock3, MapPin, ShieldCheck } from 'lucide-react';
import type { Language, SelectionItem } from '../../types/restaurant';
import { formatDZD, tText } from '../../i18n/translations';
import { ProductVisual } from '../common/ProductVisual';
import { submitDineInOrder } from '../../services/supabaseService';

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
    next: 'تأكيد الطلب', pending: 'إرسال الطلب غير متاح بعد',
    pendingDesc: 'نعمل على ربط التأكيد الآمن بقاعدة البيانات. لن نعرض طلبك على أنه أُرسل قبل اكتمال الربط.',
    back: 'العودة إلى السلة', note: 'ملاحظاتك للنادل', secure: 'الأسعار النهائية ستُراجع من الخادم عند تفعيل الطلبات.', without: 'بدون: ',
  },
  fr: {
    title: 'Vérifier votre commande', subtitle: 'Vérifiez votre sélection avant son envoi à l’équipe.',
    table: 'Votre table', items: 'Détail des plats', total: 'Total estimé',
    service: 'Service sur place uniquement', serviceDesc: 'La livraison et les commandes externes ne sont pas disponibles.',
    next: 'Confirmer la commande', pending: 'Envoi pas encore disponible',
    pendingDesc: 'La confirmation sécurisée avec la base de données est en préparation. Aucun envoi ne sera simulé.',
    back: 'Retour à la sélection', note: 'Notes pour le serveur', secure: 'Le serveur vérifiera les prix définitifs lorsque les commandes seront activées.', without: 'Sans : ',
  },
  en: {
    title: 'Review your order', subtitle: 'Check your selection before sending it to the restaurant team.',
    table: 'Your table', items: 'Order details', total: 'Estimated total',
    service: 'Dine-in only', serviceDesc: 'Delivery and off-premises orders are not available here.',
    next: 'Confirm order', pending: 'Order submission is not available yet',
    pendingDesc: 'Secure database confirmation is being prepared. We will not pretend that an order was sent.',
    back: 'Back to selection', note: 'Notes for the waiter', secure: 'Final prices will be verified by the server when ordering is enabled.', without: 'Without: ',
  },
};

export const CustomerOrderReview: React.FC<Props> = ({ lang, items, tableLabel, tableToken, onBack, onOrderSubmitted }) => {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<number | null>(null);
  const idempotencyKey = useRef(crypto.randomUUID());
  const handleSubmit = async () => {
    if (submitting || confirmedOrder !== null) return;
    setSubmitting(true); setSubmitError(null);
    try { const result = await submitDineInOrder(tableToken, items, idempotencyKey.current); setConfirmedOrder(result.orderNumber); }
    catch (error) { setSubmitError(error instanceof Error ? error.message : 'تعذر إرسال الطلب.'); }
    finally { setSubmitting(false); }
  };
  const text = copy[lang];
  const total = items.reduce((sum, item) => {
    const base = item.product.discountPrice !== null && item.product.discountPrice > 0 && item.product.discountPrice < item.product.price
      ? item.product.discountPrice : item.product.price;
    const extras = item.selectedExtras.reduce((s, extra) => s + extra.price, 0);
    return sum + (base + (item.variant?.priceDelta || 0) + extras) * item.quantity;
  }, 0);

  return (
    <section className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5" aria-labelledby="customer-review-title">
      <div className="flex items-start gap-3">
        <button type="button" onClick={onBack} aria-label={text.back} className="min-w-11 min-h-11 rounded-xl bg-white/5 flex items-center justify-center text-white">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h3 id="customer-review-title" className="text-xl font-bold text-white">{text.title}</h3>
          <p className="text-sm text-[#BDBDBD] mt-1">{text.subtitle}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 p-4 flex items-center gap-3">
        <MapPin className="w-5 h-5 text-[#D4AF37] shrink-0" />
        <div><p className="text-xs text-[#D4AF37]">{text.table}</p><p className="font-bold text-white">{tableLabel}</p></div>
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-bold text-white">{text.items}</h4>
        {items.map(item => {
          const base = item.product.discountPrice !== null && item.product.discountPrice > 0 && item.product.discountPrice < item.product.price ? item.product.discountPrice : item.product.price;
          const extras = item.selectedExtras.reduce((s, extra) => s + extra.price, 0);
          const line = (base + (item.variant?.priceDelta || 0) + extras) * item.quantity;
          return (
            <article key={item.selectionKey} className="rounded-xl border border-white/10 bg-[#1C1C1C] p-3.5">
              <div className="flex gap-3">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#101010] shrink-0"><ProductVisual src={item.product.imageUrl} alt={tText(item.product.name, lang)} categoryId={item.product.categoryId} /></div>
                <div className="flex justify-between gap-3 flex-1 min-w-0">
                <div className="min-w-0">
                  <p className="font-semibold text-white">{tText(item.product.name, lang)}</p>
                  <p className="text-xs text-[#BDBDBD] mt-1">{item.variant ? tText(item.variant.name, lang) : ''}{item.selectedExtras.length ? ' · ' + item.selectedExtras.map(x => tText(x.name, lang)).join(', ') : ''}</p>
                  {item.removedIngredients?.length ? <p className="text-xs text-[#E7A09E] mt-1">{text.without}{item.removedIngredients.map(x => tText(x.name, lang)).join(', ')}</p> : null}
                  {item.instructions ? <p className="text-xs text-[#BDBDBD] mt-1">{text.note}: {item.instructions}</p> : null}
                </div>
                <div className="text-end shrink-0"><p className="text-xs text-[#BDBDBD]">× {item.quantity}</p><p className="font-bold text-white mt-1">{formatDZD(line, lang)}</p></div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="rounded-2xl bg-[#1C1C1C] border border-white/10 p-4 space-y-2">
        <div className="flex justify-between items-center"><span className="text-sm text-[#BDBDBD]">{text.total}</span><strong className="text-xl text-[#D4AF37]">{formatDZD(total, lang)}</strong></div>
        <div className="flex items-center gap-2 text-xs text-[#BDBDBD]"><ShieldCheck className="w-4 h-4 text-emerald-400" />{text.secure}</div>
      </div>

      <div className="rounded-2xl border border-white/10 p-4 space-y-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-white"><CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />{text.service}</div>
        <p className="text-xs leading-relaxed text-[#BDBDBD]">{text.serviceDesc}</p>
      </div>

      {confirmedOrder !== null ? (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-2">
          <div className="font-bold text-emerald-200">تم إرسال طلبك بنجاح</div>
          <div className="text-white">رقم الطلب: #{confirmedOrder}</div>
          <p className="text-xs text-emerald-100/80">وصل الطلب إلى نظام المطعم. سيقوم النادل باستلامه.</p>
          <button type="button" onClick={onOrderSubmitted} className="w-full min-h-11 rounded-xl bg-emerald-600 text-white font-bold">حسناً</button>
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-200"><Clock3 className="w-4 h-4" />{text.pending}</div>
            <p className="text-xs leading-relaxed text-amber-100/80">{text.pendingDesc}</p>
          </div>
          {submitError && <p role="alert" className="text-sm text-red-300">{submitError}</p>}
          <button type="button" onClick={() => void handleSubmit()} disabled={submitting || !tableToken} className="w-full min-h-12 rounded-xl bg-[#176B3A] disabled:bg-white/10 disabled:text-white/40 text-white font-bold">{submitting ? "جارٍ إرسال الطلب…" : text.next}</button>
        </>
      )}
      <button type="button" onClick={onBack} className="w-full min-h-11 text-sm text-white/80">{text.back}</button>
    </section>
  );
};
