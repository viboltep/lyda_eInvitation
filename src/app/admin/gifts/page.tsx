'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Gift,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Banknote,
  Wallet,
  Users,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import ExportButtons from '@/components/dashboard/ExportButtons';
import MobileFloatingAddButton from '@/components/dashboard/MobileFloatingAddButton';
import {
  exportTableToExcel,
  exportTableToPdf,
  type ExportColumn,
} from '@/lib/exportUtils';

type SideType = 'BRIDE' | 'GROOM' | 'SHARED';
type GiftCategory = 'MONEY' | 'GIFT' | 'BOTH';
type PaymentMethodType = 'CASH' | 'ABA' | 'ACLEDA' | 'WING' | 'OTHER';

interface LinkedGuest {
  id: string;
  nameKm: string;
  nameEn: string;
  phone?: string | null;
}

interface GiftItem {
  id: string;
  guestId?: string | null;
  guest?: LinkedGuest | null;
  guestName: string;
  side: SideType;
  giftType: GiftCategory;
  amountUsd: number;
  amountKhr: number;
  paymentMethod: PaymentMethodType;
  giftDescription?: string | null;
  envelopeNumber?: string | null;
  receivedAt: string;
  recordedBy?: string | null;
  notes?: string | null;
}

interface BucketTotal {
  usd: number;
  khr: number;
  count: number;
}

interface GiftSummary {
  totalRecords: number;
  totalUsd: number;
  totalKhr: number;
  moneyCount: number;
  giftCount: number;
  bothCount: number;
  bySide: {
    BRIDE: BucketTotal;
    GROOM: BucketTotal;
    SHARED: BucketTotal;
  };
  byMethod: {
    CASH: BucketTotal;
    ABA: BucketTotal;
    ACLEDA: BucketTotal;
    WING: BucketTotal;
    OTHER: BucketTotal;
  };
}

interface FilteredSummary {
  count: number;
  totalUsd: number;
  totalKhr: number;
}

interface GuestOption {
  id: string;
  nameKm: string;
  nameEn: string;
}

interface GiftFormState {
  guestId: string;
  guestName: string;
  envelopeNumber: string;
  side: SideType;
  giftType: GiftCategory;
  amountUsd: string;
  amountKhr: string;
  paymentMethod: PaymentMethodType;
  giftDescription: string;
  notes: string;
}

const EMPTY_FORM: GiftFormState = {
  guestId: '',
  guestName: '',
  envelopeNumber: '',
  side: 'SHARED',
  giftType: 'MONEY',
  amountUsd: '',
  amountKhr: '',
  paymentMethod: 'CASH',
  giftDescription: '',
  notes: '',
};

