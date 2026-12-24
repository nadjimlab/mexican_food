import React, { useEffect, useState } from 'react';
import { KeyRound, RotateCcw, Save, ShieldCheck, Trash2, Upload, UserPlus } from 'lucide-react';
import { OWNER_ADMIN_EMAIL } from '../../context/AppContext';
import { DEFAULT_SETTINGS } from '../../data/demoSeed';
import { ADMIN_STRINGS } from '../../i18n/adminTranslations';
import {
  addAdminUser,
  getLocalAdminPin,
  listAdmins,
  removeAdminUser,
  saveAdminAccessCode,
  saveSettings,
  setLocalAdminPin,
  uploadImageAsset,
} from '../../services/firestoreService';
import type { AdminActor, AdminUser, Language, RestaurantSettings } from '../../types/restaurant';

interface AdminSettingsProps {
  settings: RestaurantSettings;
  lang: Language;
  user: AdminActor;
  isSeeded: boolean;
  isAdminCloudConnected?: boolean;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({
  settings,
  lang,
  user,
  isAdminCloudConnected = true,
}) => {
  const t = ADMIN_STRINGS[lang].settings;
  const [form, setForm] = useState<RestaurantSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // Admin Access Code state
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinMsg, setPinMsg] = useState<string | null>(null);
  const [pinErr, setPinErr] = useState<string | null>(null);
  const [savingPin, setSavingPin] = useState(false);

  // Authorized Admins state
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [adminErr, setAdminErr] = useState<string | null>(null);
  const [savingAdmin, setSavingAdmin] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const refreshAdmins = async () => {
    try {
      const list = await listAdmins();
      setAdmins(list);
    } catch {
      // Handled silently if permissions prevent reads
    }
  };

