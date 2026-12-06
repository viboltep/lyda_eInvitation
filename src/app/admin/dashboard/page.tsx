'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  Gift,
  TrendingUp,
  Upload,
  MessageSquareHeart,
  Heart,
} from 'lucide-react';
import ExportButtons from '@/components/dashboard/ExportButtons';
import MobileFloatingAddButton from '@/components/dashboard/MobileFloatingAddButton';
import {
  exportSheetsToExcel,
  exportTableToPdf,
  type ExportColumn,
} from '@/lib/exportUtils';

interface DashboardMetrics {
  totalGuests: number;
  totalMaxAttendees: number;
  totalInvitations: number;
  attendingCount: number;
  expectedAttendees: number;
  declinedCount: number;
  undecidedCount: number;
  noResponseCount: number;
  responseRate: number;
  totalGiftRecords?: number;
  totalGiftUsd?: number;
  totalGiftKhr?: number;
}

interface StatusItem {
  name: string;
  value: number;
  color: string;
}

interface GroupStatItem {
  id: string;
  name: string;
  guestCount: number;
  totalSeats: number;
}

interface RecentWish {
  id: string;
  guestName: string;
  message: string;
  relationship?: string | null;
  createdAt: string;
}

interface DashboardData {
  metrics: DashboardMetrics;
  statusDistribution: StatusItem[];
  groupStats: GroupStatItem[];
  recentWishes?: RecentWish[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [weddingId, setWeddingId] = useState('');
  const [weddingTitle, setWeddingTitle] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const wRes = await fetch('/api/weddings');
        if (!wRes.ok) return;
        const wData = await wRes.json();
        const firstWedding = wData.weddings?.[0];
        if (firstWedding?.id) {
          setWeddingId(firstWedding.id);
          setWeddingTitle(firstWedding.title || '');
          const repRes = await fetch(`/api/weddings/${firstWedding.id}/reports`);
          if (repRes.ok) {
            const repData = await repRes.json();
            setData(repData);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const m: DashboardMetrics = data?.metrics || {
    totalGuests: 0,
    totalMaxAttendees: 0,
    totalInvitations: 0,
    attendingCount: 0,
    expectedAttendees: 0,
    declinedCount: 0,
    undecidedCount: 0,
    noResponseCount: 0,
    responseRate: 0,
    totalGiftRecords: 0,
    totalGiftUsd: 0,
    totalGiftKhr: 0,
  };

  const statCards = [
    {
      title: 'ភ្ញៀវសរុប (Total Guests)',
      value: m.totalGuests,
      sub: `${m.totalMaxAttendees} កៅអីកំណត់សរុប (Seats allocated)`,
      icon: Users,
      color: 'text-blue-600 bg-blue-50 border-blue-200',
    },
    {
      title: 'បានឆ្លើយតបចូលរួម (Attending)',
      value: m.attendingCount,
      sub: `ចំនួនភ្ញៀវរំពឹងទុក: ${m.expectedAttendees} នាក់`,
      icon: UserCheck,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    },
    {
      title: 'មិនអាចចូលរួម (Declined)',
      value: m.declinedCount,
      sub: 'បានជូនដំណឹងរួចរាល់',
      icon: UserX,
      color: 'text-rose-600 bg-rose-50 border-rose-200',
    },
    {
      title: 'មិនទាន់ច្បាស់ (Undecided)',
      value: m.undecidedCount,
      sub: `${m.noResponseCount} នាក់មិនទាន់ឆ្លើយតប`,
      icon: Clock,
      color: 'text-amber-600 bg-amber-50 border-amber-200',
    },
    {
      title: 'សៀវភៅចំណងដៃ (Gift & Money)',
      value: `$${(m.totalGiftUsd || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}`,
      sub: `${(m.totalGiftKhr || 0).toLocaleString('en-US')} ៛ · ${m.totalGiftRecords || 0} កំណត់ត្រា`,
      icon: Gift,
      color: 'text-purple-600 bg-purple-50 border-purple-200',
    },
    {
      title: 'អត្រាឆ្លើយតប (Response Rate)',
      value: `${m.responseRate}%`,
      sub: `សំបុត្រអញ្ជើញសរុប: ${m.totalInvitations}`,
      icon: TrendingUp,
      color: 'text-amber-700 bg-amber-50 border-amber-300',
    },
  ];

  const handleExportDashboardExcel = () => {
    const kpiRows = [
      { metric: 'ភ្ញៀវសរុប (Total Guests)', value: m.totalGuests },
      { metric: 'កៅអីកំណត់សរុប (Allocated Seats)', value: m.totalMaxAttendees },
      { metric: 'ចូលរួម (Attending)', value: m.attendingCount },
      { metric: 'ភ្ញៀវរំពឹងទុក (Expected Attendees)', value: m.expectedAttendees },
      { metric: 'មិនចូលរួម (Declined)', value: m.declinedCount },
      { metric: 'មិនទាន់ឆ្លើយ (No Response)', value: m.noResponseCount },
      { metric: 'អត្រាឆ្លើយតប (Response Rate)', value: `${m.responseRate}%` },
      { metric: 'ចំណងដៃសរុប USD (Gift USD)', value: m.totalGiftUsd || 0 },
      { metric: 'ចំណងដៃសរុប KHR (Gift KHR)', value: m.totalGiftKhr || 0 },
    ];
    const kpiCols: ExportColumn<{ metric: string; value: string | number }>[] = [
      { header: 'សូចនាករ (Metric)', accessor: (r) => r.metric },
      { header: 'តម្លៃ (Value)', accessor: (r) => r.value, align: 'right' },
    ];
    const groupCols: ExportColumn<GroupStatItem>[] = [
      { header: 'ក្រុមភ្ញៀវ (Group)', accessor: (g) => g.name },
      { header: 'ចំនួនភ្ញៀវ (Guests)', accessor: (g) => g.guestCount, align: 'center' },
      { header: 'កៅអីសរុប (Seats)', accessor: (g) => g.totalSeats, align: 'center' },
    ];
    exportSheetsToExcel('wedding-dashboard-overview', [
      { name: 'Dashboard Summary', columns: kpiCols, rows: kpiRows },
      { name: 'Guest Groups', columns: groupCols, rows: data?.groupStats || [] },
    ]);
  };

  const handleExportDashboardPdf = () => {
    const groupCols: ExportColumn<GroupStatItem>[] = [
      { header: '#', accessor: (_g, idx) => idx + 1, align: 'center' },
      { header: 'ក្រុមភ្ញៀវ (Guest Group)', accessor: (g) => g.name },
      { header: 'ចំនួនភ្ញៀវ (Guests)', accessor: (g) => g.guestCount, align: 'center' },
      { header: 'កៅអីកំណត់សរុប (Seats)', accessor: (g) => g.totalSeats, align: 'center' },
    ];
    exportTableToPdf({
      filename: 'wedding-dashboard-overview',
      title: 'ផ្ទាំងគ្រប់គ្រងទូទៅ (Dashboard Overview)',
      subtitle: weddingTitle || 'ពិធីមង្គលការ',
      orientation: 'portrait',
      summary: [
        { label: 'ភ្ញៀវសរុប (Guests)', value: `${m.totalGuests}` },
        { label: 'ចូលរួម (Attending)', value: `${m.attendingCount} (${m.expectedAttendees} នាក់)` },
        { label: 'មិនចូលរួម (Declined)', value: `${m.declinedCount}` },
        { label: 'អត្រាឆ្លើយតប', value: `${m.responseRate}%` },
        {
          label: 'ចំណងដៃសរុប (USD)',
          value: `$${(m.totalGiftUsd || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}`,
        },
      ],
      columns: groupCols,
      rows: data?.groupStats || [],
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-bold font-khmer text-stone-900">
            ផ្ទាំងគ្រប់គ្រងទូទៅ (Dashboard Overview)
          </h1>
          <p className="text-xs text-stone-500 font-khmer mt-0.5">
            {weddingTitle || 'ពិធីមង្គលការ តារ៉ាឌួង & សំ លីដា'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MobileFloatingAddButton
            href="/admin/guests"
            label="បន្ថែមភ្ញៀវ (Add Guest)"
            desktopClassName="items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-khmer font-bold bg-[#8c1d40] text-white hover:bg-[#731734] shadow-xs transition-colors"
          />

          <Link
            href="/admin/guests/import"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-khmer font-medium bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 transition-colors shadow-xs"
          >
            <Upload className="w-4 h-4 text-stone-500" />
            <span>នាំចូល (Import CSV)</span>
          </Link>

          {weddingId && (
            <ExportButtons
              onExportExcel={handleExportDashboardExcel}
              onExportPdf={handleExportDashboardPdf}
              disabled={!data}
            />
          )}
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium font-khmer text-stone-500">
                  {card.title}
                </span>
                <div className={`p-2.5 rounded-xl border ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-3xl font-extrabold text-stone-900 font-mono">
                  {card.value}
                </span>
                <p className="text-xs text-stone-400 font-khmer mt-1">
                  {card.sub}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Breakdown by Guest Group & RSVP status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* RSVP Status Breakdown Card */}
        <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <h3 className="text-base font-bold font-khmer text-stone-800 mb-4">
            ស្ថានភាពការបញ្ជាក់វត្តមាន (RSVP Breakdown)
          </h3>

          <div className="space-y-4">
            {data?.statusDistribution?.map((item, i) => {
              const total = m.totalInvitations || 1;
              const pct = Math.round((item.value / total) * 100);

              return (
                <div key={i}>
                  <div className="flex justify-between items-center text-xs font-khmer mb-1">
                    <span className="font-medium text-stone-700">{item.name}</span>
                    <span className="font-bold text-stone-900">
                      {item.value} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Group Allocation Breakdown Card */}
        <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <h3 className="text-base font-bold font-khmer text-stone-800 mb-4">
            ក្រុមភ្ញៀវកិត្តិយស (Guest Groups Distribution)
          </h3>

          <div className="space-y-3">
            {data?.groupStats?.map((group) => (
              <div
                key={group.id}
                className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-100"
              >
                <div>
                  <p className="text-xs sm:text-sm font-bold font-khmer text-stone-800">
                    {group.name}
                  </p>
                  <p className="text-[11px] text-stone-400 font-khmer">
                    ចំនួនភ្ញៀវ: {group.guestCount} នាក់
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-extrabold text-[#8c1d40] font-mono">
                    {group.totalSeats}
                  </span>
                  <span className="text-[11px] text-stone-500 font-khmer block">
                    កៅអីបម្រុង
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Blessing Wishes Card */}
      <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold font-khmer text-stone-800 flex items-center gap-2">
            <MessageSquareHeart className="w-5 h-5 text-[#8c1d40]" />
            <span>ពាក្យជូនពរថ្មីៗ (Recent Blessing Messages)</span>
          </h3>
          <Link
            href="/admin/guestbook"
            className="text-xs font-khmer font-semibold text-[#8c1d40] hover:underline"
          >
            មើលទាំងអស់ (View All) →
          </Link>
        </div>

        {!data?.recentWishes || data.recentWishes.length === 0 ? (
          <p className="text-xs text-stone-400 font-khmer py-4 text-center">
            មិនទាន់មានពាក្យជូនពរនៅឡើយទេ
          </p>
        ) : (
          <div className="space-y-3">
            {data.recentWishes.map((wish) => (
              <div
                key={wish.id}
                className="p-3.5 rounded-xl bg-stone-50 border border-stone-100"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold font-khmer text-stone-900">
                    <Heart className="w-3.5 h-3.5 fill-[#d4af37] text-[#d4af37]" />
                    {wish.guestName}
                  </span>
                  {wish.relationship && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                      {wish.relationship}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm font-khmer text-stone-600 leading-relaxed">
                  {wish.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