const SIDE_LABELS: Record<SideType, { km: string; en: string; badge: string }> = {
  BRIDE: {
    km: 'ខាងស្រី',
    en: 'Bride',
    badge: 'bg-rose-50 text-rose-800 border-rose-200',
  },
  GROOM: {
    km: 'ខាងប្រុស',
    en: 'Groom',
    badge: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  SHARED: {
    km: 'រួម / ទូទៅ',
    en: 'Shared',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
  },
};

const TYPE_LABELS: Record<GiftCategory, { km: string; en: string; badge: string }> = {
  MONEY: {
    km: 'ប្រាក់',
    en: 'Money',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  GIFT: {
    km: 'កាដូ',
    en: 'Gift',
    badge: 'bg-purple-50 text-purple-800 border-purple-200',
  },
  BOTH: {
    km: 'ប្រាក់ & កាដូ',
    en: 'Both',
    badge: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
};

const METHOD_LABELS: Record<PaymentMethodType, { km: string; en: string }> = {
  CASH: { km: 'សាច់ប្រាក់', en: 'Cash' },
  ABA: { km: 'ABA Bank', en: 'ABA' },
  ACLEDA: { km: 'ACLEDA', en: 'ACLEDA' },
  WING: { km: 'Wing / KHQR', en: 'Wing' },
  OTHER: { km: 'ផ្សេងៗ', en: 'Other' },
};

function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatKhr(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} ៛`;
}

export default function AdminGiftsPage() {
  const [weddingId, setWeddingId] = useState('');
  const [gifts, setGifts] = useState<GiftItem[]>([]);
  const [summary, setSummary] = useState<GiftSummary | null>(null);
  const [filteredSummary, setFilteredSummary] = useState<FilteredSummary>({
    count: 0,
    totalUsd: 0,
    totalKhr: 0,
  });
  const [guestOptions, setGuestOptions] = useState<GuestOption[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [sideFilter, setSideFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');

  // Modal & Form state
  const dialogRef = useRef<HTMLDialogElement>(null);
  const firstInputRef = useRef<HTMLInputElement>(null);
  const [editingGiftId, setEditingGiftId] = useState<string | null>(null);
  const [form, setForm] = useState<GiftFormState>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const fetchGifts = useCallback(
    async (id: string, q = '', side = '', giftType = '', method = '') => {
      setLoading(true);
      try {
        const url = new URL(`/api/weddings/${id}/gifts`, window.location.origin);
        if (q) url.searchParams.set('q', q);
        if (side) url.searchParams.set('side', side);
        if (giftType) url.searchParams.set('giftType', giftType);
        if (method) url.searchParams.set('paymentMethod', method);

        const res = await fetch(url.toString());
        if (res.ok) {
          const data = await res.json();
          setGifts(data.gifts || []);
          setSummary(data.summary || null);
          setFilteredSummary(
            data.filteredSummary || { count: 0, totalUsd: 0, totalKhr: 0 }
          );
        }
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
          await fetchGifts(firstWedding.id);

          // Load guests for optional linking
          const gRes = await fetch(`/api/weddings/${firstWedding.id}/guests?limit=500`);
          if (gRes.ok) {
            const gData = await gRes.json();
            setGuestOptions(
              (gData.guests || []).map((g: { id: string; nameKm: string; nameEn: string }) => ({
                id: g.id,
                nameKm: g.nameKm,
                nameEn: g.nameEn,
              }))
            );
          }
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    }
    init();
  }, [fetchGifts]);

  const openAddModal = () => {
    setEditingGiftId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    dialogRef.current?.showModal();
    requestAnimationFrame(() => firstInputRef.current?.focus());
  };

  const openEditModal = (item: GiftItem) => {
    setEditingGiftId(item.id);
    setForm({
      guestId: item.guestId || '',
      guestName: item.guestName,
      envelopeNumber: item.envelopeNumber || '',
      side: item.side,
      giftType: item.giftType,
      amountUsd: item.amountUsd > 0 ? String(item.amountUsd) : '',
      amountKhr: item.amountKhr > 0 ? String(item.amountKhr) : '',
      paymentMethod: item.paymentMethod,
      giftDescription: item.giftDescription || '',
      notes: item.notes || '',
    });
    setFormError('');
    dialogRef.current?.showModal();
    requestAnimationFrame(() => firstInputRef.current?.focus());
  };

  const closeModal = () => {
    dialogRef.current?.close();
    setFormError('');
  };

  const handleGuestSelect = (selectedId: string) => {
    const matched = guestOptions.find((g) => g.id === selectedId);
    setForm((prev) => ({
      ...prev,
      guestId: selectedId,
      guestName: matched ? matched.nameKm || matched.nameEn : prev.guestName,
    }));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (weddingId) {
      fetchGifts(weddingId, searchQuery, sideFilter, typeFilter, methodFilter);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weddingId) return;

    const trimmedName = form.guestName.trim();
    if (!trimmedName) {
      setFormError('សូមបញ្ចូលឈ្មោះភ្ញៀវ (Guest name is required)');
      firstInputRef.current?.focus();
      return;
    }

    const parsedUsd = form.amountUsd.trim() ? Number(form.amountUsd) : 0;
    const parsedKhr = form.amountKhr.trim() ? parseInt(form.amountKhr, 10) : 0;

    if (Number.isNaN(parsedUsd) || parsedUsd < 0) {
      setFormError('ចំនួនប្រាក់ USD មិនត្រឹមត្រូវ (Invalid USD amount)');
      return;
    }
    if (Number.isNaN(parsedKhr) || parsedKhr < 0) {
      setFormError('ចំនួនប្រាក់ KHR មិនត្រឹមត្រូវ (Invalid KHR amount)');
      return;
    }
    if (
      (form.giftType === 'GIFT' || form.giftType === 'BOTH') &&
      !form.giftDescription.trim() &&
      parsedUsd === 0 &&
      parsedKhr === 0
    ) {
      setFormError('សូមបញ្ចូលឈ្មោះកាដូ ឬចំនួនប្រាក់ (Please enter gift description or amount)');
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      const endpoint = editingGiftId
        ? `/api/weddings/${weddingId}/gifts/${editingGiftId}`
        : `/api/weddings/${weddingId}/gifts`;

      const res = await fetch(endpoint, {
        method: editingGiftId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestId: form.guestId || null,
          guestName: trimmedName,
          envelopeNumber: form.envelopeNumber.trim() || null,
          side: form.side,
          giftType: form.giftType,
          amountUsd: form.giftType === 'GIFT' ? 0 : parsedUsd,
          amountKhr: form.giftType === 'GIFT' ? 0 : parsedKhr,
          paymentMethod: form.paymentMethod,
          giftDescription: form.giftDescription.trim() || null,
          notes: form.notes.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'មិនអាចរក្សាទុកបានទេ (Failed to save)');
        return;
      }

      closeModal();
      setStatusMessage(
        editingGiftId
          ? `បានកែប្រែកំណត់ត្រារបស់ "${trimmedName}" ដោយជោគជ័យ`
          : `បានកត់ត្រាចំណងដៃរបស់ "${trimmedName}" ដោយជោគជ័យ`
      );
      await fetchGifts(weddingId, searchQuery, sideFilter, typeFilter, methodFilter);
    } catch (err) {
      console.error(err);
      setFormError('មានបញ្ហាក្នុងការតភ្ជាប់ (Network error)');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item: GiftItem) => {
    if (!confirm(`តើអ្នកចង់លុបកំណត់ត្រាចំណងដៃរបស់ "${item.guestName}" មែនទេ?`)) return;
    try {
      const res = await fetch(`/api/weddings/${weddingId}/gifts/${item.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setStatusMessage(`បានលុបកំណត់ត្រារបស់ "${item.guestName}"`);
        await fetchGifts(weddingId, searchQuery, sideFilter, typeFilter, methodFilter);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const totalCashUsd = summary?.byMethod.CASH.usd ?? 0;
  const totalDigitalUsd = Math.max(0, (summary?.totalUsd ?? 0) - totalCashUsd);
  const totalCashKhr = summary?.byMethod.CASH.khr ?? 0;
  const totalDigitalKhr = Math.max(0, (summary?.totalKhr ?? 0) - totalCashKhr);

  const hasActiveFilters = Boolean(searchQuery || sideFilter || typeFilter || methodFilter);

  const giftExportColumns: ExportColumn<GiftItem>[] = [
    { header: 'លេខ # (Env)', accessor: (g) => (g.envelopeNumber ? `#${g.envelopeNumber}` : '') },
    { header: 'ឈ្មោះភ្ញៀវ (Guest Name)', accessor: (g) => g.guestName },
    { header: 'ខាង (Side)', accessor: (g) => `${SIDE_LABELS[g.side]?.km || g.side}` },
    { header: 'ប្រភេទ (Type)', accessor: (g) => `${TYPE_LABELS[g.giftType]?.km || g.giftType}` },
    {
      header: 'USD ($)',
      accessor: (g) => (g.amountUsd > 0 ? g.amountUsd : 0),
      align: 'right',
    },
    {
      header: 'KHR (៛)',
      accessor: (g) => (g.amountKhr > 0 ? g.amountKhr : 0),
      align: 'right',
    },
    {
      header: 'វិធី (Method)',
      accessor: (g) => (g.giftType === 'GIFT' ? '' : METHOD_LABELS[g.paymentMethod]?.km || g.paymentMethod),
    },
    { header: 'កាដូ (Gift)', accessor: (g) => g.giftDescription || '' },
    { header: 'កំណត់ចំណាំ (Notes)', accessor: (g) => g.notes || '' },
    { header: 'កត់ត្រាដោយ', accessor: (g) => g.recordedBy || '' },
    {
      header: 'កាលបរិច្ឆេទ',
      accessor: (g) =>
        new Date(g.receivedAt).toLocaleString('en-US', {
          dateStyle: 'short',
          timeStyle: 'short',
        }),
    },
  ];

  const handleExportExcel = () => {
    exportTableToExcel({
      filename: 'wedding-gift-notebook',
      sheetName: 'Gift & Money Notebook',
      columns: giftExportColumns,
      rows: gifts,
      footerRow: [
        'សរុប (TOTAL)',
        `${filteredSummary.count} កំណត់ត្រា`,
        '',
        '',
        filteredSummary.totalUsd,
        filteredSummary.totalKhr,
        '',
        '',
        '',
        '',
        '',
      ],
    });
  };

  const handleExportPdf = () => {
    exportTableToPdf({
      filename: 'wedding-gift-notebook',
      title: 'សៀវភៅកត់ចំណងដៃ (Gift & Money Notebook)',
      subtitle: 'កំណត់ត្រាប្រាក់ចំណងដៃ (USD / KHR) និងវត្ថុអនុស្សាវរីយ៍',
      orientation: 'landscape',
      summary: [
        { label: 'ប្រាក់សរុប (USD)', value: formatUsd(filteredSummary.totalUsd) },
        { label: 'ប្រាក់សរុប (KHR)', value: formatKhr(filteredSummary.totalKhr) },
        { label: 'ចំនួនកំណត់ត្រា', value: `${filteredSummary.count}` },
        {
          label: 'ខាងស្រី / ខាងប្រុស / រួម',
          value: `${summary?.bySide.BRIDE.count ?? 0} / ${summary?.bySide.GROOM.count ?? 0} / ${summary?.bySide.SHARED.count ?? 0}`,
        },
      ],
      columns: giftExportColumns,
      rows: gifts,
      footerRow: [
        'សរុប (TOTAL)',
        `${filteredSummary.count} កំណត់ត្រា`,
        '',
        '',
        formatUsd(filteredSummary.totalUsd),
        formatKhr(filteredSummary.totalKhr),
        '',
        '',
        '',
        '',
        '',
      ],
    });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-bold font-khmer text-stone-900 flex items-center gap-2.5">
            <Gift className="w-6 h-6 text-[#8c1d40]" />
            <span>សៀវភៅកត់ចំណងដៃ (Gift &amp; Money Notebook)</span>
          </h1>
          <p className="text-xs text-stone-500 font-khmer mt-0.5">
            កត់ត្រាប្រាក់ចំណងដៃ (USD / KHR) និងវត្ថុអនុស្សាវរីយ៍ពីភ្ញៀវកិត្តិយសទាំងអស់
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              weddingId &&
              fetchGifts(weddingId, searchQuery, sideFilter, typeFilter, methodFilter)
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-khmer font-medium bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 shadow-xs cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>ផ្ទុកឡើងវិញ</span>
          </button>

          <ExportButtons
            onExportExcel={handleExportExcel}
            onExportPdf={handleExportPdf}
            disabled={loading || gifts.length === 0}
          />

          <MobileFloatingAddButton
            onClick={openAddModal}
            label="កត់ត្រាថ្មី (Add Entry)"
            desktopClassName="items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-khmer font-bold bg-[#8c1d40] text-white hover:bg-[#731734] shadow-xs transition-colors cursor-pointer"
          />
        </div>
      </div>

      {/* Live status feedback */}
      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-khmer"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            {statusMessage}
          </span>
          <button
            type="button"
            onClick={() => setStatusMessage('')}
            className="p-1 rounded-lg hover:bg-emerald-100 text-emerald-700 cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total USD */}
        <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-khmer font-medium text-stone-500">
              ប្រាក់សរុបជាដុល្លារ (Total USD)
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <Banknote className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-emerald-800">
            {formatUsd(summary?.totalUsd ?? 0)}
          </p>
          <p className="text-[11px] text-stone-500 font-khmer mt-1.5">
            សាច់ប្រាក់: <span className="font-mono font-semibold">{formatUsd(totalCashUsd)}</span>
            {' · '}
            ធនាគារ: <span className="font-mono font-semibold">{formatUsd(totalDigitalUsd)}</span>
          </p>
        </div>

        {/* Total KHR */}
        <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-khmer font-medium text-stone-500">
              ប្រាក់សរុបជារៀល (Total KHR)
            </span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-amber-800">
            {formatKhr(summary?.totalKhr ?? 0)}
          </p>
          <p className="text-[11px] text-stone-500 font-khmer mt-1.5">
            សាច់ប្រាក់: <span className="font-mono font-semibold">{formatKhr(totalCashKhr)}</span>
            {' · '}
            ធនាគារ: <span className="font-mono font-semibold">{formatKhr(totalDigitalKhr)}</span>
          </p>
        </div>

        {/* Total Entries */}
        <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-khmer font-medium text-stone-500">
              ចំនួនកំណត់ត្រាសរុប (Entries)
            </span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-700">
              <Gift className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-stone-900">
            {summary?.totalRecords ?? 0}
          </p>
          <p className="text-[11px] text-stone-500 font-khmer mt-1.5">
            ប្រាក់: {summary?.moneyCount ?? 0} · កាដូ: {summary?.giftCount ?? 0} · ទាំងពីរ:{' '}
            {summary?.bothCount ?? 0}
          </p>
        </div>

        {/* Side Breakdown */}
        <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-khmer font-medium text-stone-500">
              បែងចែកតាមខាង (By Side)
            </span>
            <div className="p-2 rounded-xl bg-rose-50 text-[#8c1d40]">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1 text-xs font-khmer">
            <div className="flex items-center justify-between">
              <span className="text-rose-700 font-medium">ខាងស្រី ({summary?.bySide.BRIDE.count ?? 0})</span>
              <span className="font-mono text-stone-700">
                {formatUsd(summary?.bySide.BRIDE.usd ?? 0)} / {formatKhr(summary?.bySide.BRIDE.khr ?? 0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sky-700 font-medium">ខាងប្រុស ({summary?.bySide.GROOM.count ?? 0})</span>
              <span className="font-mono text-stone-700">
                {formatUsd(summary?.bySide.GROOM.usd ?? 0)} / {formatKhr(summary?.bySide.GROOM.khr ?? 0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-amber-700 font-medium">រួម ({summary?.bySide.SHARED.count ?? 0})</span>
              <span className="font-mono text-stone-700">
                {formatUsd(summary?.bySide.SHARED.usd ?? 0)} / {formatKhr(summary?.bySide.SHARED.khr ?? 0)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <search>
        <form
          onSubmit={handleSearchSubmit}
          className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs flex flex-wrap items-center gap-3"
        >
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              name="q"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ស្វែងរកឈ្មោះភ្ញៀវ លេខសំបុត្រ កាដូ ឬកំណត់ចំណាំ..."
              aria-label="ស្វែងរកកំណត់ត្រាចំណងដៃ"
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 text-xs sm:text-sm font-khmer outline-none focus:border-[#d4af37]"
            />
          </div>

          <select
            name="side"
            aria-label="ច្រោះតាមខាង (Filter by Side)"
            value={sideFilter}
            onChange={(e) => {
              const val = e.target.value;
              setSideFilter(val);
              if (weddingId) fetchGifts(weddingId, searchQuery, val, typeFilter, methodFilter);
            }}
            className="px-3 py-2 rounded-xl border border-stone-200 text-xs sm:text-sm font-khmer bg-white outline-none focus:border-[#d4af37]"
          >
            <option value="">គ្រប់ខាង (All Sides)</option>
            <option value="BRIDE">ខាងស្រី (Bride)</option>
            <option value="GROOM">ខាងប្រុស (Groom)</option>
            <option value="SHARED">រួម / ទូទៅ (Shared)</option>
          </select>

          <select
            name="giftType"
            aria-label="ច្រោះតាមប្រភេទ (Filter by Type)"
            value={typeFilter}
            onChange={(e) => {
              const val = e.target.value;
              setTypeFilter(val);
              if (weddingId) fetchGifts(weddingId, searchQuery, sideFilter, val, methodFilter);
            }}
            className="px-3 py-2 rounded-xl border border-stone-200 text-xs sm:text-sm font-khmer bg-white outline-none focus:border-[#d4af37]"
          >
            <option value="">គ្រប់ប្រភេទ (All Types)</option>
            <option value="MONEY">ប្រាក់ (Money)</option>
            <option value="GIFT">កាដូ (Gift)</option>
            <option value="BOTH">ប្រាក់ &amp; កាដូ (Both)</option>
          </select>

          <select
            name="paymentMethod"
            aria-label="ច្រោះតាមវិធីបង់ប្រាក់ (Filter by Payment Method)"
            value={methodFilter}
            onChange={(e) => {
              const val = e.target.value;
              setMethodFilter(val);
              if (weddingId) fetchGifts(weddingId, searchQuery, sideFilter, typeFilter, val);
            }}
            className="px-3 py-2 rounded-xl border border-stone-200 text-xs sm:text-sm font-khmer bg-white outline-none focus:border-[#d4af37]"
          >
            <option value="">គ្រប់វិធី (All Methods)</option>
            <option value="CASH">សាច់ប្រាក់ (Cash)</option>
            <option value="ABA">ABA Bank</option>
            <option value="ACLEDA">ACLEDA</option>
            <option value="WING">Wing / KHQR</option>
            <option value="OTHER">ផ្សេងៗ (Other)</option>
          </select>

          <button
            type="submit"
            className="px-4 py-2 rounded-xl text-xs font-khmer font-bold bg-stone-900 text-white hover:bg-stone-800 transition-colors cursor-pointer"
          >
            ស្វែងរក
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSideFilter('');
                setTypeFilter('');
                setMethodFilter('');
                if (weddingId) fetchGifts(weddingId);
              }}
              className="px-3 py-2 rounded-xl text-xs font-khmer text-stone-600 hover:bg-stone-100 cursor-pointer"
            >
              សម្អាត (Clear)
            </button>
          )}
        </form>
      </search>

      {/* Notebook Ledger Table */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center min-h-[30vh]">
            <div className="w-8 h-8 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : gifts.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Gift className="w-10 h-10 text-stone-300 mx-auto" />
            <p className="text-stone-500 font-khmer text-sm">
              {hasActiveFilters
                ? 'មិនមានកំណត់ត្រាចំណងដៃតាមលក្ខខណ្ឌនេះទេ'
                : 'មិនទាន់មានកំណត់ត្រាចំណងដៃនៅឡើយទេ — ចុច "កត់ត្រាថ្មី" ដើម្បីចាប់ផ្តើម'}
            </p>
            {!hasActiveFilters && (
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-khmer font-bold bg-[#8c1d40] text-white hover:bg-[#731734] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>កត់ត្រាចំណងដៃដំបូង</span>
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-stone-100">
              {gifts.map((item) => {
                const sideMeta = SIDE_LABELS[item.side] || SIDE_LABELS.SHARED;
                const typeMeta = TYPE_LABELS[item.giftType] || TYPE_LABELS.MONEY;
                const methodMeta = METHOD_LABELS[item.paymentMethod] || METHOD_LABELS.CASH;
                const dateStr = new Date(item.receivedAt).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div key={item.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {item.envelopeNumber && (
                            <span className="text-[11px] font-mono font-semibold text-stone-500">
                              #{item.envelopeNumber}
                            </span>
                          )}
                          <span className="font-khmer font-bold text-sm text-stone-900 break-words">
                            {item.guestName}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-400 font-mono mt-0.5">
                          {dateStr}
                          {item.recordedBy ? ` · ${item.recordedBy}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="p-2 rounded-lg border border-stone-200 text-stone-600 hover:border-[#d4af37] cursor-pointer"
                          aria-label={`Edit ${item.guestName}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="p-2 rounded-lg border border-stone-200 text-rose-600 hover:border-rose-500 cursor-pointer"
                          aria-label={`Delete ${item.guestName}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-khmer font-medium border ${sideMeta.badge}`}
                      >
                        {sideMeta.km}
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-khmer font-medium border ${typeMeta.badge}`}
                      >
                        {typeMeta.km}
                      </span>
                      {item.giftType !== 'GIFT' && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-khmer bg-stone-100 text-stone-600 border border-stone-200">
                          {methodMeta.km}
                        </span>
                      )}
                    </div>

                    {(item.amountUsd > 0 || item.amountKhr > 0) && (
                      <div className="flex items-center gap-3 pt-0.5">
                        {item.amountUsd > 0 && (
                          <span className="font-mono font-bold text-sm text-emerald-800">
                            {formatUsd(item.amountUsd)}
                          </span>
                        )}
                        {item.amountKhr > 0 && (
                          <span className="font-mono font-bold text-sm text-amber-800">
                            {formatKhr(item.amountKhr)}
                          </span>
                        )}
                      </div>
                    )}

                    {(item.giftDescription || item.notes) && (
                      <div className="space-y-0.5 text-xs font-khmer bg-stone-50 rounded-xl px-3 py-2 border border-stone-100">
                        {item.giftDescription && (
                          <p className="text-stone-800 font-medium">🎁 {item.giftDescription}</p>
                        )}
                        {item.notes && <p className="text-stone-500">{item.notes}</p>}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Mobile Totals Footer */}
              <div className="p-4 bg-stone-50 border-t-2 border-stone-200 flex items-center justify-between gap-2">
                <span className="text-xs font-khmer font-bold text-stone-700">
                  សរុប ({filteredSummary.count} កំណត់ត្រា)
                </span>
                <div className="text-right font-mono text-xs font-bold space-x-2">
                  <span className="text-emerald-800">{formatUsd(filteredSummary.totalUsd)}</span>
                  <span className="text-amber-800">{formatKhr(filteredSummary.totalKhr)}</span>
                </div>
              </div>
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500 font-khmer">
                  <th className="py-3 px-4 font-semibold">លេខ #</th>
                  <th className="py-3 px-4 font-semibold">ឈ្មោះភ្ញៀវ (Guest)</th>
                  <th className="py-3 px-4 font-semibold">ខាង (Side)</th>
                  <th className="py-3 px-4 font-semibold">ប្រភេទ (Type)</th>
                  <th className="py-3 px-4 font-semibold text-right">USD ($)</th>
                  <th className="py-3 px-4 font-semibold text-right">KHR (៛)</th>
                  <th className="py-3 px-4 font-semibold">វិធី (Method)</th>
                  <th className="py-3 px-4 font-semibold">កាដូ / កំណត់ចំណាំ</th>
                  <th className="py-3 px-4 font-semibold text-right">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs sm:text-sm">
                {gifts.map((item) => {
                  const sideMeta = SIDE_LABELS[item.side] || SIDE_LABELS.SHARED;
                  const typeMeta = TYPE_LABELS[item.giftType] || TYPE_LABELS.MONEY;
                  const methodMeta = METHOD_LABELS[item.paymentMethod] || METHOD_LABELS.CASH;
                  const dateStr = new Date(item.receivedAt).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  return (
                    <tr key={item.id} className="hover:bg-stone-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-xs text-stone-500 whitespace-nowrap">
                        {item.envelopeNumber ? `#${item.envelopeNumber}` : '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-khmer font-semibold text-stone-900">
                          {item.guestName}
                        </div>
                        <div className="text-[11px] text-stone-400 font-mono mt-0.5">
                          {dateStr}
                          {item.recordedBy ? ` · ${item.recordedBy}` : ''}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-khmer font-medium border ${sideMeta.badge}`}
                        >
                          {sideMeta.km}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-khmer font-medium border ${typeMeta.badge}`}
                        >
                          {typeMeta.km}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-emerald-800 whitespace-nowrap">
                        {item.amountUsd > 0 ? formatUsd(item.amountUsd) : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-amber-800 whitespace-nowrap">
                        {item.amountKhr > 0 ? formatKhr(item.amountKhr) : '—'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs font-khmer text-stone-600">
                        {item.giftType === 'GIFT' ? '—' : methodMeta.km}
                      </td>
                      <td className="py-3.5 px-4 max-w-[240px]">
                        {item.giftDescription && (
                          <p className="text-xs font-khmer text-stone-800 font-medium truncate" title={item.giftDescription}>
                            🎁 {item.giftDescription}
                          </p>
                        )}
                        {item.notes && (
                          <p className="text-[11px] font-khmer text-stone-500 truncate" title={item.notes}>
                            {item.notes}
                          </p>
                        )}
                        {!item.giftDescription && !item.notes && (
                          <span className="text-stone-300">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="p-1.5 rounded-lg border border-stone-200 text-stone-600 hover:border-[#d4af37] hover:text-stone-900 transition-colors cursor-pointer"
                            aria-label={`Edit ${item.guestName}`}
                            title="កែប្រែ (Edit)"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="p-1.5 rounded-lg border border-stone-200 text-rose-600 hover:border-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                            aria-label={`Delete ${item.guestName}`}
                            title="លុប (Delete)"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-stone-50 border-t-2 border-stone-200 font-bold text-xs sm:text-sm">
                  <td colSpan={4} className="py-3.5 px-4 font-khmer text-stone-700">
                    សរុបក្នុងតារាង ({filteredSummary.count} កំណត់ត្រា)
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-emerald-800 whitespace-nowrap">
                    {formatUsd(filteredSummary.totalUsd)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-amber-800 whitespace-nowrap">
                    {formatKhr(filteredSummary.totalKhr)}
                  </td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            </table>
          </div>
          </>
        )}
      </div>

      {/* Native Modal Dialog for Add / Edit Gift Entry */}
      <dialog
        ref={dialogRef}
        aria-labelledby="gift-dialog-title"
        className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-2xl bg-white p-0 shadow-2xl border border-stone-200 text-stone-900"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
          <h1 id="gift-dialog-title" className="text-base sm:text-lg font-bold font-khmer text-stone-900">
            {editingGiftId
              ? 'កែប្រែកំណត់ត្រាចំណងដៃ (Edit Gift Entry)'
              : 'កត់ត្រាចំណងដៃថ្មី (Record Gift & Money)'}
          </h1>
          <button
            type="button"
            onClick={closeModal}
            aria-label="បិទផ្ទាំង (Close)"
            className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-4">
          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-khmer"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Optional link to existing guest */}
          {guestOptions.length > 0 && (
            <div>
              <label
                htmlFor="gift-guest-select"
                className="block text-xs font-khmer font-medium text-stone-600 mb-1"
              >
                ជ្រើសរើសពីបញ្ជីភ្ញៀវ (ស្រេចចិត្ត / Optional Guest Link)
              </label>
              <select
                id="gift-guest-select"
                name="guestId"
                value={form.guestId}
                onChange={(e) => handleGuestSelect(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-khmer bg-white outline-none focus:border-[#d4af37]"
              >
                <option value="">-- ភ្ញៀវទូទៅ / វាយបញ្ចូលឈ្មោះដោយផ្ទាល់ --</option>
                {guestOptions.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.nameKm}
                    {g.nameEn && g.nameEn !== g.nameKm ? ` (${g.nameEn})` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Guest Name & Envelope # */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="gift-guest-name"
                className="block text-xs font-khmer font-medium text-stone-700 mb-1"
              >
                ឈ្មោះភ្ញៀវ (Guest Name) <span className="text-rose-600" aria-hidden="true">*</span>
              </label>
              <input
                ref={firstInputRef}
                id="gift-guest-name"
                name="guestName"
                type="text"
                required
                value={form.guestName}
                onChange={(e) => setForm((prev) => ({ ...prev, guestName: e.target.value }))}
                placeholder="ឧ. លោក សុខ ដារ៉ា និងភរិយា"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37]"
              />
            </div>

            <div>
              <label
                htmlFor="gift-envelope"
                className="block text-xs font-khmer font-medium text-stone-700 mb-1"
              >
                លេខសំបុត្រ (Env #)
              </label>
              <input
                id="gift-envelope"
                name="envelopeNumber"
                type="text"
                value={form.envelopeNumber}
                onChange={(e) => setForm((prev) => ({ ...prev, envelopeNumber: e.target.value }))}
                placeholder="001"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-mono outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>

          {/* Side & Gift Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <fieldset>
              <legend className="text-xs font-khmer font-medium text-stone-700 mb-1.5">
                ខាងណា (Side)
              </legend>
              <div className="grid grid-cols-3 gap-1.5">
                {(['BRIDE', 'GROOM', 'SHARED'] as SideType[]).map((s) => (
                  <label
                    key={s}
                    className={`flex items-center justify-center px-2 py-2 rounded-xl border text-xs font-khmer font-medium cursor-pointer transition-colors ${
                      form.side === s
                        ? 'bg-[#8c1d40] text-white border-[#8c1d40]'
                        : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="side"
                      value={s}
                      checked={form.side === s}
                      onChange={() => setForm((prev) => ({ ...prev, side: s }))}
                      className="sr-only"
                    />
                    {SIDE_LABELS[s].km}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-xs font-khmer font-medium text-stone-700 mb-1.5">
                ប្រភេទចំណងដៃ (Type)
              </legend>
              <div className="grid grid-cols-3 gap-1.5">
                {(['MONEY', 'GIFT', 'BOTH'] as GiftCategory[]).map((t) => (
                  <label
                    key={t}
                    className={`flex items-center justify-center px-2 py-2 rounded-xl border text-xs font-khmer font-medium cursor-pointer transition-colors ${
                      form.giftType === t
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="giftType"
                      value={t}
                      checked={form.giftType === t}
                      onChange={() => setForm((prev) => ({ ...prev, giftType: t }))}
                      className="sr-only"
                    />
                    {TYPE_LABELS[t].km}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          {/* Money Inputs (shown for MONEY or BOTH) */}
          {form.giftType !== 'GIFT' && (
            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="gift-amount-usd"
                    className="block text-xs font-khmer font-medium text-stone-700 mb-1"
                  >
                    ចំនួនប្រាក់ដុល្លារ (USD $)
                  </label>
                  <input
                    id="gift-amount-usd"
                    name="amountUsd"
                    type="text"
                    inputMode="decimal"
                    value={form.amountUsd}
                    onChange={(e) => setForm((prev) => ({ ...prev, amountUsd: e.target.value }))}
                    placeholder="0"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm font-mono outline-none focus:border-[#d4af37]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="gift-amount-khr"
                    className="block text-xs font-khmer font-medium text-stone-700 mb-1"
                  >
                    ចំនួនប្រាក់រៀល (KHR ៛)
                  </label>
                  <input
                    id="gift-amount-khr"
                    name="amountKhr"
                    type="text"
                    inputMode="numeric"
                    value={form.amountKhr}
                    onChange={(e) => setForm((prev) => ({ ...prev, amountKhr: e.target.value }))}
                    placeholder="0"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm font-mono outline-none focus:border-[#d4af37]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="gift-payment-method"
                  className="block text-xs font-khmer font-medium text-stone-700 mb-1"
                >
                  វិធីទទួលប្រាក់ (Payment Method)
                </label>
                <select
                  id="gift-payment-method"
                  name="paymentMethod"
                  value={form.paymentMethod}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      paymentMethod: e.target.value as PaymentMethodType,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm font-khmer outline-none focus:border-[#d4af37]"
                >
                  <option value="CASH">សាច់ប្រាក់ / ហោប៉ៅ (Cash)</option>
                  <option value="ABA">ABA Bank / KHQR</option>
                  <option value="ACLEDA">ACLEDA Bank</option>
                  <option value="WING">Wing</option>
                  <option value="OTHER">ផ្សេងៗ (Other)</option>
                </select>
              </div>
            </div>
          )}

          {/* Gift Description (shown for GIFT or BOTH) */}
          {form.giftType !== 'MONEY' && (
            <div>
              <label
                htmlFor="gift-description"
                className="block text-xs font-khmer font-medium text-stone-700 mb-1"
              >
                ព័ត៌មានវត្ថុអនុស្សាវរីយ៍ / កាដូ (Gift Description)
              </label>
              <input
                id="gift-description"
                name="giftDescription"
                type="text"
                value={form.giftDescription}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, giftDescription: e.target.value }))
                }
                placeholder="ឧ. ចិញ្ចៀនមាស, ស្រាក្រហម ១ ឈុត, ឆ្នាំងដាំបាយ..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37]"
              />
            </div>
          )}

          {/* Notes */}
          <div>
            <label
              htmlFor="gift-notes"
              className="block text-xs font-khmer font-medium text-stone-700 mb-1"
            >
              កំណត់ចំណាំបន្ថែម (Notes)
            </label>
            <textarea
              id="gift-notes"
              name="notes"
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="កំណត់ចំណាំផ្សេងៗ..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-khmer outline-none focus:border-[#d4af37]"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-khmer font-medium text-stone-600 hover:bg-stone-100 cursor-pointer"
            >
              បោះបង់ (Cancel)
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-khmer font-bold bg-[#8c1d40] text-white hover:bg-[#731734] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting
                ? 'កំពុងរក្សាទុក...'
                : editingGiftId
                  ? 'រក្សាទុកការកែប្រែ (Save Changes)'
                  : 'រក្សាទុកកំណត់ត្រា (Save Entry)'}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}

