'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { resolveMediaUrl } from '@/lib/media';
import { Trash2, X, UploadCloud } from 'lucide-react';
import MobileFloatingAddButton from '@/components/dashboard/MobileFloatingAddButton';

interface MediaItem {
  id: string;
  url: string;
  altTextKm?: string | null;
  altTextEn?: string | null;
  sortOrder: number;
}

export default function AdminGalleryPage() {
  const [weddingId, setWeddingId] = useState('');
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [newAltKm, setNewAltKm] = useState('');
  const [newAltEn, setNewAltEn] = useState('');
  const [newSort, setNewSort] = useState(1);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    async function init() {
      try {
        const wRes = await fetch('/api/weddings');
        const wData = await wRes.json();
        const firstWedding = wData.weddings?.[0];
        if (firstWedding?.id) {
          setWeddingId(firstWedding.id);
          await fetchGallery(firstWedding.id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  async function fetchGallery(id: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/weddings/${id}/gallery`);
      const data = await res.json();
      setMedia(data.media || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !weddingId) return;
    setUploading(true);
    setUploadError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(`/api/weddings/${weddingId}/media/upload`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Upload failed');
      }
      setNewUrl(data.url);
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleAddMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl || !weddingId) return;
    setSaving(true);
    try {
      await fetch(`/api/weddings/${weddingId}/gallery`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: newUrl,
          altTextKm: newAltKm,
          altTextEn: newAltEn,
          sortOrder: newSort,
        }),
      });

      setIsModalOpen(false);
      setNewUrl('');
      setNewAltKm('');
      setNewAltEn('');
      setUploadError('');
      await fetchGallery(weddingId);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMedia = async (mediaId: string) => {
    if (!confirm('តើអ្នកចង់លុបរូបថតនេះចេញពីកម្រងរូបភាពមែនទេ?')) return;
    try {
      await fetch(`/api/weddings/${weddingId}/gallery?mediaId=${mediaId}`, {
        method: 'DELETE',
      });
      await fetchGallery(weddingId);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-bold font-khmer text-stone-900">
            កម្រងរូបភាពអនុស្សាវរីយ៍ (Pre-Wedding Gallery)
          </h1>
          <p className="text-xs text-stone-500 font-khmer mt-0.5">
            គ្រប់គ្រងរូបថត ផ្ទុកឡើងឯកសារ រៀបចំលំដាប់លំដោយ និងអត្ថបទបរិយាយ
          </p>
        </div>

        <MobileFloatingAddButton
          onClick={() => {
            setNewSort(media.length + 1);
            setUploadError('');
            setIsModalOpen(true);
          }}
          label="បន្ថែមរូបថត (Add Photo)"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[30vh]">
          <div className="w-8 h-8 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {media.map((item) => (
            <div
              key={item.id}
              className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-stone-100 border border-stone-200 shadow-xs hover:shadow-md transition-all"
            >
              <Image
                src={resolveMediaUrl(item.url)}
                alt={item.altTextKm || 'រូបថត'}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-end text-white">
                <p className="text-xs font-khmer font-bold truncate">
                  {item.altTextKm || 'គ្មានចំណងជើង'}
                </p>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/20">
                  <span className="text-[10px] font-mono">#{item.sortOrder}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteMedia(item.id)}
                    className="p-1 rounded-md bg-rose-600/80 hover:bg-rose-600 text-white transition-colors cursor-pointer"
                    title="Delete Photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-200 relative animate-in fade-in zoom-in-95">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-stone-100 text-stone-400"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold font-khmer text-stone-900 mb-4">
              បន្ថែមរូបថតក្នុង Gallery
            </h2>

            <form onSubmit={handleAddMedia} className="space-y-4">
              {/* Direct Image File Upload */}
              <div>
                <label className="block text-xs font-medium font-khmer text-stone-700 mb-1.5">
                  ផ្ទុកឡើងរូបភាពពីម៉ាស៊ីន (Upload Image File)
                </label>
                <label className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl border-2 border-dashed border-stone-300 hover:border-[#d4af37] text-xs font-khmer text-stone-600 cursor-pointer transition-colors bg-stone-50">
                  <UploadCloud className="w-4 h-4 text-[#8c1d40]" />
                  <span>{uploading ? 'កំពុងផ្ទុកឡើង...' : 'ជ្រើសរើសរូបភាព (JPG, PNG, WEBP)'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
                {uploadError && (
                  <p className="text-xs text-rose-600 font-khmer mt-1">{uploadError}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                  ឬបញ្ចូល URL រូបភាព (Image URL or Path) *
                </label>
                <input
                  type="text"
                  required
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="/images/wedding/IMG_3382.JPG"
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-mono outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                  ចំណងជើងជាភាសាខ្មែរ (Khmer Alt / Caption)
                </label>
                <input
                  type="text"
                  value={newAltKm}
                  onChange={(e) => setNewAltKm(e.target.value)}
                  placeholder="រូបថតគូស្នេហ៍ក្នុងឈុតប្រពៃណី..."
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                  English Caption
                </label>
                <input
                  type="text"
                  value={newAltEn}
                  onChange={(e) => setNewAltEn(e.target.value)}
                  placeholder="Couple pre-wedding portrait..."
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                  លំដាប់បង្ហាញ (Sort Order)
                </label>
                <input
                  type="number"
                  value={newSort}
                  onChange={(e) => setNewSort(parseInt(e.target.value, 10) || 1)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm font-mono outline-none focus:border-[#d4af37]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-khmer font-medium text-stone-600 hover:bg-stone-100"
                >
                  បោះបង់
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="px-5 py-2 rounded-xl text-xs font-khmer font-bold bg-[#8c1d40] text-white hover:bg-[#731734] transition-colors disabled:opacity-50"
                >
                  {saving ? 'កំពុងបញ្ចូល...' : 'បញ្ចូលរូបថត'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
