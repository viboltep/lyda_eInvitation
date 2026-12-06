'use client';

import React, { useState, useEffect } from 'react';
import { Save, CheckCircle2, Music, QrCode, Palette, UploadCloud } from 'lucide-react';
import { toPhnomPenhDateTimeLocal, fromPhnomPenhDateTimeLocal } from '@/lib/i18n';

const THEME_OPTIONS = [
  { key: 'khmer-gold', label: 'Traditional Khmer Gold', swatch: '#D4AF37' },
  { key: 'luxury-champagne', label: 'Luxury Champagne & White', swatch: '#E8D5B5' },
  { key: 'romantic-floral', label: 'Enchanted Romantic Floral', swatch: '#C86D7E' },
  { key: 'emerald-khmer', label: 'Royal Emerald & Gold', swatch: '#097969' },
  { key: 'minimal-modern', label: 'Clean Minimal Modern', swatch: '#2B2D42' },
  { key: 'red-gold', label: 'Auspicious Red & Gold', swatch: '#A11D33' },
];

export default function AdminSettingsPage() {
  const [weddingId, setWeddingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);

  // Form fields
  const [title, setTitle] = useState('');
  const [brideNameKm, setBrideNameKm] = useState('');
  const [brideNameEn, setBrideNameEn] = useState('');
  const [groomNameKm, setGroomNameKm] = useState('');
  const [groomNameEn, setGroomNameEn] = useState('');
  const [brideParentsKm, setBrideParentsKm] = useState('');
  const [brideParentsEn, setBrideParentsEn] = useState('');
  const [groomParentsKm, setGroomParentsKm] = useState('');
  const [groomParentsEn, setGroomParentsEn] = useState('');
  const [weddingDate, setWeddingDate] = useState('');
  const [publicationStatus, setPublicationStatus] = useState('PUBLISHED');

  // Theme config
  const [templateKey, setTemplateKey] = useState('khmer-gold');
  const [enablePetals, setEnablePetals] = useState(true);

  // Music config
  const [musicTitle, setMusicTitle] = useState('');
  const [musicSrc, setMusicSrc] = useState('');

  // ABA KHQR
  const [abaKhr, setAbaKhr] = useState('');
  const [abaUsd, setAbaUsd] = useState('');
  const [abaName, setAbaName] = useState('');
  const [abaDeeplink, setAbaDeeplink] = useState('');

  useEffect(() => {
    async function init() {
      try {
        const wRes = await fetch('/api/weddings');
        const wData = await wRes.json();
        const w = wData.weddings?.[0];
        if (w?.id) {
          setWeddingId(w.id);
          setTitle(w.title || '');
          setBrideNameKm(w.brideNameKm || '');
          setBrideNameEn(w.brideNameEn || '');
          setGroomNameKm(w.groomNameKm || '');
          setGroomNameEn(w.groomNameEn || '');
          setBrideParentsKm(w.brideParentsKm || '');
          setBrideParentsEn(w.brideParentsEn || '');
          setGroomParentsKm(w.groomParentsKm || '');
          setGroomParentsEn(w.groomParentsEn || '');
          setWeddingDate(toPhnomPenhDateTimeLocal(w.weddingDate));
          setPublicationStatus(w.publicationStatus || 'PUBLISHED');

          setTemplateKey(w.themeConfig?.templateKey || 'khmer-gold');
          setEnablePetals(w.themeConfig?.enablePetals !== false);

          setMusicTitle(w.musicConfig?.title || '');
          setMusicSrc(w.musicConfig?.src || '');

          setAbaKhr(w.settings?.abaKhqr?.khrAccount || '019 809 376');
          setAbaUsd(w.settings?.abaKhqr?.usdAccount || '019 809 380');
          setAbaName(w.settings?.abaKhqr?.accountName || 'LYDA SAM');
          setAbaDeeplink(w.settings?.abaKhqr?.deeplink || 'https://pay.ababank.com/oRF8/bvwe4bmz');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !weddingId) return;
    setUploadingAudio(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(`/api/weddings/${weddingId}/media/upload`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setMusicSrc(data.url);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploadingAudio(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weddingId) return;
    setSaving(true);
    setSavedSuccess(false);

    try {
      const res = await fetch(`/api/weddings/${weddingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          brideNameKm,
          brideNameEn,
          groomNameKm,
          groomNameEn,
          brideParentsKm,
          brideParentsEn,
          groomParentsKm,
          groomParentsEn,
          weddingDate: fromPhnomPenhDateTimeLocal(weddingDate),
          publicationStatus,
          themeConfig: {
            templateKey,
            enablePetals,
          },
          musicConfig: {
            title: musicTitle,
            src: musicSrc,
          },
          settings: {
            abaKhqr: {
              accountName: abaName,
              khrAccount: abaKhr,
              usdAccount: abaUsd,
              deeplink: abaDeeplink,
            },
          },
        }),
      });

      if (res.ok) {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-bold font-khmer text-stone-900">
            ការកំណត់ទូទៅ (Wedding Profile &amp; Settings)
          </h1>
          <p className="text-xs text-stone-500 font-khmer mt-0.5">
            ព័ត៌មានគូស្វាមីភរិយា មាតាបិតា ពេលវេលា រចនាប័ទ្ម និងតន្ត្រី
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-1.5 text-xs font-bold font-khmer text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4" />
            <span>បានរក្សាទុករួចរាល់!</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Basic Title & Couple Names */}
        <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold font-khmer text-stone-900 flex items-center gap-2">
              <span>ព័ត៌មានកូនកំលោះ និងកូនក្រមុំ</span>
            </h3>

            <select
              value={publicationStatus}
              onChange={(e) => setPublicationStatus(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-khmer font-semibold bg-stone-50 outline-none focus:border-[#d4af37]"
            >
              <option value="PUBLISHED">Published (ផ្សព្វផ្សាយ)</option>
              <option value="DRAFT">Draft (សេចក្តីព្រាង)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
              ចំណងជើងកម្មវិធី (Wedding Title)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                ឈ្មោះកូនកំលោះជាភាសាខ្មែរ *
              </label>
              <input
                type="text"
                value={groomNameKm}
                onChange={(e) => setGroomNameKm(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                ឈ្មោះកូនកំលោះជាភាសាអង់គ្លេស
              </label>
              <input
                type="text"
                value={groomNameEn}
                onChange={(e) => setGroomNameEn(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                ឈ្មោះកូនក្រមុំជាភាសាខ្មែរ *
              </label>
              <input
                type="text"
                value={brideNameKm}
                onChange={(e) => setBrideNameKm(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                ឈ្មោះកូនក្រមុំជាភាសាអង់គ្លេស
              </label>
              <input
                type="text"
                value={brideNameEn}
                onChange={(e) => setBrideNameEn(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>
        </div>

        {/* Parents Information */}
        <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
          <h3 className="text-base font-bold font-khmer text-stone-900">
            មាតាបិតាទាំងសងខាង
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                មាតាបិតាខាងប្រុស (Khmer)
              </label>
              <input
                type="text"
                value={groomParentsKm}
                onChange={(e) => setGroomParentsKm(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                Groom Parents (English)
              </label>
              <input
                type="text"
                value={groomParentsEn}
                onChange={(e) => setGroomParentsEn(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                មាតាបិតាខាងស្រី (Khmer)
              </label>
              <input
                type="text"
                value={brideParentsKm}
                onChange={(e) => setBrideParentsKm(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                Bride Parents (English)
              </label>
              <input
                type="text"
                value={brideParentsEn}
                onChange={(e) => setBrideParentsEn(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
              កាលបរិច្ឆេទ និងពេលវេលាអាពាហ៍ពិពាហ៍ (Cambodia Time, UTC+7)
            </label>
            <input
              type="datetime-local"
              value={weddingDate}
              onChange={(e) => setWeddingDate(e.target.value)}
              className="w-full sm:w-72 px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-mono outline-none focus:border-[#d4af37]"
            />
          </div>
        </div>

        {/* Theme & Visual Effects */}
        <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
          <h3 className="text-base font-bold font-khmer text-stone-900 flex items-center gap-2">
            <Palette className="w-4 h-4 text-[#8c1d40]" />
            <span>រចនាប័ទ្មសំបុត្រ និងចលនា (Invitation Theme &amp; Effects)</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {THEME_OPTIONS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTemplateKey(t.key)}
                className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  templateKey === t.key
                    ? 'border-[#8c1d40] bg-[#8c1d40]/5 ring-2 ring-[#8c1d40]/20'
                    : 'border-stone-200 hover:border-[#d4af37]'
                }`}
              >
                <span
                  className="w-6 h-6 rounded-full shrink-0 border border-black/10"
                  style={{ backgroundColor: t.swatch }}
                />
                <span className="text-xs font-semibold text-stone-800 truncate">{t.label}</span>
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2.5 text-xs font-khmer text-stone-700 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={enablePetals}
              onChange={(e) => setEnablePetals(e.target.checked)}
              className="w-4 h-4 accent-[#8c1d40] rounded"
            />
            <span>បង្ហាញចលនាផ្ការោយលើទំព័រសំបុត្រ (Enable floating petals animation)</span>
          </label>
        </div>

        {/* Music & Audio */}
        <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold font-khmer text-stone-900 flex items-center gap-2">
              <Music className="w-4 h-4 text-[#8c1d40]" />
              <span>តន្ត្រីផ្ទៃខាងក្រោយ (Background Wedding Music)</span>
            </h3>

            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-khmer text-stone-700 hover:bg-stone-50 cursor-pointer">
              <UploadCloud className="w-3.5 h-3.5 text-[#8c1d40]" />
              <span>{uploadingAudio ? 'កំពុងផ្ទុក...' : 'ផ្ទុកឡើង MP3'}</span>
              <input
                type="file"
                accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg"
                onChange={handleAudioUpload}
                disabled={uploadingAudio}
                className="hidden"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                ចំណងជើងបទចម្រៀង (Song Title)
              </label>
              <input
                type="text"
                value={musicTitle}
                onChange={(e) => setMusicTitle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                URL ឯកសារសំឡេង (Audio Path)
              </label>
              <input
                type="text"
                value={musicSrc}
                onChange={(e) => setMusicSrc(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-mono outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>
        </div>

        {/* ABA KHQR Settings */}
        <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
          <h3 className="text-base font-bold font-khmer text-stone-900 flex items-center gap-2">
            <QrCode className="w-4 h-4 text-[#d4af37]" />
            <span>គណនីចងដៃ ABA Bank KHQR</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                ឈ្មោះម្ចាស់គណនី (Account Name)
              </label>
              <input
                type="text"
                value={abaName}
                onChange={(e) => setAbaName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-mono outline-none focus:border-[#d4af37]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                លេខគណនី KHR (ប្រាក់រៀល)
              </label>
              <input
                type="text"
                value={abaKhr}
                onChange={(e) => setAbaKhr(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-mono outline-none focus:border-[#d4af37]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                លេខគណនី USD (ប្រាក់ដុល្លារ)
              </label>
              <input
                type="text"
                value={abaUsd}
                onChange={(e) => setAbaUsd(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-mono outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
              ABA Pay Deeplink URL
            </label>
            <input
              type="url"
              value={abaDeeplink}
              onChange={(e) => setAbaDeeplink(e.target.value)}
              placeholder="https://pay.ababank.com/..."
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-mono outline-none focus:border-[#d4af37]"
            />
          </div>
        </div>

        {/* Save CTA */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3 rounded-2xl font-khmer font-bold text-stone-900 bg-gradient-to-r from-[#ffd700] via-[#d4af37] to-[#e6ca65] hover:from-[#ffe043] transition-all flex items-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'កំពុងរក្សាទុក...' : 'រក្សាទុកការកែប្រែ (Save Settings)'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
