'use client';

import React, { useState, useEffect } from 'react';
import { Clock, Edit, Trash2, X } from 'lucide-react';
import { toPhnomPenhDateTimeLocal, fromPhnomPenhDateTimeLocal } from '@/lib/i18n';
import ExportButtons from '@/components/dashboard/ExportButtons';
import MobileFloatingAddButton from '@/components/dashboard/MobileFloatingAddButton';
import {
  exportTableToExcel,
  exportTableToPdf,
  type ExportColumn,
} from '@/lib/exportUtils';

interface CeremonyEvent {
  id: string;
  titleKm: string;
  titleEn: string;
  descriptionKm?: string | null;
  descriptionEn?: string | null;
  startAt: string;
  sortOrder: number;
}

export default function AdminEventsPage() {
  const [weddingId, setWeddingId] = useState('');
  const [events, setEvents] = useState<CeremonyEvent[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CeremonyEvent | null>(null);
  const [titleKm, setTitleKm] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [descriptionKm, setDescriptionKm] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [startAt, setStartAt] = useState('2026-12-26T08:00');
  const [sortOrder, setSortOrder] = useState(1);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function init() {
      const wRes = await fetch('/api/weddings');
      const wData = await wRes.json();
      const firstWedding = wData.weddings?.[0];
      if (firstWedding?.id) {
        setWeddingId(firstWedding.id);
        fetchEvents(firstWedding.id);
      } else {
        setLoading(false);
      }
    }
    init();
  }, []);

  async function fetchEvents(id: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/weddings/${id}/events`);
      const data = await res.json();
      setEvents(data.events || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleOpenAdd = () => {
    setEditingEvent(null);
    setTitleKm('');
    setTitleEn('');
    setDescriptionKm('');
    setDescriptionEn('');
    setStartAt('2026-12-26T08:00');
    setSortOrder(events.length + 1);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (ev: CeremonyEvent) => {
    setEditingEvent(ev);
    setTitleKm(ev.titleKm);
    setTitleEn(ev.titleEn);
    setDescriptionKm(ev.descriptionKm || '');
    setDescriptionEn(ev.descriptionEn || '');
    setStartAt(toPhnomPenhDateTimeLocal(ev.startAt));
    setSortOrder(ev.sortOrder || 1);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingEvent) {
        await fetch(`/api/weddings/${weddingId}/events`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingEvent.id,
            titleKm,
            titleEn,
            descriptionKm,
            descriptionEn,
            startAt: fromPhnomPenhDateTimeLocal(startAt),
            sortOrder,
          }),
        });
      } else {
        await fetch(`/api/weddings/${weddingId}/events`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            titleKm,
            titleEn,
            descriptionKm,
            descriptionEn,
            startAt: fromPhnomPenhDateTimeLocal(startAt),
            sortOrder,
          }),
        });
      }

      setIsModalOpen(false);
      fetchEvents(weddingId);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (eventId: string, title: string) => {
    if (!confirm(`លុបកម្មវិធី "${title}"?`)) return;
    try {
      await fetch(`/api/weddings/${weddingId}/events?eventId=${eventId}`, {
        method: 'DELETE',
      });
      fetchEvents(weddingId);
    } catch (err) {
      console.error(err);
    }
  };

  const eventExportColumns: ExportColumn<CeremonyEvent>[] = [
    { header: 'លំដាប់ (#)', accessor: (ev) => ev.sortOrder, align: 'center' },
    {
      header: 'ពេលវេលា (Time)',
      accessor: (ev) =>
        new Date(ev.startAt).toLocaleString('en-US', {
          dateStyle: 'medium',
          timeStyle: 'short',
        }),
    },
    { header: 'កម្មវិធីខ្មែរ (Title KM)', accessor: (ev) => ev.titleKm },
    { header: 'កម្មវិធីអង់គ្លេស (Title EN)', accessor: (ev) => ev.titleEn },
    { header: 'ការពិពណ៌នាខ្មែរ (Desc KM)', accessor: (ev) => ev.descriptionKm || '' },
    { header: 'ការពិពណ៌នាអង់គ្លេស (Desc EN)', accessor: (ev) => ev.descriptionEn || '' },
  ];

  const handleExportEventsExcel = () => {
    exportTableToExcel({
      filename: 'wedding-ceremony-schedule',
      sheetName: 'Ceremony Events',
      columns: eventExportColumns,
      rows: events,
    });
  };

  const handleExportEventsPdf = () => {
    exportTableToPdf({
      filename: 'wedding-ceremony-schedule',
      title: 'កាលវិភាគពិធីមង្គលការ (Ceremony Events Schedule)',
      subtitle: 'លំដាប់លំដោយកម្មវិធី និងពេលវេលា',
      orientation: 'landscape',
      summary: [{ label: 'ចំនួនកម្មវិធីសរុប (Events)', value: `${events.length}` }],
      columns: eventExportColumns,
      rows: events,
    });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-bold font-khmer text-stone-900">
            កាលវិភាគពិធីមង្គលការ (Ceremony Events)
          </h1>
          <p className="text-xs text-stone-500 font-khmer mt-0.5">
            រៀបចំពិធីតាមលំដាប់លំដោយ ពេលវេលា និងការពិពណ៌នា
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ExportButtons
            onExportExcel={handleExportEventsExcel}
            onExportPdf={handleExportEventsPdf}
            disabled={loading || events.length === 0}
          />
          <MobileFloatingAddButton
            onClick={handleOpenAdd}
            label="បន្ថែមពិធី (Add Event)"
          />
        </div>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="py-10 text-center text-xs text-stone-400 font-khmer">កំពុងផ្ទុកកាលវិភាគ...</div>
        ) : events.map((ev) => {
          const start = new Date(ev.startAt);
          const timeStr = start.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
          });

          return (
            <div
              key={ev.id}
              className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-[#8c1d40] font-bold font-mono text-center min-w-[75px]">
                  <Clock className="w-4 h-4 mx-auto mb-1 text-[#d4af37]" />
                  <span className="text-xs">{timeStr}</span>
                </div>
                <div>
                  <h3 className="text-base font-bold font-khmer text-stone-900">
                    {ev.titleKm}
                  </h3>
                  <p className="text-xs text-stone-500">{ev.titleEn}</p>
                  <p className="text-xs font-khmer text-stone-600 mt-2 leading-relaxed">
                    {ev.descriptionKm}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(ev)}
                  className="p-2 rounded-lg border border-stone-200 hover:border-blue-500 text-blue-600 transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(ev.id, ev.titleKm)}
                  className="p-2 rounded-lg border border-stone-200 hover:border-rose-500 text-rose-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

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
              {editingEvent ? 'កែប្រែកម្មវិធីពិធី' : 'បន្ថែមពិធីថ្មី (Add Ceremony)'}
            </h2>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                  ចំណងជើងពិធី (Khmer Title) *
                </label>
                <input
                  type="text"
                  required
                  value={titleKm}
                  onChange={(e) => setTitleKm(e.target.value)}
                  placeholder="ឧ. ពិធីសូត្រមន្តចំរើនព្រះបរិត្ត"
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                  English Title
                </label>
                <input
                  type="text"
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  placeholder="e.g. Monk Blessing Ceremony"
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                    ពេលវេលាចាប់ផ្តើម *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={startAt}
                    onChange={(e) => setStartAt(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs font-mono outline-none focus:border-[#d4af37]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                    លំដាប់លំដោយ (Order)
                  </label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs font-mono outline-none focus:border-[#d4af37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                  ការពិពណ៌នាពិធី (Khmer Description)
                </label>
                <textarea
                  rows={3}
                  value={descriptionKm}
                  onChange={(e) => setDescriptionKm(e.target.value)}
                  placeholder="ការពិពណ៌នាសង្ខេបអំពីពិធី..."
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37] resize-none"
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
                  disabled={saving}
                  className="px-5 py-2 rounded-xl text-xs font-khmer font-bold bg-[#8c1d40] text-white hover:bg-[#731734] transition-colors disabled:opacity-50"
                >
                  {saving ? 'កំពុងរក្សាទុក...' : 'រក្សាទុក (Save)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
