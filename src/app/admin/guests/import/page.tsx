'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  UploadCloud,
  Download,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';

interface ParsedGuestRow {
  nameKm: string;
  nameEn: string;
  phone: string;
  maxAttendees: number;
  notes: string;
}

interface RejectedRow {
  row: number;
  reason: string;
  data?: { nameKm?: string; nameEn?: string };
}

interface ImportResult {
  error?: string;
  importedCount?: number;
  rejectedCount?: number;
  rejectedRows?: RejectedRow[];
}

export default function AdminGuestImportPage() {
  const [weddingId, setWeddingId] = useState('');
  const [csvText, setCsvText] = useState('');
  const [parsedRows, setParsedRows] = useState<ParsedGuestRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  useEffect(() => {
    async function init() {
      const wRes = await fetch('/api/weddings');
      const wData = await wRes.json();
      const firstWedding = wData.weddings?.[0];
      if (firstWedding?.id) setWeddingId(firstWedding.id);
    }
    init();
  }, []);

  const sampleCsv = `Khmer Name,English Name,Phone,Seats,Notes
លោក គឹម សេង,Mr. Kim Seng,012999111,2,មិត្តភក្តិវិទ្យាល័យ
អ្នកស្រី សុខុម ផល្លា,Mrs. Sokhom Phalla,097888222,3,សាច់ញាតិខាងស្រី
លោក ជា សុភា,Mr. Chea Sophea,011777333,2,សហការី`;

  const handleLoadSample = () => {
    setCsvText(sampleCsv);
    parseCsv(sampleCsv);
  };

  const parseCsv = (text: string) => {
    const lines = text.trim().split('\n');
    if (lines.length <= 1) {
      setParsedRows([]);
      return;
    }

    const rows = [];
    // skip header row
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const cols = line.split(',').map((c) => c.replace(/^"|"$/g, '').trim());

      const rawKm = cols[0] || '';
      const rawEn = cols[1] || '';

      rows.push({
        nameKm: rawKm || rawEn,
        nameEn: rawEn || rawKm,
        phone: cols[2] || '',
        maxAttendees: parseInt(cols[3] || '2', 10) || 2,
        notes: cols[4] || '',
      });
    }

    setParsedRows(rows);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setCsvText(val);
    parseCsv(val);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setCsvText(content);
      parseCsv(content);
    };
    reader.readAsText(file);
  };

  const handleCommitImport = async () => {
    if (!weddingId || parsedRows.length === 0) return;
    setImporting(true);
    setImportResult(null);

    try {
      const res = await fetch(`/api/weddings/${weddingId}/guests/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows: parsedRows }),
      });

      const data = await res.json();
      setImportResult(data);
    } catch (err: unknown) {
      setImportResult({ error: err instanceof Error ? err.message : 'Import failed' });
    } finally {
      setImporting(false);
    }
  };

  const downloadTemplate = () => {
    const bom = '\uFEFF';
    const csvContent = bom + sampleCsv;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = window.URL.createObjectURL(blob);
    a.download = 'wedding_guest_template.csv';
    a.click();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-stone-200">
        <div>
          <Link
            href="/admin/guests"
            className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-800 font-khmer mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>ត្រឡប់ទៅបញ្ជីភ្ញៀវ (Back to Guests)</span>
          </Link>
          <h1 className="text-2xl font-bold font-khmer text-stone-900">
            នាំចូលបញ្ជីភ្ញៀវពី CSV (Bulk Guest Import)
          </h1>
        </div>

        <button
          type="button"
          onClick={downloadTemplate}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-khmer font-medium bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 shadow-xs cursor-pointer"
        >
          <Download className="w-4 h-4 text-stone-500" />
          <span>ទាញយកទម្រង់គំរូ (Download Template)</span>
        </button>
      </div>

      {/* Import Input Panel */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <label className="text-sm font-bold font-khmer text-stone-800">
            ចម្លង និងបិទភ្ជាប់ទិន្នន័យ CSV ឬជ្រើសរើសឯកសារ
          </label>
          <button
            type="button"
            onClick={handleLoadSample}
            className="text-xs font-khmer text-[#8c1d40] hover:underline cursor-pointer"
          >
            + ផ្ទុកទិន្នន័យគំរូជាឧទាហរណ៍ (Load Sample)
          </button>
        </div>

        <textarea
          rows={6}
          value={csvText}
          onChange={handleTextChange}
          placeholder="Khmer Name,English Name,Phone,Seats,Notes&#10;លោក គឹម សេង,Mr. Kim Seng,012999111,2,មិត្តភក្តិ..."
          className="w-full p-4 rounded-2xl border border-stone-200 text-xs sm:text-sm font-mono focus:border-[#d4af37] outline-none bg-stone-50/50"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-200 text-xs font-khmer text-stone-700 hover:bg-stone-50 cursor-pointer shadow-xs">
            <UploadCloud className="w-4 h-4 text-stone-500" />
            <span>ជ្រើសរើសឯកសារ CSV (.csv)</span>
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={handleCommitImport}
            disabled={importing || parsedRows.length === 0}
            className="px-6 py-2.5 rounded-xl font-khmer font-bold text-xs sm:text-sm text-stone-900 bg-gradient-to-r from-[#ffd700] via-[#d4af37] to-[#e6ca65] hover:from-[#ffe043] transition-all shadow-md cursor-pointer disabled:opacity-50"
          >
            {importing ? 'កំពុងនាំចូល...' : `នាំចូល ${parsedRows.length} នាក់ (Commit Import)`}
          </button>
        </div>
      </div>

      {/* Result feedback */}
      {importResult && (
        <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-sm animate-in fade-in">
          {importResult.error ? (
            <div className="flex items-center gap-2 text-rose-700 text-xs sm:text-sm font-khmer">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{importResult.error}</span>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2 text-emerald-700 text-sm font-bold font-khmer mb-2">
                <CheckCircle2 className="w-5 h-5" />
                <span>
                  នាំចូលដោយជោគជ័យ {importResult.importedCount} នាក់!
                  {(importResult.rejectedCount ?? 0) > 0 && ` (បដិសេធ ${importResult.rejectedCount} នាក់)`}
                </span>
              </div>

              {importResult.rejectedRows && importResult.rejectedRows.length > 0 && (
                <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-khmer space-y-1">
                  <p className="font-bold">បញ្ជីជួរដេកដែលបានបដិសេធ (Rejected Rows):</p>
                  {importResult.rejectedRows.map((r, idx) => (
                    <p key={idx}>
                      ជួរទី {r.row}: {r.reason} ({r.data?.nameKm || r.data?.nameEn})
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Live Table Preview */}
      {parsedRows.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-stone-50 border-b border-stone-200 font-khmer font-bold text-xs sm:text-sm text-stone-800 flex items-center justify-between">
            <span>ទិដ្ឋភាពទិន្នន័យត្រៀមនាំចូល ({parsedRows.length} នាក់)</span>
          </div>

          {/* Mobile Card Preview */}
          <div className="md:hidden divide-y divide-stone-100 font-khmer">
            {parsedRows.map((row, idx) => (
              <div key={idx} className="p-4 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[11px] font-mono text-stone-400 mr-1.5">
                      #{idx + 1}
                    </span>
                    <span className="font-bold text-sm text-stone-900 break-words">
                      {row.nameKm || row.nameEn}
                    </span>
                    {row.nameEn &&
                      row.nameEn.trim().toLowerCase() !== (row.nameKm || '').trim().toLowerCase() && (
                        <div className="text-[11px] text-stone-500 truncate">{row.nameEn}</div>
                      )}
                  </div>
                  <span className="shrink-0 px-2 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-[11px] font-mono font-bold text-stone-700">
                    {row.maxAttendees} កៅអី
                  </span>
                </div>
                {(row.phone || row.notes) && (
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-500">
                    {row.phone && <span className="font-mono">{row.phone}</span>}
                    {row.notes && <span className="truncate">{row.notes}</span>}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Desktop Table Preview */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-stone-50/50 border-b border-stone-100 text-stone-500 font-khmer">
                <tr>
                  <th className="py-2.5 px-4">#</th>
                  <th className="py-2.5 px-4">ឈ្មោះខ្មែរ</th>
                  <th className="py-2.5 px-4">ឈ្មោះអង់គ្លេស</th>
                  <th className="py-2.5 px-4">លេខទូរស័ព្ទ</th>
                  <th className="py-2.5 px-4 text-center">កៅអី</th>
                  <th className="py-2.5 px-4">កំណត់ចំណាំ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-khmer">
                {parsedRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-stone-50/60">
                    <td className="py-2.5 px-4 text-stone-400 font-mono">{idx + 1}</td>
                    <td className="py-2.5 px-4 font-bold text-stone-900">{row.nameKm}</td>
                    <td className="py-2.5 px-4 text-stone-600">{row.nameEn}</td>
                    <td className="py-2.5 px-4 font-mono text-stone-600">{row.phone || '—'}</td>
                    <td className="py-2.5 px-4 text-center font-mono font-bold">{row.maxAttendees}</td>
                    <td className="py-2.5 px-4 text-stone-500 text-xs">{row.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