  useEffect(() => {
    if (isAdminCloudConnected) {
      void refreshAdmins();
    }
  }, [isAdminCloudConnected]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    setErr(null);
    try {
      const { id: _id, updatedAt: _u, seededAt: _s, ...payload } = form;
      await saveSettings(
        {
          ...payload,
          deliveryEnabled: false,
          takeawayEnabled: false,
        },
        user,
      );
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinErr(null);
    setPinMsg(null);
    const activePin = getLocalAdminPin();
    if (currentPin.trim() !== activePin) {
      setPinErr(t.pinWrongCurrent);
      return;
    }
    if (newPin.trim().length < 4) {
      setPinErr(t.pinTooShort);
      return;
    }
    if (newPin.trim() !== confirmPin.trim()) {
      setPinErr(t.pinMismatch);
      return;
    }

    setSavingPin(true);
    try {
      if (isAdminCloudConnected) {
        await saveAdminAccessCode(newPin.trim(), user);
      } else {
        setLocalAdminPin(newPin.trim());
      }
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
      setPinMsg(t.pinUpdated);
      setTimeout(() => setPinMsg(null), 4000);
    } catch (error) {
      setLocalAdminPin(newPin.trim());
      setPinErr(error instanceof Error ? error.message : 'Saved locally, cloud sync failed');
    } finally {
      setSavingPin(false);
    }
  };

  const handleUploadBrandImage = async (file: File, target: 'logo' | 'cover') => {
    setErr(null);
    if (target === 'logo') setUploadingLogo(true);
    else setUploadingCover(true);
    try {
      const url = await uploadImageAsset(file, 'branding');
      setForm((prev) =>
        target === 'logo' ? { ...prev, logoUrl: url } : { ...prev, coverImageUrl: url },
      );
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Image upload failed');
    } finally {
      if (target === 'logo') setUploadingLogo(false);
      else setUploadingCover(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUid.trim() || !newAdminEmail.trim()) return;
    setSavingAdmin(true);
    setAdminErr(null);
    try {
      await addAdminUser(
        {
          uid: newAdminUid.trim(),
          email: newAdminEmail.trim(),
          displayName: newAdminName.trim() || newAdminEmail.trim(),
          role: 'manager',
        },
        user,
      );
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      await refreshAdmins();
    } catch (error) {
      setAdminErr(error instanceof Error ? error.message : 'Failed to authorize administrator');
    } finally {
      setSavingAdmin(false);
    }
  };

  const handleRemoveAdmin = async (adm: AdminUser) => {
    setAdminErr(null);
    try {
      await removeAdminUser(adm.uid, adm.email, user);
      await refreshAdmins();
    } catch (error) {
      setAdminErr(error instanceof Error ? error.message : 'Failed to revoke administrator');
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      <form onSubmit={handleSave} className="rounded-2xl bg-[#1C1C1C] border border-white/10 p-4 sm:p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-white">{t.title}</h3>
            <p className="text-xs text-[#BDBDBD] prose-measure">{t.subtitle}</p>
          </div>
          {savedNotice && (
            <span className="text-xs font-semibold text-emerald-400 shrink-0">{t.savedBadge}</span>
          )}
        </div>

        {err && (
          <div className="text-xs text-[#E53935] bg-[#E53935]/10 border border-[#E53935]/30 p-3 rounded-xl">
            {err}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-[#BDBDBD] mb-1">{t.restaurantName}</label>
            <input
              required
              value={form.restaurantName}
              onChange={(e) => setForm({ ...form, restaurantName: e.target.value })}
              className="w-full min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-[#BDBDBD] mb-1">{t.address}</label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-[#BDBDBD] mb-1">{t.phone}</label>
            <input
              dir="ltr"
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
              placeholder="+213 ..."
              className="w-full min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3.5 text-sm text-white font-mono-num"
            />
          </div>
        </div>

        {/* Opening Hours */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-[#BDBDBD] mb-1">{t.hoursFr}</label>
            <input
              value={form.openingHours.fr}
              onChange={(e) =>
                setForm({ ...form, openingHours: { ...form.openingHours, fr: e.target.value } })
              }
              className="w-full min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-[#BDBDBD] mb-1">{t.hoursEn}</label>
            <input
              value={form.openingHours.en}
              onChange={(e) =>
                setForm({ ...form, openingHours: { ...form.openingHours, en: e.target.value } })
              }
              className="w-full min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-[#BDBDBD] mb-1">{t.hoursAr}</label>
            <input
              dir="rtl"
              value={form.openingHours.ar}
              onChange={(e) =>
                setForm({ ...form, openingHours: { ...form.openingHours, ar: e.target.value } })
              }
              className="w-full min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-sm text-white"
            />
          </div>
        </div>

        {/* Currency & Default Language */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#BDBDBD] mb-1">{t.currency}</label>
            <input
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className="w-full min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-[#BDBDBD] mb-1">{t.defaultLanguage}</label>
            <select
              value={form.defaultLanguage}
              onChange={(e) => setForm({ ...form, defaultLanguage: e.target.value as Language })}
              className="w-full min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-sm text-white"
            >
              <option value="fr">Français</option>
              <option value="ar">العربية</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        {/* Social Media Links */}
        <section className="space-y-3 pt-2 border-t border-white/10">
          <div>
            <h4 className="text-sm font-bold text-white">روابط مواقع التواصل الاجتماعي</h4>
            <p className="text-xs text-[#BDBDBD] mt-1">أضف روابط صفحات المطعم لتظهر أيقوناتها الزجاجية أعلى الموقع بجانب الشعار عند فتح القائمة الرقمية.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs text-[#BDBDBD]">
              <span>Instagram</span>
              <input
                type="url"
                dir="ltr"
                value={form.instagramUrl || ''}
                onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
                placeholder="https://instagram.com/..."
                className="w-full min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white"
              />
            </label>
            <label className="space-y-1 text-xs text-[#BDBDBD]">
              <span>Facebook</span>
              <input
                type="url"
                dir="ltr"
                value={form.facebookUrl || ''}
                onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
                placeholder="https://facebook.com/..."
                className="w-full min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white"
              />
            </label>
            <label className="space-y-1 text-xs text-[#BDBDBD]">
              <span>WhatsApp</span>
              <input
                type="url"
                dir="ltr"
                value={form.whatsappUrl || ''}
                onChange={(e) => setForm({ ...form, whatsappUrl: e.target.value })}
                placeholder="https://wa.me/213..."
                className="w-full min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white"
              />
            </label>
            <label className="space-y-1 text-xs text-[#BDBDBD]">
              <span>TikTok</span>
              <input
                type="url"
                dir="ltr"
                value={form.tiktokUrl || ''}
                onChange={(e) => setForm({ ...form, tiktokUrl: e.target.value })}
                placeholder="https://tiktok.com/@..."
                className="w-full min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white"
              />
            </label>
          </div>
        </section>

        {/* Branding Images Upload (Logo & Hero Cover) */}
        <div className="space-y-3 pt-2 border-t border-white/10">
          <div className="text-xs font-semibold text-white">{t.brandingTitle}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#101010] border border-white/10 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#BDBDBD]">{t.logoLabel}</span>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, logoUrl: DEFAULT_SETTINGS.logoUrl })}
                  className="inline-flex items-center gap-1 min-h-[36px] px-2 text-[11px] text-[#BDBDBD] hover:text-white cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> {t.resetDefault}
                </button>
              </div>
              <div className="flex items-center gap-3">
                <img
                  src={form.logoUrl || DEFAULT_SETTINGS.logoUrl}
                  alt={t.logoLabel}
                  className="w-14 h-14 rounded-xl object-cover bg-[#1C1C1C] border border-white/10 shrink-0"
                />
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl bg-[#D4AF37] hover:bg-[#c49f2d] text-black text-xs font-bold cursor-pointer">
                  <Upload className="w-4 h-4 shrink-0" />
                  <span>{uploadingLogo ? t.uploading : t.uploadImage}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleUploadBrandImage(file, 'logo');
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="rounded-xl bg-[#101010] border border-white/10 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#BDBDBD]">{t.coverLabel}</span>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, coverImageUrl: DEFAULT_SETTINGS.coverImageUrl })}
                  className="inline-flex items-center gap-1 min-h-[36px] px-2 text-[11px] text-[#BDBDBD] hover:text-white cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> {t.resetDefault}
                </button>
              </div>
              <div className="flex items-center gap-3">
                <img
                  src={form.coverImageUrl || DEFAULT_SETTINGS.coverImageUrl}
                  alt={t.coverLabel}
                  className="w-20 h-14 rounded-xl object-cover bg-[#1C1C1C] border border-white/10 shrink-0"
                />
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl bg-[#D4AF37] hover:bg-[#c49f2d] text-black text-xs font-bold cursor-pointer">
                  <Upload className="w-4 h-4 shrink-0" />
                  <span>{uploadingCover ? t.uploading : t.uploadImage}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleUploadBrandImage(file, 'cover');
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Demo Mode Toggle */}
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#BDBDBD]">
          <label className="inline-flex items-center gap-2 min-h-[44px] cursor-pointer">
            <input
              type="checkbox"
              checked={form.demoModeActive}
              onChange={(e) => setForm({ ...form, demoModeActive: e.target.checked })}
              className="w-4 h-4"
            />
            <span>{t.showDemoBanner}</span>
          </label>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving || uploadingLogo || uploadingCover}
            className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#E53935] hover:bg-[#d32f2f] disabled:opacity-40 text-white text-sm font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4 shrink-0" />
            <span>{saving ? t.saving : t.saveSettings}</span>
          </button>
        </div>
      </form>

      {/* Change Admin Access Code (Default: 1234) */}
      <form onSubmit={handleUpdatePin} className="rounded-2xl bg-[#1C1C1C] border border-white/10 p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-white font-bold text-base">
              <KeyRound className="w-5 h-5 text-[#E53935]" />
              <h3>{t.pinSectionTitle}</h3>
            </div>
            <p className="text-xs text-[#BDBDBD] mt-1 prose-measure">{t.pinSectionSubtitle}</p>
          </div>
          {pinMsg && <span className="text-xs font-semibold text-emerald-400">{pinMsg}</span>}
        </div>

        {pinErr && (
          <div className="text-xs text-[#E53935] bg-[#E53935]/10 border border-[#E53935]/30 p-3 rounded-xl">
            {pinErr}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="password"
            inputMode="numeric"
            required
            dir="ltr"
            value={currentPin}
            onChange={(e) => setCurrentPin(e.target.value)}
            placeholder={t.currentPin}
            className="min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white font-mono-num"
          />
          <input
            type="password"
            inputMode="numeric"
            required
            dir="ltr"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value)}
            placeholder={t.newPin}
            className="min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white font-mono-num"
          />
          <input
            type="password"
            inputMode="numeric"
            required
            dir="ltr"
            value={confirmPin}
            onChange={(e) => setConfirmPin(e.target.value)}
            placeholder={t.confirmPin}
            className="min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white font-mono-num"
          />
          <button
            type="submit"
            disabled={savingPin}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#E53935] hover:bg-[#d32f2f] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <KeyRound className="w-4 h-4 shrink-0" />
            <span>{t.updatePinBtn}</span>
          </button>
        </div>
      </form>

      {/* Authorized Administrators Management */}
      <section className="rounded-2xl bg-[#1C1C1C] border border-white/10 p-4 sm:p-6 space-y-5">
        <div>
          <div className="flex items-center gap-2 text-white font-bold text-base">
            <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
            <h3>{t.adminsTitle}</h3>
          </div>
          <p className="text-xs text-[#BDBDBD] mt-1 prose-measure">{t.adminsSubtitle}</p>
        </div>

        {adminErr && (
          <div className="text-xs text-[#E53935] bg-[#E53935]/10 border border-[#E53935]/30 p-3 rounded-xl">
            {adminErr}
          </div>
        )}

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#101010] border border-[#D4AF37]/30 px-4 py-3 text-xs">
            <div>
              <div className="font-semibold text-white">{OWNER_ADMIN_EMAIL}</div>
              <div className="text-[#D4AF37] text-[11px]">{t.ownerTag}</div>
            </div>
            <span className="text-[11px] text-emerald-400 font-semibold">Owner</span>
          </div>

          {admins.map((adm) => (
            <div
              key={adm.uid}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#101010] border border-white/10 px-4 py-3 text-xs"
            >
              <div className="min-w-0">
                <div className="font-semibold text-white truncate">
                  {adm.displayName} ({adm.email})
                </div>
                <div className="font-mono-num text-[11px] text-[#BDBDBD] truncate">UID: {adm.uid}</div>
              </div>
              <button
                type="button"
                onClick={() => void handleRemoveAdmin(adm)}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-[#1C1C1C] border border-white/10 flex items-center justify-center text-[#BDBDBD] hover:text-[#E53935] cursor-pointer"
                aria-label="Revoke admin"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddAdmin} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-white/10">
          <input
            required
            dir="ltr"
            value={newAdminUid}
            onChange={(e) => setNewAdminUid(e.target.value)}
            placeholder={t.uidPlaceholder}
            className="min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white font-mono-num"
          />
          <input
            required
            type="email"
            dir="ltr"
            value={newAdminEmail}
            onChange={(e) => setNewAdminEmail(e.target.value)}
            placeholder={t.emailPlaceholder}
            className="min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white"
          />
          <input
            value={newAdminName}
            onChange={(e) => setNewAdminName(e.target.value)}
            placeholder={t.displayNamePlaceholder}
            className="min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white"
          />
          <button
            type="submit"
            disabled={savingAdmin}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#D4AF37] hover:bg-[#c49f2d] text-black text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>{t.authorizeBtn}</span>
          </button>
        </form>
      </section>
    </div>
  );
};


