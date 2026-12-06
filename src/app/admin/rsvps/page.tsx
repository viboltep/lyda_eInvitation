'use client';

import React, { useState, useEffect } from 'react';
import {
  Edit,
  X,
} from 'lucide-react';
import ExportButtons from '@/components/dashboard/ExportButtons';
import {
  exportTableToExcel,
  exportTableToPdf,
  type ExportColumn,
} from '@/lib/exportUtils';

interface RsvpItem {
  id: string;
  guestName: string;
  group: string;
  attendanceStatus: string;
  attendeeCount: number;
  mealPreference?: string | null;
  message?: string | null;
}

interface RsvpSummary {
  total: number;
  attending: number;
  declined: number;
  undecided: number;
  expectedAttendees: number;
}

export default function AdminRsvpPage() {
  const [weddingId, setWeddingId] = useState('');
  const [rsvps, setRsvps] = useState<RsvpItem[]>([]);
  const [summary, setSummary] = useState<RsvpSummary | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  // Edit modal
  const [editingRsvp, setEditingRsvp] = useState<RsvpItem | null>(null);
  const [editStatus, setEditStatus] = useState('ATTENDING');
  const [editCount, setEditCount] = useState(1);
  const [editMeal, setEditMeal] = useState('');
  const [editMessage, setEditMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function init() {
      const wRes = await fetch('/api/weddings');
      const wData = await wRes.json();
      const firstWedding = wData.weddings?.[0];
      if (firstWedding?.id) {
        setWeddingId(firstWedding.id);
        fetchRsvps(firstWedding.id, statusFilter);
      } else {
        setLoading(false);
      }
    }
    init();
  }, [statusFilter]);

  async function fetchRsvps(id: string, st = '') {
    setLoading(true);
    try {
      const url = new URL(`/api/weddings/${id}/rsvps`, window.location.origin);
      if (st) url.searchParams.set('status', st);
      const res = await fetch(url.toString());
      const data = await res.json();
      setRsvps(data.rsvps || []);
      setSummary(data.summary || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleOpenEdit = (rsvp: RsvpItem) => {
    setEditingRsvp(rsvp);
    setEditStatus(rsvp.attendanceStatus);
    setEditCount(rsvp.attendeeCount);
    setEditMeal(rsvp.mealPreference || '');
    setEditMessage(rsvp.message || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRsvp) return;
    setSaving(true);
    try {
      await fetch(`/api/weddings/${weddingId}/rsvps`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rsvpId: editingRsvp.id,
          attendanceStatus: editStatus,
          attendeeCount: editCount,
          mealPreference: editMeal,
          message: editMessage,
        }),
      });

      setEditingRsvp(null);
      fetchRsvps(weddingId, statusFilter);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const rsvpExportColumns: ExportColumn<RsvpItem>[] = [
    { header: '#', accessor: (_r, idx) => idx + 1, align: 'center' },
    { header: 'ឈ្មោះភ្ញៀវ (Guest Name)', accessor: (r) => r.guestName },
    { header: 'ក្រុម (Group)', accessor: (r) => r.group },
    { header: 'ស្ថានភាព (Status)', accessor: (r) => r.attendanceStatus },
    { header: 'ចំនួនភ្ញៀវ (Attendees)', accessor: (r) => r.attendeeCount, align: 'center' },
    { header: 'ម្ហូបអាហារ (Meal)', accessor: (r) => r.mealPreference || '' },
    { header: 'សារជូនពរ (Message)', accessor: (r) => r.message || '' },
  ];

  const handleExportRsvpsExcel = () => {
    exportTableToExcel({
      filename: 'wedding-rsvps',
      sheetName: 'RSVPs',
      columns: rsvpExportColumns,
      rows: rsvps,
    });
  };

  const handleExportRsvpsPdf = () => {
    exportTableToPdf({
      filename: 'wedding-rsvps',
      title: 'ការគ្រប់គ្រងការឆ្លើយតប (RSVP List)',
      subtitle: 'បញ្ជីការឆ្លើយតបពីភ្ញៀវកិត្តិយស',
      orientation: 'landscape',
      summary: [
        { label: 'ឆ្លើយតបសរុប (Total)', value: `${summary?.total ?? rsvps.length}` },
        { label: 'ចូលរួម (Attending)', value: `${summary?.attending ?? 0}` },
        { label: 'មិនចូលរួម (Declined)', value: `${summary?.declined ?? 0}` },
        { label: 'ភ្ញៀវរំពឹងទុក (Expected)', value: `${summary?.expectedAttendees ?? 0} នាក់` },
      ],
      columns: rsvpExportColumns,
      rows: rsvps,
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-bold font-khmer text-stone-900">
            ការគ្រប់គ្រងការឆ្លើយតប (RSVP Management)
          </h1>
          <p className="text-xs text-stone-500 font-khmer mt-0.5">
            ចំនួនឆ្លើយតបសរុប: {summary?.total || rsvps.length} • ចូលរួមជាក់ស្តែង: {summary?.expectedAttendees || 0} នាក់
          </p>
        </div>

        {/* Filter & Export buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <ExportButtons
            onExportExcel={handleExportRsvpsExcel}
            onExportPdf={handleExportRsvpsPdf}
            disabled={loading || rsvps.length === 0}
            compact
          />
          {['', 'ATTENDING', 'DECLINED', 'UNDECIDED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-khmer font-semibold transition-all cursor-pointer ${
                statusFilter === st
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              {st === '' && 'ទាំងអស់ (All)'}
              {st === 'ATTENDING' && `ចូលរួម (${summary?.attending || 0})`}
              {st === 'DECLINED' && `មិនចូលរួម (${summary?.declined || 0})`}
              {st === 'UNDECIDED' && `មិនទាន់ច្បាស់ (${summary?.undecided || 0})`}
            </button>
          ))}
        </div>
      </div>

      {/* RSVP Table */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-stone-100 font-khmer">
          {loading ? (
            <div className="py-8 text-center text-xs text-stone-400">
              កំពុងផ្ទុកទិន្នន័យ RSVP...
            </div>
          ) : rsvps.length === 0 ? (
            <div className="py-8 text-center text-xs text-stone-400">
              មិនមានទិន្នន័យ RSVP តាមលក្ខខណ្ឌនេះទេ
            </div>
          ) : (
            rsvps.map((r) => {
              const badgeColor =
                r.attendanceStatus === 'ATTENDING'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : r.attendanceStatus === 'DECLINED'
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200';

              return (
                <div key={r.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-stone-900 break-words">
                        {r.guestName}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <span className="px-2 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-[11px] text-stone-600">
                          {r.group}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${badgeColor}`}
                        >
                          {r.attendanceStatus === 'ATTENDING' && 'ចូលរួម'}
                          {r.attendanceStatus === 'DECLINED' && 'មិនចូលរួម'}
                          {r.attendanceStatus === 'UNDECIDED' && 'មិនទាន់ច្បាស់'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenEdit(r)}
                      className="p-2 rounded-lg border border-stone-200 hover:border-blue-500 text-blue-600 shrink-0 cursor-pointer"
                      title="Edit RSVP"
                      aria-label={`Edit RSVP for ${r.guestName}`}
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-stone-600">
                    <span>
                      ចំនួនភ្ញៀវ:{' '}
                      <strong className="font-mono text-stone-900">{r.attendeeCount}</strong>
                    </span>
                    {r.mealPreference && (
                      <span>
                        ម្ហូប: <strong className="text-stone-800">{r.mealPreference}</strong>
                      </span>
                    )}
                  </div>

                  {r.message && (
                    <p className="text-xs text-stone-600 bg-stone-50 rounded-xl px-3 py-2 border border-stone-100 break-words">
                      {r.message}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 font-khmer">
              <tr>
                <th className="py-3 px-4 font-semibold">ឈ្មោះភ្ញៀវ</th>
                <th className="py-3 px-4 font-semibold">ក្រុម</th>
                <th className="py-3 px-4 font-semibold">ស្ថានភាពឆ្លើយតប</th>
                <th className="py-3 px-4 font-semibold text-center">ចំនួនភ្ញៀវ</th>
                <th className="py-3 px-4 font-semibold">ម្ហូបអាហារ</th>
                <th className="py-3 px-4 font-semibold">សារជូនពរ</th>
                <th className="py-3 px-4 font-semibold text-right">កែសម្រួល</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 font-khmer">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-stone-400">
                    កំពុងផ្ទុកទិន្នន័យ RSVP...
                  </td>
                </tr>
              ) : rsvps.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-stone-400">
                    មិនមានទិន្នន័យ RSVP តាមលក្ខខណ្ឌនេះទេ
                  </td>
                </tr>
              ) : (
                rsvps.map((r) => {
                  const badgeColor =
                    r.attendanceStatus === 'ATTENDING'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : r.attendanceStatus === 'DECLINED'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200';

                  return (
                    <tr key={r.id} className="hover:bg-stone-50/70">
                      <td className="py-3.5 px-4 font-bold text-stone-900">
                        {r.guestName}
                      </td>
                      <td className="py-3.5 px-4 text-stone-600">
                        <span className="px-2 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-[11px]">
                          {r.group}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${badgeColor}`}>
                          {r.attendanceStatus === 'ATTENDING' && 'ចូលរួម (Attending)'}
                          {r.attendanceStatus === 'DECLINED' && 'មិនចូលរួម (Declined)'}
                          {r.attendanceStatus === 'UNDECIDED' && 'មិនទាន់ច្បាស់ (Undecided)'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold font-mono text-stone-800">
                        {r.attendeeCount}
                      </td>
                      <td className="py-3.5 px-4 text-stone-600 text-xs">
                        {r.mealPreference || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-stone-600 text-xs max-w-xs truncate">
                        {r.message || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(r)}
                          className="p-1.5 rounded-lg border border-stone-200 hover:border-blue-500 text-blue-600 transition-colors cursor-pointer"
                          title="Edit RSVP"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit RSVP Modal */}
      {editingRsvp && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-200 relative animate-in fade-in zoom-in-95">
            <button
              onClick={() => setEditingRsvp(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-700"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold font-khmer text-stone-900 mb-1">
              កែសម្រួល RSVP (Edit RSVP)
            </h2>
            <p className="text-xs text-stone-500 font-khmer mb-4">
              ភ្ញៀវ: <span className="font-bold text-stone-800">{editingRsvp.guestName}</span>
            </p>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                  ស្ថានភាពចូលរួម
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer bg-white outline-none focus:border-[#d4af37]"
                >
                  <option value="ATTENDING">ចូលរួម (Attending)</option>
                  <option value="DECLINED">មិនចូលរួម (Declined)</option>
                  <option value="UNDECIDED">មិនទាន់ច្បាស់ (Undecided)</option>
                </select>
              </div>

              {editStatus === 'ATTENDING' && (
                <div>
                  <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                    ចំនួនអ្នកចូលរួមជាក់ស្តែង (Attendees Count)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={editCount}
                    onChange={(e) => setEditCount(parseInt(e.target.value, 10))}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-mono outline-none focus:border-[#d4af37]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                  ចំណង់ចំណូលចិត្តម្ហូប
                </label>
                <input
                  type="text"
                  value={editMeal}
                  onChange={(e) => setEditMeal(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                  សារជូនពរ
                </label>
                <textarea
                  rows={3}
                  value={editMessage}
                  onChange={(e) => setEditMessage(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37] resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingRsvp(null)}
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
