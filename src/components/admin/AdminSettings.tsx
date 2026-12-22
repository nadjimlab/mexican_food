import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Plus, RotateCcw, Save, Shield, Trash2, Upload } from 'lucide-react';
import { DEFAULT_SETTINGS } from '../../data/demoSeed';
import { ADMIN_STRINGS } from '../../i18n/adminTranslations';
import {
  addAdminUser,
  listAdmins,
  removeAdminUser,
  saveSettings,
  uploadImageAsset,
} from '../../services/firestoreService';
import type { AdminUser, Language, RestaurantSettings } from '../../types/restaurant';

interface AdminSettingsProps {
  settings: RestaurantSettings;
  lang: Language;
  user: User;
  isSeeded: boolean;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({ settings, lang, user }) => {
  const t = ADMIN_STRINGS[lang].settings;
  const [form, setForm] = useState<RestaurantSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  useEffect(() => {
    listAdmins().then(setAdmins).catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    setErr(null);
    try {
      const { id: _id, updatedAt: _u, seededAt: _s, ...payload } = form;
      await saveSettings(payload, user);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Failed to save settings');
    } finally {
      setSaving(false);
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
    await addAdminUser(
      {
        uid: newAdminUid.trim(),
        email: newAdminEmail.trim(),
        displayName: newAdminName.trim() || 'Manager',
        role: 'manager',
      },
      user,
    );
    setNewAdminUid('');
    setNewAdminEmail('');
    setNewAdminName('');
    setAdmins(await listAdmins());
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
          <div>
            <label className="block text-xs text-[#D4AF37] font-semibold mb-1">
              {t.whatsappLabel}
            </label>
            <input
              dir="ltr"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="213XXXXXXXXX"
              className="w-full min-h-[44px] rounded-xl bg-[#101010] border border-[#D4AF37]/40 px-3.5 text-sm text-white font-mono-num"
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

        {/* Delivery & Channels */}
        <div className="grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-[#BDBDBD] mb-1">{t.deliveryFee}</label>
            <input
              type="number"
              min={0}
              value={form.deliveryFee}
              onChange={(e) => setForm({ ...form, deliveryFee: Number(e.target.value) })}
              className="w-full min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-sm text-white font-mono-num"
            />
          </div>
          <div>
            <label className="block text-xs text-[#BDBDBD] mb-1">{t.freeDeliveryOver}</label>
            <input
              type="number"
              min={0}
              value={form.freeDeliveryThreshold}
              onChange={(e) => setForm({ ...form, freeDeliveryThreshold: Number(e.target.value) })}
              className="w-full min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-sm text-white font-mono-num"
            />
          </div>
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

        {/* Social Links */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            dir="ltr"
            value={form.instagramUrl}
            onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
            placeholder="Instagram URL"
            className="min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white"
          />
          <input
            dir="ltr"
            value={form.facebookUrl}
            onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
            placeholder="Facebook URL"
            className="min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white"
          />
          <input
            dir="ltr"
            value={form.tiktokUrl}
            onChange={(e) => setForm({ ...form, tiktokUrl: e.target.value })}
            placeholder="TikTok URL"
            className="min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white"
          />
        </div>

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

        {/* Toggles */}
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#BDBDBD]">
          <label className="inline-flex items-center gap-2 min-h-[44px] cursor-pointer">
            <input
              type="checkbox"
              checked={form.dineInEnabled}
              onChange={(e) => setForm({ ...form, dineInEnabled: e.target.checked })}
              className="w-4 h-4"
            />
            <span>{t.dineInOrdering}</span>
          </label>
          <label className="inline-flex items-center gap-2 min-h-[44px] cursor-pointer">
            <input
              type="checkbox"
              checked={form.takeawayEnabled}
              onChange={(e) => setForm({ ...form, takeawayEnabled: e.target.checked })}
              className="w-4 h-4"
            />
            <span>{t.takeawayOrdering}</span>
          </label>
          <label className="inline-flex items-center gap-2 min-h-[44px] cursor-pointer">
            <input
              type="checkbox"
              checked={form.deliveryEnabled}
              onChange={(e) => setForm({ ...form, deliveryEnabled: e.target.checked })}
              className="w-4 h-4"
            />
            <span>{t.deliveryOrdering}</span>
          </label>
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

      {/* Authorized Staff Admins */}
      <div className="rounded-2xl bg-[#1C1C1C] border border-white/10 p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#D4AF37] shrink-0" />
          <h3 className="text-base font-bold text-white">{t.adminsTitle}</h3>
        </div>
        <p className="text-xs text-[#BDBDBD] prose-measure">{t.adminsSubtitle}</p>

        <form onSubmit={handleAddAdmin} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            required
            dir="ltr"
            value={newAdminUid}
            onChange={(e) => setNewAdminUid(e.target.value)}
            placeholder={t.uidPlaceholder}
            className="min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white"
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
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#D4AF37] text-black text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" /> {t.authorizeBtn}
          </button>
        </form>

        <div className="divide-y divide-white/8">
          {admins.map((adm) => (
            <div key={adm.uid} className="py-2.5 flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0 break-words">
                <span className="font-semibold text-white">{adm.displayName}</span> ·{' '}
                <span className="text-[#BDBDBD]">{adm.email}</span>{' '}
                <span className="font-mono-num text-[#D4AF37] break-all">({adm.uid})</span>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await removeAdminUser(adm.uid, adm.email, user);
                  setAdmins(await listAdmins());
                }}
                className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#BDBDBD] hover:text-[#E53935] shrink-0 cursor-pointer"
                aria-label="Remove admin"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
