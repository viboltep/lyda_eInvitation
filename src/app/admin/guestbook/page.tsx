'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MessageSquareHeart, Search, Trash2, Heart, RefreshCw } from 'lucide-react';
import ExportButtons from '@/components/dashboard/ExportButtons';
import {
  exportTableToExcel,
  exportTableToPdf,
  type ExportColumn,
} from '@/lib/exportUtils';

interface WishItem {
  id: string;
  guestName: string;
  message: string;
  relationship?: string | null;
  createdAt: string;
}

export default function AdminGuestbookPage() {
  const [weddingId, setWeddingId] = useState('');
  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [relationshipFilter, setRelationshipFilter] = useState('');

  const fetchWishes = useCallback(async (id: string, q = '', rel = '') => {
    setLoading(true);
    try {
      const url = new URL(`/api/weddings/${id}/guestbook`, window.location.origin);
      if (q) url.searchParams.set('q', q);
      if (rel) url.searchParams.set('relationship', rel);
      const res = await fetch(url.toString());
      if (res.ok) {
        const data = await res.json();
        setWishes(data.wishes || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    async function init() {
      try {
        const wRes = await fetch('/api/weddings');
        const wData = await wRes.json();
        const firstWedding = wData.weddings?.[0];
        if (firstWedding?.id) {
          setWeddingId(firstWedding.id);
          await fetchWishes(firstWedding.id);
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    }
    init();
  }, [fetchWishes]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (weddingId) fetchWishes(weddingId, searchQuery, relationshipFilter);
  };

  const handleDelete = async (wishId: string, guestName: string) => {
    if (!confirm(`តើអ្នកចង់លុបពាក្យជូនពររបស់ "${guestName}" មែនទេ?`)) return;
    try {
      const res = await fetch(`/api/weddings/${weddingId}/guestbook?wishId=${wishId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setWishes((prev) => prev.filter((w) => w.id !== wishId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const wishExportColumns: ExportColumn<WishItem>[] = [
    { header: '#', accessor: (_w, idx) => idx + 1, align: 'center' },
    { header: 'ឈ្មោះភ្ញៀវ (Guest Name)', accessor: (w) => w.guestName },
    { header: 'ទំនាក់ទំនង (Relationship)', accessor: (w) => w.relationship || '' },
    { header: 'ពាក្យជូនពរ (Message)', accessor: (w) => w.message },
    {
      header: 'កាលបរិច្ឆេទ (Date)',
      accessor: (w) =>
        new Date(w.createdAt).toLocaleString('en-US', {
          dateStyle: 'medium',
          timeStyle: 'short',
        }),
    },
  ];

  const handleExportWishesExcel = () => {
    exportTableToExcel({
      filename: 'wedding-blessings',
      sheetName: 'Blessings',
      columns: wishExportColumns,
      rows: wishes,
    });
  };

  const handleExportWishesPdf = () => {
    exportTableToPdf({
      filename: 'wedding-blessings',
      title: 'សៀវភៅពាក្យជូនពរ (Wishes & Blessings)',
      subtitle: 'ពាក្យជូនពរសរុបពីភ្ញៀវកិត្តិយស',
      orientation: 'portrait',
      summary: [{ label: 'ចំនួនពាក្យជូនពរសរុប', value: `${wishes.length} សារ` }],
      columns: wishExportColumns,
      rows: wishes,
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-bold font-khmer text-stone-900 flex items-center gap-2">
            <MessageSquareHeart className="w-6 h-6 text-[#8c1d40]" />
            <span>សៀវភៅពាក្យជូនពរ (Wishes &amp; Blessings)</span>
          </h1>
          <p className="text-xs text-stone-500 font-khmer mt-0.5">
            ពាក្យជូនពរសរុបពីភ្ញៀវកិត្តិយស: {wishes.length} សារ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ExportButtons
            onExportExcel={handleExportWishesExcel}
            onExportPdf={handleExportWishesPdf}
            disabled={loading || wishes.length === 0}
          />
          <button
            type="button"
            onClick={() => weddingId && fetchWishes(weddingId, searchQuery, relationshipFilter)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-khmer font-medium bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 shadow-xs cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>ផ្ទុកឡើងវិញ (Refresh)</span>
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <form
        onSubmit={handleSearch}
        className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs flex flex-wrap items-center gap-3"
      >
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ស្វែងរកតាមឈ្មោះភ្ញៀវ ឬខ្លឹមសារពាក្យជូនពរ..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 text-xs sm:text-sm font-khmer outline-none focus:border-[#d4af37]"
          />
        </div>

        <select
          value={relationshipFilter}
          onChange={(e) => {
            const val = e.target.value;
            setRelationshipFilter(val);
            if (weddingId) fetchWishes(weddingId, searchQuery, val);
          }}
          className="px-3 py-2 rounded-xl border border-stone-200 text-xs sm:text-sm font-khmer bg-white outline-none focus:border-[#d4af37]"
        >
          <option value="">គ្រប់ប្រភេទ (All)</option>
          <option value="Family">គ្រួសារ (Family)</option>
          <option value="Friend">មិត្តភក្តិ (Friend)</option>
          <option value="Close Friend">មិត្តភក្តិជិតស្និទ្ធ (Close Friend)</option>
          <option value="Colleague">សហការី (Colleague)</option>
          <option value="VIP">ភ្ញៀវកិត្តិយស (VIP)</option>
          <option value="Guest RSVP">ពីទម្រង់ RSVP (Guest RSVP)</option>
        </select>

        <button
          type="submit"
          className="px-4 py-2 rounded-xl text-xs font-khmer font-bold bg-stone-900 text-white hover:bg-stone-800 transition-colors cursor-pointer"
        >
          ស្វែងរក
        </button>
      </form>

      {/* Wishes List */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[30vh]">
          <div className="w-8 h-8 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : wishes.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white border border-stone-200 text-center text-stone-400 font-khmer text-sm">
          មិនមានពាក្យជូនពរតាមលក្ខខណ្ឌនេះទេ
        </div>
      ) : (
        <div className="space-y-3">
          {wishes.map((wish) => {
            const dateStr = new Date(wish.createdAt).toLocaleString('en-US', {
              dateStyle: 'medium',
              timeStyle: 'short',
            });

            return (
              <div
                key={wish.id}
                className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs hover:shadow-sm transition-all flex items-start justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 font-bold text-sm font-khmer text-stone-900">
                      <Heart className="w-3.5 h-3.5 fill-[#d4af37] text-[#d4af37]" />
                      {wish.guestName}
                    </span>
                    {wish.relationship && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
                        {wish.relationship}
                      </span>
                    )}
                    <span className="text-[11px] text-stone-400 font-mono">
                      {dateStr}
                    </span>
                  </div>

                  <p className="text-sm font-khmer text-stone-700 leading-relaxed whitespace-pre-wrap break-words">
                    {wish.message}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(wish.id, wish.guestName)}
                  className="p-2 rounded-lg border border-stone-200 hover:border-rose-500 text-rose-600 transition-colors shrink-0 cursor-pointer"
                  title="Delete Wish"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

