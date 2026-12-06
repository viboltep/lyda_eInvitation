'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Gift } from 'lucide-react';
import ExportButtons from '@/components/dashboard/ExportButtons';
import {
  exportSheetsToExcel,
  exportTableToPdf,
  type ExportColumn,
} from '@/lib/exportUtils';

interface ReportMetrics {
  totalInvitations?: number;
  expectedAttendees?: number;
  responseRate?: number;
  totalGiftRecords?: number;
  totalGiftUsd?: number;
  totalGiftKhr?: number;
}

interface ReportGroupStat {
  id: string;
  name: string;
  guestCount: number;
  totalSeats: number;
}

interface ReportData {
  metrics?: ReportMetrics;
  groupStats?: ReportGroupStat[];
}

export default function AdminReportsPage() {
  const [weddingId, setWeddingId] = useState('');
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      try {
        const wRes = await fetch('/api/weddings');
        const wData = await wRes.json();
        const firstWedding = wData.weddings?.[0];
        if (firstWedding?.id) {
          setWeddingId(firstWedding.id);
          const repRes = await fetch(`/api/weddings/${firstWedding.id}/reports`);
          const rep = await repRes.json();
          setReportData(rep);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const m = reportData?.metrics || {};
  const groupStats = reportData?.groupStats || [];

  const handleExportReportExcel = () => {
    const summaryRows = [
      { metric: 'សំបុត្រអញ្ជើញសរុប (Total Invitations)', value: m.totalInvitations || 0 },
      { metric: 'ភ្ញៀវរំពឹងទុកចូលរួម (Expected Attendees)', value: m.expectedAttendees || 0 },
      { metric: 'អត្រាឆ្លើយតប RSVP (Response Rate %)', value: `${m.responseRate || 0}%` },
      { metric: 'ប្រាក់ចំណងដៃសរុប USD (Total Gift USD)', value: m.totalGiftUsd || 0 },
      { metric: 'ប្រាក់ចំណងដៃសរុប KHR (Total Gift KHR)', value: m.totalGiftKhr || 0 },
      { metric: 'ចំនួនកំណត់ត្រាចំណងដៃ (Gift Entries)', value: m.totalGiftRecords || 0 },
    ];

    const summaryCols: ExportColumn<{ metric: string; value: string | number }>[] = [
      { header: 'សូចនាករ (Metric)', accessor: (r) => r.metric },
      { header: 'តម្លៃ (Value)', accessor: (r) => r.value, align: 'right' },
    ];

    const groupCols: ExportColumn<ReportGroupStat>[] = [
      { header: '#', accessor: (_g, idx) => idx + 1, align: 'center' },
      { header: 'ក្រុមភ្ញៀវ (Guest Group)', accessor: (g) => g.name },
      { header: 'ចំនួនភ្ញៀវ (Guests)', accessor: (g) => g.guestCount, align: 'center' },
      { header: 'កៅអីបម្រុង (Total Seats)', accessor: (g) => g.totalSeats, align: 'center' },
    ];

    exportSheetsToExcel('wedding-analytics-report', [
      { name: 'Executive Summary', columns: summaryCols, rows: summaryRows },
      { name: 'Seat Allocations', columns: groupCols, rows: groupStats },
    ]);
  };

  const handleExportReportPdf = () => {
    const groupCols: ExportColumn<ReportGroupStat>[] = [
      { header: '#', accessor: (_g, idx) => idx + 1, align: 'center' },
      { header: 'ក្រុមភ្ញៀវ (Guest Group)', accessor: (g) => g.name },
      { header: 'ចំនួនភ្ញៀវ / សំបុត្រ (Guests)', accessor: (g) => g.guestCount, align: 'center' },
      { header: 'កៅអីបម្រុងសរុប (Total Seats)', accessor: (g) => g.totalSeats, align: 'center' },
    ];

    const totalGroupGuests = groupStats.reduce((sum, g) => sum + g.guestCount, 0);
    const totalGroupSeats = groupStats.reduce((sum, g) => sum + g.totalSeats, 0);

    exportTableToPdf({
      filename: 'wedding-analytics-report',
      title: 'របាយការណ៍ និងស្ថិតិពិធីមង្គលការ (Wedding Reports & Analytics)',
      subtitle: 'ការវិភាគលម្អិតអំពីវត្តមានភ្ញៀវ ចំណងដៃ និងការបែងចែកកៅអី',
      orientation: 'portrait',
      summary: [
        { label: 'សំបុត្រអញ្ជើញសរុប', value: `${m.totalInvitations || 0}` },
        { label: 'ភ្ញៀវរំពឹងទុកចូលរួម', value: `${m.expectedAttendees || 0} នាក់` },
        { label: 'អត្រាឆ្លើយតប RSVP', value: `${m.responseRate || 0}%` },
        {
          label: 'ចំណងដៃសរុប (USD)',
          value: `$${(m.totalGiftUsd || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}`,
        },
        {
          label: 'ចំណងដៃសរុប (KHR)',
          value: `${(m.totalGiftKhr || 0).toLocaleString('en-US')} ៛`,
        },
      ],
      columns: groupCols,
      rows: groupStats,
      footerRow: ['TOTAL', `${groupStats.length} ក្រុម`, totalGroupGuests, totalGroupSeats],
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-bold font-khmer text-stone-900">
            របាយការណ៍ និងស្ថិតិ (Reports & Analytics)
          </h1>
          <p className="text-xs text-stone-500 font-khmer mt-0.5">
            ការវិភាគលម្អិតអំពីវត្តមានភ្ញៀវ អត្រាឆ្លើយតប និងការបែងចែកកៅអី
          </p>
        </div>

        {weddingId && (
          <ExportButtons
            onExportExcel={handleExportReportExcel}
            onExportPdf={handleExportReportPdf}
            disabled={!reportData}
          />
        )}
      </div>

      {/* Quantitative Summary Table */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-stone-50 border-b border-stone-200 font-khmer font-bold text-sm text-stone-800">
          តារាងសង្ខេបស្ថិតិទូទៅ (Executive Summary)
        </div>
        <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-100">
            <span className="text-xs font-khmer text-stone-500 block">សំបុត្រអញ្ជើញសរុប</span>
            <span className="text-2xl font-bold font-mono text-stone-900">{m.totalInvitations || 0}</span>
          </div>
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
            <span className="text-xs font-khmer text-emerald-700 block">ភ្ញៀវរំពឹងទុកចូលរួម</span>
            <span className="text-2xl font-bold font-mono text-emerald-800">{m.expectedAttendees || 0} នាក់</span>
          </div>
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
            <span className="text-xs font-khmer text-amber-700 block">អត្រាឆ្លើយតប RSVP</span>
            <span className="text-2xl font-bold font-mono text-amber-800">{m.responseRate || 0}%</span>
          </div>
        </div>
      </div>

      {/* Gift & Money Summary */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-stone-50 border-b border-stone-200 flex items-center justify-between gap-2">
          <span className="font-khmer font-bold text-sm text-stone-800 flex items-center gap-2">
            <Gift className="w-4 h-4 text-[#8c1d40]" />
            <span>សង្ខេបសៀវភៅចំណងដៃ (Gift &amp; Money Summary)</span>
          </span>
          <Link
            href="/admin/gifts"
            className="text-xs font-khmer font-semibold text-[#8c1d40] hover:underline"
          >
            បើកសៀវភៅចំណងដៃ →
          </Link>
        </div>
        <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
            <span className="text-xs font-khmer text-emerald-700 block">ប្រាក់សរុបជាដុល្លារ (USD)</span>
            <span className="text-2xl font-bold font-mono text-emerald-800">
              ${(m.totalGiftUsd || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
            <span className="text-xs font-khmer text-amber-700 block">ប្រាក់សរុបជារៀល (KHR)</span>
            <span className="text-2xl font-bold font-mono text-amber-800">
              {(m.totalGiftKhr || 0).toLocaleString('en-US')} ៛
            </span>
          </div>
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-100">
            <span className="text-xs font-khmer text-stone-500 block">ចំនួនកំណត់ត្រាសរុប (Entries)</span>
            <span className="text-2xl font-bold font-mono text-stone-900">
              {m.totalGiftRecords || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Group Allocations */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-6">
        <h3 className="text-base font-bold font-khmer text-stone-800 mb-4">
          ការបែងចែកកៅអីតាមក្រុមភ្ញៀវ (Seat Allocations by Guest Group)
        </h3>

        <div className="space-y-3">
          {reportData?.groupStats?.map((grp) => (
            <div
              key={grp.id}
              className="flex items-center justify-between p-3.5 rounded-xl bg-stone-50 border border-stone-200"
            >
              <div>
                <p className="font-bold text-sm font-khmer text-stone-900">{grp.name}</p>
                <p className="text-xs text-stone-500 font-khmer">
                  ចំនួនសំបុត្រ/ភ្ញៀវ: {grp.guestCount}
                </p>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold font-mono text-[#8c1d40]">{grp.totalSeats}</span>
                <span className="text-xs text-stone-400 block font-khmer">កៅអីបម្រុង</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
