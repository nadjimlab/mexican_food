import React, { useEffect, useState } from 'react';
import { Download, Share, X, MoreVertical } from 'lucide-react';

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
interface PWAInstallButtonProps { app: 'waiter' | 'admin'; }

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ app }) => {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [installed, setInstalled] = useState(false);
  const isIos = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isStandalone = typeof window !== 'undefined' && (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );

  useEffect(() => {
    const manifestPath = app === 'waiter' ? '/waiter.webmanifest' : '/admin.webmanifest';
    let link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'manifest';
      document.head.appendChild(link);
    }
    link.href = manifestPath;
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => { setInstalled(true); setInstallEvent(null); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    setInstalled(isStandalone);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [app, isStandalone]);

  const install = async () => {
    if (installEvent) {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome === 'accepted') setInstalled(true);
      setInstallEvent(null);
      return;
    }
    setShowHelp(true);
  };

  if (installed) return null;
  return (
    <>
      <button type="button" onClick={() => void install()} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 text-xs font-bold text-[#F4D58D] hover:bg-[#D4AF37]/25" aria-label="تثبيت التطبيق على الهاتف">
        <Download className="h-4 w-4" /><span>تثبيت التطبيق</span>
      </button>
      {showHelp && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/75 p-4" role="dialog" aria-modal="true" aria-labelledby="install-help-title">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#1C1C1C] p-5 text-white shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="install-help-title" className="text-lg font-black">{app === 'waiter' ? 'تثبيت لوحة النادل' : 'تثبيت لوحة التحكم'}</h2>
              <button type="button" onClick={() => setShowHelp(false)} className="grid h-9 w-9 place-items-center rounded-lg bg-white/10" aria-label="إغلاق"><X className="h-4 w-4" /></button>
            </div>
            {isIos ? (
              <ol className="space-y-3 text-sm leading-7 text-white/80">
                <li className="flex items-center gap-2"><Share className="h-5 w-5 shrink-0 text-[#D4AF37]" /> اضغط زر المشاركة في Safari.</li>
                <li>اختر «إضافة إلى الشاشة الرئيسية».</li>
                <li>اضغط «إضافة» لتظهر أيقونة اللوحة على هاتفك.</li>
              </ol>
            ) : (
              <ol className="space-y-3 text-sm leading-7 text-white/80">
                <li className="flex items-center gap-2"><MoreVertical className="h-5 w-5 shrink-0 text-[#D4AF37]" /> افتح قائمة المتصفح (⋮).</li>
                <li>اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</li>
                <li>أكد الإضافة؛ سيظهر اختصار اللوحة على هاتفك.</li>
              </ol>
            )}
            <p className="mt-4 text-xs text-white/45">قد يختلف اسم الخيار حسب المتصفح. استخدم Chrome أو Safari وافتح الرابط مباشرة.</p>
            <button type="button" onClick={() => setShowHelp(false)} className="mt-4 min-h-11 w-full rounded-xl bg-[#E84A27] font-bold">حسناً</button>
          </div>
        </div>
      )}
    </>
  );
};
