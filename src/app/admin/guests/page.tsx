'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Search,
  Copy,
  Check,
  QrCode,
  Trash2,
  Edit,
  ExternalLink,
  Upload,
  X,
  Eye,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import QRCodeModal from '@/components/dashboard/QRCodeModal';
import type { InvitationCardWeddingInfo } from '@/lib/invitationCardCanvas';
import ExportButtons from '@/components/dashboard/ExportButtons';
import MobileFloatingAddButton from '@/components/dashboard/MobileFloatingAddButton';
import {
  exportTableToExcel,
  exportTableToPdf,
  type ExportColumn,
} from '@/lib/exportUtils';

interface GuestRow {
  id: string;
  nameKm: string;
  nameEn: string;
  phone?: string | null;
  email?: string | null;
  group: string;
  groupId?: string | null;
  maxAttendees: number;
  notes?: string | null;
  token?: string;
  firstOpenedAt?: string | null;
  lastOpenedAt?: string | null;
  openCount?: number;
  rsvpStatus: string;
  attendeeCount: number;
}

function formatOpenedDateTime(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Phnom_Penh',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(d);
}

interface GuestGroupOption {
  id: string;
  name: string;
}

export default function AdminGuestsPage() {
  const [weddingId, setWeddingId] = useState('');
  const [weddingInfo, setWeddingInfo] = useState<InvitationCardWeddingInfo | null>(null);
  const [guests, setGuests] = useState<GuestRow[]>([]);
  const [groups, setGroups] = useState<GuestGroupOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [selectedRsvp, setSelectedRsvp] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [openedCount, setOpenedCount] = useState(0);

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<GuestRow | null>(null);
  const [qrModalData, setQrModalData] = useState<{
    nameKm: string;
    nameEn?: string;
    url: string;
  } | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  // Form states
  const [formNameKm, setFormNameKm] = useState('');
  const [formNameEn, setFormNameEn] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formGroupId, setFormGroupId] = useState('');
  const [formMaxAttendees, setFormMaxAttendees] = useState(2);
  const [formNotes, setFormNotes] = useState('');
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const fetchWeddingDetails = useCallback(async (id: string) => {
    try {
      const gRes = await fetch(`/api/weddings/${id}`);
      const gData = await gRes.json();
      setGroups(gData.wedding?.guestGroups || []);
      if (gData.wedding) {
        setWeddingInfo({
          title: gData.wedding.title,
          groomNameKm: gData.wedding.groomNameKm,
          brideNameKm: gData.wedding.brideNameKm,
          groomNameEn: gData.wedding.groomNameEn,
          brideNameEn: gData.wedding.brideNameEn,
          weddingDate: gData.wedding.weddingDate,
          venue: gData.wedding.venues?.[0] || null,
        });
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchGuests = useCallback(
    async (
      id: string,
      q = '',
      grp = '',
      rsvp = '',
      page = 1,
      limit = 25
    ) => {
      setLoading(true);
      try {
        const url = new URL(`/api/weddings/${id}/guests`, window.location.origin);
        if (q) url.searchParams.set('q', q);
        if (grp) url.searchParams.set('groupId', grp);
        if (rsvp) url.searchParams.set('rsvpStatus', rsvp);
        url.searchParams.set('page', String(page));
        url.searchParams.set('limit', String(limit));

        const res = await fetch(url.toString());
        const data = await res.json();
        setGuests(data.guests || []);
        setCurrentPage(data.pagination?.page || page);
        setTotalCount(data.pagination?.total ?? (data.guests?.length || 0));
        setTotalPages(data.pagination?.totalPages || 1);
        setOpenedCount(
          data.summary?.openedCount ??
            (data.guests || []).filter((g: GuestRow) => Boolean(g.lastOpenedAt || g.firstOpenedAt)).length
        );
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    async function init() {
      try {
        const wRes = await fetch('/api/weddings');
        const wData = await wRes.json();
        const firstWedding = wData.weddings?.[0];
        if (firstWedding?.id) {
          setWeddingId(firstWedding.id);
          await Promise.all([
            fetchWeddingDetails(firstWedding.id),
            fetchGuests(firstWedding.id, '', '', '', 1, 25),
          ]);
        }
      } catch (err) {
        console.error(err);
      }
    }
    init();
  }, [fetchWeddingDetails, fetchGuests]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (weddingId) {
      setCurrentPage(1);
      fetchGuests(weddingId, searchQuery, selectedGroup, selectedRsvp, 1, pageSize);
    }
  };

  const handlePageChange = (nextPage: number) => {
    if (!weddingId || nextPage < 1 || nextPage > totalPages || nextPage === currentPage) return;
    setCurrentPage(nextPage);
    fetchGuests(weddingId, searchQuery, selectedGroup, selectedRsvp, nextPage, pageSize);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize);
    setCurrentPage(1);
    if (weddingId) {
      fetchGuests(weddingId, searchQuery, selectedGroup, selectedRsvp, 1, nextSize);
    }
  };

  const handleCopyLink = (token: string) => {
    const origin = window.location.origin;
    const url = `${origin}/km/i/${token}`;
    navigator.clipboard.writeText(url);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  const openQrModal = (guest: GuestRow) => {
    const origin = window.location.origin;
    const url = `${origin}/km/i/${guest.token}`;
    setQrModalData({ nameKm: guest.nameKm || guest.nameEn, nameEn: guest.nameEn || guest.nameKm, url });
  };

  const handleSaveGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedKm = formNameKm.trim();
    const trimmedEn = formNameEn.trim();

    if (!trimmedKm && !trimmedEn) {
      setFormError('សូមបញ្ចូលឈ្មោះភ្ញៀវជាភាសាខ្មែរ ឬ ភាសាអង់គ្លេសយ៉ាងតិចមួយ (Please enter at least a Khmer or English name)');
      return;
    }

    setFormError('');
    setFormSaving(true);
    try {
      const res = editingGuest
        ? await fetch(`/api/weddings/${weddingId}/guests/${editingGuest.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              nameKm: trimmedKm,
              nameEn: trimmedEn,
              phone: formPhone,
              email: formEmail,
              guestGroupId: formGroupId,
              maxAttendees: formMaxAttendees,
              notes: formNotes,
            }),
          })
        : await fetch(`/api/weddings/${weddingId}/guests`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              nameKm: trimmedKm,
              nameEn: trimmedEn,
              phone: formPhone,
              email: formEmail,
              guestGroupId: formGroupId,
              maxAttendees: formMaxAttendees,
              notes: formNotes,
            }),
          });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFormError(data.error || 'មិនអាចរក្សាទុកព័ត៌មានភ្ញៀវបានទេ (Failed to save guest)');
        return;
      }

      setIsAddModalOpen(false);
      setEditingGuest(null);
      resetForm();
      fetchGuests(weddingId, searchQuery, selectedGroup, selectedRsvp, editingGuest ? currentPage : 1, pageSize);
    } catch (err) {
      console.error(err);
      setFormError('មានបញ្ហាក្នុងការតភ្ជាប់ (Network error)');
    } finally {
      setFormSaving(false);
    }
  };

  const handleDeleteGuest = async (guestId: string, name: string) => {
    if (!confirm(`តើអ្នកប្រាកដជាចង់លុបភ្ញៀវ "${name}" មែនទេ?`)) return;
    try {
      await fetch(`/api/weddings/${weddingId}/guests/${guestId}`, {
        method: 'DELETE',
      });
      fetchGuests(weddingId, searchQuery, selectedGroup, selectedRsvp, currentPage, pageSize);
    } catch (err) {
      console.error(err);
    }
  };

  const openEditModal = (guest: GuestRow) => {
    setEditingGuest(guest);
    const km = (guest.nameKm || '').trim();
    const en = (guest.nameEn || '').trim();
    if (km && en && km.toLowerCase() === en.toLowerCase()) {
      const hasKhmerChars = /[\u1780-\u17FF]/.test(km);
      setFormNameKm(hasKhmerChars ? km : '');
      setFormNameEn(hasKhmerChars ? '' : en);
    } else {
      setFormNameKm(guest.nameKm || '');
      setFormNameEn(guest.nameEn || '');
    }
    setFormPhone(guest.phone || '');
    setFormEmail(guest.email || '');
    setFormGroupId(guest.groupId || '');
    setFormMaxAttendees(guest.maxAttendees || 2);
    setFormNotes(guest.notes || '');
    setFormError('');
    setIsAddModalOpen(true);
  };

  const resetForm = () => {
    setFormNameKm('');
    setFormNameEn('');
    setFormPhone('');
    setFormEmail('');
    setFormGroupId('');
    setFormMaxAttendees(2);
    setFormNotes('');
    setFormError('');
  };

  const guestExportColumns: ExportColumn<GuestRow>[] = [
    { header: '#', accessor: (_g, idx) => idx + 1, align: 'center' },
    { header: 'ឈ្មោះខ្មែរ (Khmer Name)', accessor: (g) => g.nameKm },
    { header: 'ឈ្មោះអង់គ្លេស (English Name)', accessor: (g) => g.nameEn },
    { header: 'ទូរស័ព្ទ (Phone)', accessor: (g) => g.phone || '' },
    { header: 'ក្រុម (Group)', accessor: (g) => g.group },
    { header: 'កៅអី (Max)', accessor: (g) => g.maxAttendees, align: 'center' },
    { header: 'RSVP', accessor: (g) => g.rsvpStatus },
    { header: 'ចំនួនចូលរួម', accessor: (g) => g.attendeeCount, align: 'center' },
    {
      header: 'បានបើកសំបុត្រ (Opened At)',
      accessor: (g) =>
        g.lastOpenedAt
          ? `${formatOpenedDateTime(g.lastOpenedAt)}${g.openCount && g.openCount > 1 ? ` (×${g.openCount})` : ''}`
          : 'មិនទាន់បើក',
    },
    { header: 'កំណត់ចំណាំ (Notes)', accessor: (g) => g.notes || '' },
  ];

  const fetchAllMatchingGuestsForExport = async (): Promise<GuestRow[]> => {
    if (!weddingId) return guests;
    const url = new URL(`/api/weddings/${weddingId}/guests`, window.location.origin);
    if (searchQuery) url.searchParams.set('q', searchQuery);
    if (selectedGroup) url.searchParams.set('groupId', selectedGroup);
    if (selectedRsvp) url.searchParams.set('rsvpStatus', selectedRsvp);
    url.searchParams.set('page', '1');
    url.searchParams.set('limit', '5000');
    const res = await fetch(url.toString());
    const data = await res.json();
    return data.guests || guests;
  };

  const handleExportGuestsExcel = async () => {
    const allRows = await fetchAllMatchingGuestsForExport();
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const colsWithLink: ExportColumn<GuestRow>[] = [
      ...guestExportColumns,
      {
        header: 'Invitation Link',
        accessor: (g) => (g.token ? `${origin}/km/i/${g.token}` : ''),
      },
    ];
    exportTableToExcel({
      filename: 'wedding-guests',
      sheetName: 'Guests',
      columns: colsWithLink,
      rows: allRows,
    });
  };

  const handleExportGuestsPdf = async () => {
    const allRows = await fetchAllMatchingGuestsForExport();
    const attending = allRows.filter((g) => g.rsvpStatus === 'ATTENDING').length;
    exportTableToPdf({
      filename: 'wedding-guests',
      title: 'បញ្ជីភ្ញៀវកិត្តិយស (Guest List)',
      subtitle: 'បញ្ជីឈ្មោះភ្ញៀវ និងស្ថានភាព RSVP',
      orientation: 'landscape',
      summary: [
        { label: 'ភ្ញៀវសរុប (Total)', value: `${allRows.length}` },
        { label: 'ចូលរួម (Attending)', value: `${attending}` },
      ],
      columns: guestExportColumns,
      rows: allRows,
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-bold font-khmer text-stone-900">
            ការគ្រប់គ្រងបញ្ជីភ្ញៀវ (Guest Management)
          </h1>
          <p className="text-xs text-stone-500 font-khmer mt-0.5">
            ចំនួនភ្ញៀវសរុប: {totalCount} នាក់ • បានបើកសំបុត្រ:{' '}
            <strong className="text-emerald-700">{openedCount}</strong> នាក់
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MobileFloatingAddButton
            onClick={() => {
              resetForm();
              setEditingGuest(null);
              setIsAddModalOpen(true);
            }}
            label="បន្ថែមភ្ញៀវថ្មី (Add Guest)"
          />

          <Link
            href="/admin/guests/import"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-khmer font-medium bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 transition-colors shadow-xs"
          >
            <Upload className="w-4 h-4 text-stone-500" />
            <span>នាំចូល (Import CSV)</span>
          </Link>

          <ExportButtons
            onExportExcel={handleExportGuestsExcel}
            onExportPdf={handleExportGuestsPdf}
            disabled={loading || guests.length === 0}
          />
        </div>
      </div>

      {/* Filter and Search Bar */}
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
            placeholder="ស្វែងរកតាមឈ្មោះខ្មែរ អង់គ្លេស ឬលេខទូរស័ព្ទ..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 text-xs sm:text-sm font-khmer outline-none focus:border-[#d4af37]"
          />
        </div>

        <select
          value={selectedGroup}
          onChange={(e) => {
            const nextGroup = e.target.value;
            setSelectedGroup(nextGroup);
            setCurrentPage(1);
            if (weddingId) fetchGuests(weddingId, searchQuery, nextGroup, selectedRsvp, 1, pageSize);
          }}
          className="px-3 py-2 rounded-xl border border-stone-200 text-xs sm:text-sm font-khmer bg-white outline-none focus:border-[#d4af37]"
        >
          <option value="">គ្រប់ក្រុមទាំងអស់ (All Groups)</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>

        <select
          value={selectedRsvp}
          onChange={(e) => {
            const nextRsvp = e.target.value;
            setSelectedRsvp(nextRsvp);
            setCurrentPage(1);
            if (weddingId) fetchGuests(weddingId, searchQuery, selectedGroup, nextRsvp, 1, pageSize);
          }}
          className="px-3 py-2 rounded-xl border border-stone-200 text-xs sm:text-sm font-khmer bg-white outline-none focus:border-[#d4af37]"
        >
          <option value="">គ្រប់ស្ថានភាព RSVP (All Statuses)</option>
          <option value="ATTENDING">ចូលរួម (Attending)</option>
          <option value="DECLINED">មិនចូលរួម (Declined)</option>
          <option value="UNDECIDED">មិនទាន់ច្បាស់ (Undecided)</option>
          <option value="NO_RESPONSE">មិនទាន់ឆ្លើយ (No Response)</option>
        </select>

        <button
          type="submit"
          className="px-4 py-2 rounded-xl text-xs font-khmer font-bold bg-stone-900 text-white hover:bg-stone-800 transition-colors cursor-pointer"
        >
          ស្វែងរក
        </button>
      </form>

      {/* Guest Table */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-stone-100 font-khmer">
          {loading ? (
            <div className="py-8 text-center text-xs text-stone-400">
              កំពុងផ្ទុកបញ្ជីភ្ញៀវ...
            </div>
          ) : guests.length === 0 ? (
            <div className="py-8 text-center text-xs text-stone-400">
              រកមិនឃើញភ្ញៀវតាមលក្ខខណ្ឌស្វែងរកនេះទេ
            </div>
          ) : (
            guests.map((g) => {
              const rsvpColor =
                g.rsvpStatus === 'ATTENDING'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : g.rsvpStatus === 'DECLINED'
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : g.rsvpStatus === 'UNDECIDED'
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-stone-100 text-stone-500 border-stone-200';

              return (
                <div key={g.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-stone-900 break-words">
                        {g.nameKm || g.nameEn}
                      </div>
                      {g.nameEn &&
                        g.nameEn.trim().toLowerCase() !== (g.nameKm || '').trim().toLowerCase() && (
                          <div className="text-[11px] text-stone-400 truncate">{g.nameEn}</div>
                        )}
                    </div>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${rsvpColor}`}
                    >
                      {g.rsvpStatus}
                      {g.rsvpStatus === 'ATTENDING' && ` (${g.attendeeCount})`}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600">
                    <span className="px-2 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-[11px]">
                      {g.group}
                    </span>
                    <span className="text-[11px]">
                      កៅអី: <strong className="font-mono text-stone-800">{g.maxAttendees}</strong>
                    </span>
                    {g.phone && (
                      <span className="font-mono text-[11px] text-stone-500">{g.phone}</span>
                    )}
                  </div>

                  {/* Opened Card Date & Time (Mobile) */}
                  <div className="flex items-center gap-1.5 text-[11px]">
                    {g.lastOpenedAt || g.firstOpenedAt ? (
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50/80 border border-emerald-200/80 text-emerald-800"
                        title={
                          g.firstOpenedAt && g.lastOpenedAt && g.firstOpenedAt !== g.lastOpenedAt
                            ? `First opened: ${formatOpenedDateTime(g.firstOpenedAt)}`
                            : undefined
                        }
                      >
                        <Eye className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>បានបើក:</span>
                        <span className="font-mono font-medium">
                          {formatOpenedDateTime(g.lastOpenedAt || g.firstOpenedAt)}
                        </span>
                        {g.openCount && g.openCount > 1 && (
                          <span className="px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-mono text-[10px] font-bold">
                            ×{g.openCount}
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-stone-400">
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        <span>មិនទាន់បើកសំបុត្រ</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={() => g.token && handleCopyLink(g.token)}
                      className="p-2 rounded-lg border border-stone-200 hover:border-[#d4af37] text-stone-600 cursor-pointer"
                      title="Copy Invitation Link"
                    >
                      {copiedToken === g.token ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => openQrModal(g)}
                      className="p-2 rounded-lg border border-stone-200 hover:border-[#d4af37] text-stone-600 cursor-pointer"
                      title="Show QR Code"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                    </button>
                    <Link
                      href={`/km/i/${g.token}`}
                      target="_blank"
                      className="p-2 rounded-lg border border-stone-200 hover:border-[#d4af37] text-stone-600"
                      title="Open Invitation"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEditModal(g)}
                      className="p-2 rounded-lg border border-stone-200 hover:border-blue-500 text-blue-600 cursor-pointer"
                      title="Edit Guest"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteGuest(g.id, g.nameKm || g.nameEn)}
                      className="p-2 rounded-lg border border-stone-200 hover:border-rose-500 text-rose-600 cursor-pointer"
                      title="Delete Guest"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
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
                <th className="py-3 px-4 font-semibold">ឈ្មោះភ្ញៀវ (Guest Name)</th>
                <th className="py-3 px-4 font-semibold">ទូរស័ព្ទ (Phone)</th>
                <th className="py-3 px-4 font-semibold">ក្រុម (Group)</th>
                <th className="py-3 px-4 font-semibold text-center">កៅអី (Seats)</th>
                <th className="py-3 px-4 font-semibold">បានបើកសំបុត្រ (Opened)</th>
                <th className="py-3 px-4 font-semibold">ស្ថានភាព RSVP</th>
                <th className="py-3 px-4 font-semibold text-right">សកម្មភាព (Actions)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 font-khmer">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-stone-400">
                    កំពុងផ្ទុកបញ្ជីភ្ញៀវ...
                  </td>
                </tr>
              ) : guests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-stone-400">
                    រកមិនឃើញភ្ញៀវតាមលក្ខខណ្ឌស្វែងរកនេះទេ
                  </td>
                </tr>
              ) : (
                guests.map((g) => {
                  const rsvpColor =
                    g.rsvpStatus === 'ATTENDING'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : g.rsvpStatus === 'DECLINED'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : g.rsvpStatus === 'UNDECIDED'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-stone-100 text-stone-500 border-stone-200';

                  return (
                    <tr key={g.id} className="hover:bg-stone-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-stone-900">{g.nameKm || g.nameEn}</div>
                        {g.nameEn &&
                          g.nameEn.trim().toLowerCase() !== (g.nameKm || '').trim().toLowerCase() && (
                            <div className="text-[11px] text-stone-400 font-normal">{g.nameEn}</div>
                          )}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-stone-600">
                        {g.phone || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-stone-600">
                        <span className="px-2 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-[11px]">
                          {g.group}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold font-mono text-stone-800">
                        {g.maxAttendees}
                      </td>
                      <td className="py-3.5 px-4">
                        {g.lastOpenedAt || g.firstOpenedAt ? (
                          <div
                            className="inline-flex flex-col gap-0.5"
                            title={
                              g.firstOpenedAt && g.lastOpenedAt && g.firstOpenedAt !== g.lastOpenedAt
                                ? `First opened: ${formatOpenedDateTime(g.firstOpenedAt)}\nLast opened: ${formatOpenedDateTime(g.lastOpenedAt)}`
                                : `Opened: ${formatOpenedDateTime(g.lastOpenedAt || g.firstOpenedAt)}`
                            }
                          >
                            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-mono text-xs font-medium">
                              <Eye className="w-3.5 h-3.5 shrink-0" />
                              <span>{formatOpenedDateTime(g.lastOpenedAt || g.firstOpenedAt)}</span>
                              {g.openCount && g.openCount > 1 && (
                                <span className="px-1.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                                  ×{g.openCount}
                                </span>
                              )}
                            </span>
                            {g.firstOpenedAt &&
                              g.lastOpenedAt &&
                              g.firstOpenedAt !== g.lastOpenedAt && (
                                <span className="text-[10px] text-stone-400 font-mono pl-5">
                                  First: {formatOpenedDateTime(g.firstOpenedAt)}
                                </span>
                              )}
                          </div>
                        ) : (
                          <span className="text-[11px] text-stone-400">មិនទាន់បើក</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${rsvpColor}`}>
                          {g.rsvpStatus}
                          {g.rsvpStatus === 'ATTENDING' && ` (${g.attendeeCount})`}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          {/* Copy Link */}
                          <button
                            type="button"
                            onClick={() => g.token && handleCopyLink(g.token)}
                            className="p-1.5 rounded-lg border border-stone-200 hover:border-[#d4af37] text-stone-600 transition-colors cursor-pointer"
                            title="Copy Invitation Link"
                          >
                            {copiedToken === g.token ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* QR Modal */}
                          <button
                            type="button"
                            onClick={() => openQrModal(g)}
                            className="p-1.5 rounded-lg border border-stone-200 hover:border-[#d4af37] text-stone-600 transition-colors cursor-pointer"
                            title="Show QR Code"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                          </button>

                          {/* Open Public Page */}
                          <Link
                            href={`/km/i/${g.token}`}
                            target="_blank"
                            className="p-1.5 rounded-lg border border-stone-200 hover:border-[#d4af37] text-stone-600 transition-colors"
                            title="Open Invitation"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>

                          {/* Edit */}
                          <button
                            type="button"
                            onClick={() => openEditModal(g)}
                            className="p-1.5 rounded-lg border border-stone-200 hover:border-blue-500 text-blue-600 transition-colors cursor-pointer"
                            title="Edit Guest"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() => handleDeleteGuest(g.id, g.nameKm || g.nameEn)}
                            className="p-1.5 rounded-lg border border-stone-200 hover:border-rose-500 text-rose-600 transition-colors cursor-pointer"
                            title="Delete Guest"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {!loading && totalCount > 0 && (
          <div className="px-4 py-3.5 border-t border-stone-200 bg-stone-50/70 flex flex-col sm:flex-row items-center justify-between gap-3 font-khmer">
            <div className="flex items-center gap-3 text-xs text-stone-600">
              <span>
                បង្ហាញ{' '}
                <strong className="text-stone-900">
                  {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, totalCount)}
                </strong>{' '}
                នៃ <strong className="text-stone-900">{totalCount}</strong> នាក់
              </span>
              <select
                value={pageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                aria-label="Rows per page"
                className="px-2 py-1 rounded-lg border border-stone-200 bg-white text-xs text-stone-700 outline-none focus:border-[#d4af37]"
              >
                <option value={25}>25 / ទំព័រ</option>
                <option value={50}>50 / ទំព័រ</option>
                <option value={100}>100 / ទំព័រ</option>
              </select>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-medium text-stone-700 hover:border-[#d4af37] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">មុន</span>
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(
                    (p) =>
                      p === 1 ||
                      p === totalPages ||
                      Math.abs(p - currentPage) <= 1
                  )
                  .reduce<(number | 'ellipsis')[]>((acc, p, idx, arr) => {
                    if (idx > 0 && p - arr[idx - 1] > 1) acc.push('ellipsis');
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((item, idx) =>
                    item === 'ellipsis' ? (
                      <span key={`e-${idx}`} className="px-1.5 text-xs text-stone-400">
                        …
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handlePageChange(item)}
                        aria-current={item === currentPage ? 'page' : undefined}
                        className={`min-w-[32px] h-8 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          item === currentPage
                            ? 'bg-stone-900 text-white shadow-xs'
                            : 'bg-white border border-stone-200 text-stone-700 hover:border-[#d4af37]'
                        }`}
                      >
                        {item}
                      </button>
                    )
                  )}

                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-medium text-stone-700 hover:border-[#d4af37] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  aria-label="Next page"
                >
                  <span className="hidden sm:inline">បន្ទាប់</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add / Edit Guest Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-stone-200 relative animate-in fade-in zoom-in-95">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-700"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold font-khmer text-stone-900 mb-4">
              {editingGuest ? 'កែប្រែព័ត៌មានភ្ញៀវ' : 'បន្ថែមភ្ញៀវថ្មី (Add New Guest)'}
            </h2>

            <form onSubmit={handleSaveGuest} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-khmer">
                  {formError}
                </div>
              )}

              <div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                      ឈ្មោះជាភាសាខ្មែរ (Khmer Name)
                    </label>
                    <input
                      type="text"
                      value={formNameKm}
                      onChange={(e) => {
                        setFormNameKm(e.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder="ឧ. លោក វិបុល ទេព"
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer focus:border-[#d4af37] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                      ឈ្មោះជាភាសាអង់គ្លេស (English Name)
                    </label>
                    <input
                      type="text"
                      value={formNameEn}
                      onChange={(e) => {
                        setFormNameEn(e.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder="e.g. Mr. Vibol Tep"
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer focus:border-[#d4af37] outline-none"
                    />
                  </div>
                </div>
                <p className="mt-1.5 text-[11px] font-khmer text-stone-400">
                  * បញ្ចូលទាំងពីរ ឬ តែមួយ (ខ្មែរ ឬ អង់គ្លេស) ក៏បាន ប្រសិនបើមិនស្គាល់ភាសាផ្សេងទៀត
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                    លេខទូរស័ព្ទ (Phone Number)
                  </label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="012 345 678"
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-mono focus:border-[#d4af37] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                    ចំនួនកៅអីអតិបរមា (Max Attendees)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formMaxAttendees}
                    onChange={(e) => setFormMaxAttendees(parseInt(e.target.value, 10))}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-mono focus:border-[#d4af37] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                  ក្រុមភ្ញៀវ (Guest Group)
                </label>
                <select
                  value={formGroupId}
                  onChange={(e) => setFormGroupId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer bg-white focus:border-[#d4af37] outline-none"
                >
                  <option value="">ជ្រើសរើសក្រុម...</option>
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium font-khmer text-stone-700 mb-1">
                  កំណត់ចំណាំ (Staff Notes)
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="កំណត់ចំណាំខាងក្នុង..."
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-khmer focus:border-[#d4af37] outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-khmer font-medium text-stone-600 hover:bg-stone-100"
                >
                  បោះបង់
                </button>
                <button
                  type="submit"
                  disabled={formSaving}
                  className="px-5 py-2 rounded-xl text-xs font-khmer font-bold bg-[#8c1d40] text-white hover:bg-[#731734] transition-colors disabled:opacity-50"
                >
                  {formSaving ? 'កំពុងរក្សាទុក...' : 'រក្សាទុក (Save)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code & Invitation Card Modal */}
      {qrModalData && (
        <QRCodeModal
          guestName={qrModalData.nameKm}
          guestNameEn={qrModalData.nameEn}
          url={qrModalData.url}
          wedding={weddingInfo}
          onClose={() => setQrModalData(null)}
        />
      )}
    </div>
  );
}
