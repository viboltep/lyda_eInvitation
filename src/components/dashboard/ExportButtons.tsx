'use client';

import React from 'react';
import { FileSpreadsheet, FileText } from 'lucide-react';

interface ExportButtonsProps {
  onExportExcel: () => void;
  onExportPdf: () => void;
  disabled?: boolean;
  compact?: boolean;
}

export default function ExportButtons({
  onExportExcel,
  onExportPdf,
  disabled = false,
  compact = false,
}: ExportButtonsProps) {
  const paddingClass = compact ? 'px-2.5 py-1.5' : 'px-3.5 py-2';

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={onExportExcel}
        disabled={disabled}
        className={`inline-flex items-center gap-1.5 ${paddingClass} rounded-xl text-xs font-khmer font-semibold bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed shadow-xs transition-colors cursor-pointer`}
        title="នាំចេញជាឯកសារ Excel (.xlsx)"
      >
        <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
        <span>Excel</span>
      </button>

      <button
        type="button"
        onClick={onExportPdf}
        disabled={disabled}
        className={`inline-flex items-center gap-1.5 ${paddingClass} rounded-xl text-xs font-khmer font-semibold bg-rose-50 border border-rose-200 text-[#8c1d40] hover:bg-rose-100 disabled:opacity-50 disabled:cursor-not-allowed shadow-xs transition-colors cursor-pointer`}
        title="នាំចេញជាឯកសារ PDF"
      >
        <FileText className="w-3.5 h-3.5 text-[#8c1d40]" />
        <span>PDF</span>
      </button>
    </div>
  );
}

