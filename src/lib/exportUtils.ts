import * as XLSX from 'xlsx';

export interface ExportColumn<T> {
  header: string;
  accessor: (row: T, index: number) => string | number | null | undefined;
  align?: 'left' | 'right' | 'center';
}

export interface ExportSummaryItem {
  label: string;
  value: string;
}

export interface ExcelSheetConfig<T = Record<string, unknown>> {
  name: string;
  columns: ExportColumn<T>[];
  rows: T[];
  footerRow?: (string | number)[];
}

export interface PdfExportOptions<T> {
  filename: string;
  title: string;
  subtitle?: string;
  summary?: ExportSummaryItem[];
  columns: ExportColumn<T>[];
  rows: T[];
  footerRow?: (string | number)[];
  orientation?: 'portrait' | 'landscape';
}

function getDateStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function sanitizeSheetName(name: string): string {
  return name.replace(/[\\/?*[\]:]/g, '').slice(0, 31) || 'Sheet1';
}

function escapeHtml(val: unknown): string {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Exports one or more sheets to an Excel (.xlsx) workbook with auto-sized columns.
 */
export function exportSheetsToExcel(
  filename: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sheets: ExcelSheetConfig<any>[]
): void {
  const workbook = XLSX.utils.book_new();

  for (const sheet of sheets) {
    const headerRow = sheet.columns.map((col) => col.header);
    const dataRows = sheet.rows.map((row, idx) =>
      sheet.columns.map((col) => {
        const value = col.accessor(row, idx);
        return value === null || value === undefined ? '' : value;
      })
    );

    const aoa: (string | number)[][] = [headerRow, ...dataRows];
    if (sheet.footerRow && sheet.footerRow.length > 0) {
      aoa.push(sheet.footerRow);
    }

    const worksheet = XLSX.utils.aoa_to_sheet(aoa);

    // Auto-calculate comfortable column widths
    const colWidths = sheet.columns.map((col, colIdx) => {
      let maxLen = col.header.length;
      for (const row of aoa.slice(1)) {
        const cell = row[colIdx];
        const cellLen = cell !== undefined && cell !== null ? String(cell).length : 0;
        if (cellLen > maxLen) maxLen = cellLen;
      }
      return { wch: Math.min(Math.max(maxLen + 4, 10), 48) };
    });
    worksheet['!cols'] = colWidths;

    XLSX.utils.book_append_sheet(workbook, worksheet, sanitizeSheetName(sheet.name));
  }

  const safeFile = filename.endsWith('.xlsx')
    ? filename
    : `${filename}-${getDateStamp()}.xlsx`;

  XLSX.writeFile(workbook, safeFile);
}

/**
 * Convenience wrapper for exporting a single table to Excel (.xlsx).
 */
export function exportTableToExcel<T>(options: {
  filename: string;
  sheetName: string;
  columns: ExportColumn<T>[];
  rows: T[];
  footerRow?: (string | number)[];
}): void {
  exportSheetsToExcel(options.filename, [
    {
      name: options.sheetName,
      columns: options.columns,
      rows: options.rows,
      footerRow: options.footerRow,
    },
  ]);
}

/**
 * Exports a table + optional summary to a crisp, Khmer-Unicode-safe PDF
 * using a hidden print iframe (avoids popup blockers & preserves OpenType Khmer ligatures).
 */
export function exportTableToPdf<T>(options: PdfExportOptions<T>): void {
  const {
    filename,
    title,
    subtitle,
    summary = [],
    columns,
    rows,
    footerRow,
    orientation = 'landscape',
  } = options;

  const generatedAt = new Date().toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const summaryHtml =
    summary.length > 0
      ? `<div class="summary-grid">${summary
          .map(
            (item) => `
          <div class="summary-card">
            <div class="summary-label">${escapeHtml(item.label)}</div>
            <div class="summary-value">${escapeHtml(item.value)}</div>
          </div>`
          )
          .join('')}</div>`
      : '';

  const headerCells = columns
    .map(
      (col) =>
        `<th style="text-align:${col.align || 'left'}">${escapeHtml(col.header)}</th>`
    )
    .join('');

  const bodyRows =
    rows.length > 0
      ? rows
          .map(
            (row, idx) =>
              `<tr>${columns
                .map((col) => {
                  const val = col.accessor(row, idx);
                  return `<td style="text-align:${col.align || 'left'}">${escapeHtml(val)}</td>`;
                })
                .join('')}</tr>`
          )
          .join('')
      : `<tr><td colspan="${columns.length}" style="text-align:center;color:#78716c;padding:20px;">មិនមានទិន្នន័យ (No records)</td></tr>`;

  const footerHtml =
    footerRow && footerRow.length > 0
      ? `<tfoot><tr>${columns
          .map(
            (col, i) =>
              `<td style="text-align:${col.align || 'left'}">${escapeHtml(footerRow[i] ?? '')}</td>`
          )
          .join('')}</tr></tfoot>`
      : '';

  const html = `<!DOCTYPE html>
<html lang="km">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(filename)}-${getDateStamp()}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4 ${orientation};
      margin: 12mm;
    }
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      padding: 0;
      font-family: 'Kantumruy Pro', 'Noto Sans Khmer', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #1c1917;
      font-size: 11px;
      line-height: 1.55;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      border-bottom: 2px solid #8c1d40;
      padding-bottom: 10px;
      margin-bottom: 14px;
    }
    .title {
      font-size: 18px;
      font-weight: 700;
      color: #8c1d40;
      margin: 0;
    }
    .subtitle {
      font-size: 11px;
      color: #57534e;
      margin: 3px 0 0;
    }
    .meta {
      text-align: right;
      font-size: 10px;
      color: #78716c;
    }
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
      gap: 8px;
      margin-bottom: 14px;
    }
    .summary-card {
      background: #fafaf9;
      border: 1px solid #e7e5e4;
      border-radius: 8px;
      padding: 8px 10px;
    }
    .summary-label {
      font-size: 10px;
      color: #78716c;
    }
    .summary-value {
      font-size: 14px;
      font-weight: 700;
      color: #1c1917;
      margin-top: 2px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10.5px;
    }
    thead {
      display: table-header-group;
    }
    tfoot {
      display: table-footer-group;
    }
    th {
      background: #8c1d40;
      color: #ffffff;
      font-weight: 600;
      padding: 7px 8px;
      border: 1px solid #8c1d40;
      white-space: nowrap;
    }
    td {
      padding: 6px 8px;
      border: 1px solid #e7e5e4;
      vertical-align: top;
      word-break: break-word;
    }
    tbody tr:nth-child(even) {
      background: #fafaf9;
    }
    tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    tfoot td {
      background: #f5f5f4;
      font-weight: 700;
      border-top: 2px solid #a8a29e;
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1 class="title">${escapeHtml(title)}</h1>
      ${subtitle ? `<p class="subtitle">${escapeHtml(subtitle)}</p>` : ''}
    </div>
    <div class="meta">
      <div>Generated: ${escapeHtml(generatedAt)}</div>
      <div>Total rows: ${rows.length}</div>
    </div>
  </div>
  ${summaryHtml}
  <table>
    <thead><tr>${headerCells}</tr></thead>
    <tbody>${bodyRows}</tbody>
    ${footerHtml}
  </table>
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentWindow?.document;
  if (!iframeDoc || !iframe.contentWindow) {
    document.body.removeChild(iframe);
    return;
  }

  iframeDoc.open();
  iframeDoc.write(html);
  iframeDoc.close();

  const previousTitle = document.title;
  document.title = `${filename}-${getDateStamp()}`;

  const triggerPrint = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      document.title = previousTitle;
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 1500);
    }
  };

  if (iframeDoc.fonts && iframeDoc.fonts.ready) {
    iframeDoc.fonts.ready.then(() => {
      setTimeout(triggerPrint, 150);
    });
  } else {
    setTimeout(triggerPrint, 400);
  }
}

