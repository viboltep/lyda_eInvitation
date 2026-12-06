import QRCode from 'qrcode';
import { toKhmerDigits } from '@/lib/i18n';

export interface InvitationCardVenue {
  nameKm?: string | null;
  nameEn?: string | null;
  addressKm?: string | null;
  addressEn?: string | null;
}

export interface InvitationCardWeddingInfo {
  title?: string | null;
  groomNameKm?: string | null;
  brideNameKm?: string | null;
  groomNameEn?: string | null;
  brideNameEn?: string | null;
  weddingDate?: string | Date | null;
  venue?: InvitationCardVenue | null;
}

export interface InvitationCardOptions {
  guestNameKm: string;
  guestNameEn?: string | null;
  invitationUrl: string;
  wedding?: InvitationCardWeddingInfo | null;
}

const CARD_WIDTH = 1080;
const CARD_HEIGHT = 1520;

const KHMER_DAYS = ['អាទិត្យ', 'ច័ន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍'];
const KHMER_MONTHS = [
  'មករា',
  'កុម្ភៈ',
  'មីនា',
  'មេសា',
  'ឧសភា',
  'មិថុនា',
  'កក្កដា',
  'សីហា',
  'កញ្ញា',
  'តុលា',
  'វិច្ឆិកា',
  'ធ្នូ',
];

function getPhnomPenhParts(dateInput?: string | Date | null) {
  const d = dateInput ? new Date(dateInput) : new Date('2026-12-27T17:00:00+07:00');
  const validDate = isNaN(d.getTime()) ? new Date('2026-12-27T17:00:00+07:00') : d;

  // Shift to UTC+7 (Asia/Phnom_Penh) reliably using UTC getters
  const ppMs = validDate.getTime() + 7 * 60 * 60 * 1000;
  const pp = new Date(ppMs);

  const weekdayIdx = pp.getUTCDay();
  const day = pp.getUTCDate();
  const monthIdx = pp.getUTCMonth();
  const year = pp.getUTCFullYear();
  const hour24 = pp.getUTCHours();
  const minute = pp.getUTCMinutes();

  const dateKm = `ថ្ងៃ${KHMER_DAYS[weekdayIdx]} ទី${toKhmerDigits(day)} ខែ${KHMER_MONTHS[monthIdx]} ឆ្នាំ${toKhmerDigits(year)}`;
  const dateEn = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Phnom_Penh',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(validDate);

  const hour12 = hour24 % 12 || 12;
  const minutePad = String(minute).padStart(2, '0');
  const periodKm =
    hour24 < 12 ? 'ព្រឹក' : hour24 < 17 ? 'រសៀល' : hour24 < 21 ? 'ល្ងាច' : 'យប់';
  const periodEn = hour24 < 12 ? 'AM' : 'PM';

  const timeKm = `វេលាម៉ោង ${toKhmerDigits(hour12)}:${toKhmerDigits(minutePad)} ${periodKm}`;
  const timeEn = `${hour12}:${minutePad} ${periodEn}`;

  return { dateKm, dateEn, timeKm, timeEn };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  const words = trimmed.split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  const pushWord = (word: string) => {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      currentLine = candidate;
      return;
    }

    if (currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      // Break long unbroken Khmer/English strings by grapheme/char
      let chunk = '';
      for (const ch of Array.from(word)) {
        if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
          lines.push(chunk);
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      currentLine = chunk;
    }
  };

  for (const w of words) {
    pushWord(w);
    if (lines.length >= maxLines) break;
  }

  if (currentLine && lines.length < maxLines) {
    lines.push(currentLine);
  }

  if (lines.length === maxLines) {
    let last = lines[maxLines - 1];
    while (ctx.measureText(last).width > maxWidth && last.length > 3) {
      last = `${last.slice(0, -2)}…`;
    }
    lines[maxLines - 1] = last;
  }

  return lines;
}

function drawCornerOrnament(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  flipX: number,
  flipY: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX, flipY);

  // Outer gold bracket
  ctx.strokeStyle = '#c59b27';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, 72);
  ctx.lineTo(0, 0);
  ctx.lineTo(72, 0);
  ctx.stroke();

  // Inner scalloped filigree curve
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, 56);
  ctx.quadraticCurveTo(12, 12, 56, 12);
  ctx.stroke();

  // Corner diamond flourish
  ctx.fillStyle = '#d4af37';
  ctx.beginPath();
  ctx.moveTo(22, 12);
  ctx.lineTo(30, 22);
  ctx.lineTo(22, 32);
  ctx.lineTo(14, 22);
  ctx.closePath();
  ctx.fill();

  // Accent dot
  ctx.fillStyle = '#8c1d40';
  ctx.beginPath();
  ctx.arc(22, 22, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawGoldDivider(ctx: CanvasRenderingContext2D, centerX: number, y: number, halfWidth: number) {
  const grad = ctx.createLinearGradient(centerX - halfWidth, y, centerX + halfWidth, y);
  grad.addColorStop(0, 'rgba(212, 175, 55, 0)');
  grad.addColorStop(0.25, 'rgba(212, 175, 55, 0.75)');
  grad.addColorStop(0.5, '#b89726');
  grad.addColorStop(0.75, 'rgba(212, 175, 55, 0.75)');
  grad.addColorStop(1, 'rgba(212, 175, 55, 0)');

  ctx.strokeStyle = grad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerX - halfWidth, y);
  ctx.lineTo(centerX - 18, y);
  ctx.moveTo(centerX + 18, y);
  ctx.lineTo(centerX + halfWidth, y);
  ctx.stroke();

  // Center diamond
  ctx.fillStyle = '#d4af37';
  ctx.beginPath();
  ctx.moveTo(centerX, y - 8);
  ctx.lineTo(centerX + 8, y);
  ctx.lineTo(centerX, y + 8);
  ctx.lineTo(centerX - 8, y);
  ctx.closePath();
  ctx.fill();
}

function drawCalendarIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.strokeStyle = '#8c1d40';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  drawRoundedRect(ctx, cx - 13, cy - 11, 26, 24, 5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 13, cy - 3);
  ctx.lineTo(cx + 13, cy - 3);
  ctx.moveTo(cx - 6, cy - 15);
  ctx.lineTo(cx - 6, cy - 9);
  ctx.moveTo(cx + 6, cy - 15);
  ctx.lineTo(cx + 6, cy - 9);
  ctx.stroke();
  ctx.restore();
}

function drawClockIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.strokeStyle = '#8c1d40';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy - 7);
  ctx.lineTo(cx, cy);
  ctx.lineTo(cx + 5, cy + 4);
  ctx.stroke();
  ctx.restore();
}

function drawLocationIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.strokeStyle = '#8c1d40';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy - 3, 10, Math.PI, 0, false);
  ctx.quadraticCurveTo(cx + 10, cy + 7, cx, cy + 14);
  ctx.quadraticCurveTo(cx - 10, cy + 7, cx - 10, cy - 3);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy - 3, 3.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

async function ensureFontsLoaded() {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    await Promise.allSettled([
      document.fonts.load('400 36px "Khmer OS Muol Light"'),
      document.fonts.load('400 36px "Moul"'),
      document.fonts.load('700 32px "Kantumruy Pro"'),
      document.fonts.load('500 24px "Kantumruy Pro"'),
      document.fonts.load('600 28px "Playfair Display"'),
      document.fonts.load('500 22px "Plus Jakarta Sans"'),
    ]);
    await document.fonts.ready;
  } catch {
    // Proceed gracefully with available fonts
  }
}

export async function renderInvitationCardDataUrl(
  options: InvitationCardOptions
): Promise<string> {
  await ensureFontsLoaded();

  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas 2D context');
  }

  const centerX = CARD_WIDTH / 2;
  const wedding = options.wedding;

  const groomKm = wedding?.groomNameKm?.trim() || 'ផួងបុប្ផា តារ៉ាឌួង';
  const brideKm = wedding?.brideNameKm?.trim() || 'សំ លីដា';
  const groomEn = wedding?.groomNameEn?.trim() || 'Phoungbopha Daradouang';
  const brideEn = wedding?.brideNameEn?.trim() || 'Sam Lyda';

  const venueName =
    wedding?.venue?.nameKm?.trim() ||
    wedding?.venue?.nameEn?.trim() ||
    'ភោជនីយដ្ឋាន មហាមង្គល';
  const venueAddress =
    wedding?.venue?.addressKm?.trim() ||
    wedding?.venue?.addressEn?.trim() ||
    'ភូមិថ្មី ឃុំគោកធ្លកក្រោម ស្រុកជីក្រែង ខេត្តសៀមរាប';

  const { dateKm, dateEn, timeKm, timeEn } = getPhnomPenhParts(wedding?.weddingDate);

  // 1. Background — Warm Royal Champagne Parchment
  const bgGrad = ctx.createLinearGradient(0, 0, CARD_WIDTH, CARD_HEIGHT);
  bgGrad.addColorStop(0, '#fdfaf3');
  bgGrad.addColorStop(0.5, '#fcf7ea');
  bgGrad.addColorStop(1, '#f8efdc');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Soft warm radial glow behind header
  const glow = ctx.createRadialGradient(centerX, 280, 40, centerX, 280, 520);
  glow.addColorStop(0, 'rgba(212, 175, 55, 0.14)');
  glow.addColorStop(1, 'rgba(212, 175, 55, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // 2. Outer & Inner Royal Gold Borders
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 32, 32, CARD_WIDTH - 64, CARD_HEIGHT - 64, 28);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
  ctx.lineWidth = 1.8;
  drawRoundedRect(ctx, 48, 48, CARD_WIDTH - 96, CARD_HEIGHT - 96, 20);
  ctx.stroke();

  // Four ornate Khmer-inspired corner flourishes
  drawCornerOrnament(ctx, 64, 64, 1, 1);
  drawCornerOrnament(ctx, CARD_WIDTH - 64, 64, -1, 1);
  drawCornerOrnament(ctx, 64, CARD_HEIGHT - 64, 1, -1);
  drawCornerOrnament(ctx, CARD_WIDTH - 64, CARD_HEIGHT - 64, -1, -1);

  // 3. Header Section
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Royal Khmer Heading
  ctx.fillStyle = '#8c1d40';
  ctx.font = '400 38px "Khmer OS Muol Light", "Moul", "Kantumruy Pro", serif';
  ctx.fillText('សិរីមង្គលអាពាហ៍ពិពាហ៍', centerX, 138);

  // English subtitle
  ctx.fillStyle = '#b89726';
  ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('W E D D I N G   I N V I T A T I O N', centerX, 188);

  // Couple Names (Khmer)
  ctx.fillStyle = '#2b241c';
  ctx.font = '700 42px "Kantumruy Pro", "Noto Serif Khmer", serif';
  const coupleLineKm = `${groomKm}   ♥   ${brideKm}`;
  // Shrink font slightly if couple names are long
  if (ctx.measureText(coupleLineKm).width > 880) {
    ctx.font = '700 34px "Kantumruy Pro", "Noto Serif Khmer", serif';
  }
  ctx.fillText(coupleLineKm, centerX, 256);

  // Couple Names (English)
  ctx.fillStyle = '#786a58';
  ctx.font = 'italic 600 24px "Playfair Display", Georgia, serif';
  ctx.fillText(`${groomEn}  &  ${brideEn}`, centerX, 304);

  drawGoldDivider(ctx, centerX, 348, 280);

  // 4. Guest Name Plaque
  ctx.fillStyle = '#8c1d40';
  ctx.font = '600 22px "Kantumruy Pro", sans-serif';
  ctx.fillText('សូមគោរពអញ្ជើញភ្ញៀវកិត្តិយស', centerX, 396);

  const plaqueX = 110;
  const plaqueY = 424;
  const plaqueW = CARD_WIDTH - 220;
  const hasDistinctEn =
    Boolean(options.guestNameEn?.trim()) &&
    options.guestNameEn!.trim().toLowerCase() !== options.guestNameKm.trim().toLowerCase();
  const plaqueH = hasDistinctEn ? 132 : 104;

  // Plaque background
  const plaqueGrad = ctx.createLinearGradient(plaqueX, plaqueY, plaqueX + plaqueW, plaqueY + plaqueH);
  plaqueGrad.addColorStop(0, '#8c1d40');
  plaqueGrad.addColorStop(0.5, '#9d2248');
  plaqueGrad.addColorStop(1, '#7a1736');
  ctx.fillStyle = plaqueGrad;
  drawRoundedRect(ctx, plaqueX, plaqueY, plaqueW, plaqueH, 22);
  ctx.fill();

  // Inner gold trim on plaque
  ctx.strokeStyle = 'rgba(243, 229, 171, 0.75)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, plaqueX + 8, plaqueY + 8, plaqueW - 16, plaqueH - 16, 16);
  ctx.stroke();

  // Guest Name Khmer (auto-scales down smoothly for long names)
  ctx.fillStyle = '#ffffff';
  let guestFontSize = 38;
  ctx.font = `700 ${guestFontSize}px "Kantumruy Pro", "Noto Serif Khmer", serif`;
  while (ctx.measureText(options.guestNameKm).width > plaqueW - 70 && guestFontSize > 18) {
    guestFontSize -= 2;
    ctx.font = `700 ${guestFontSize}px "Kantumruy Pro", "Noto Serif Khmer", serif`;
  }
  ctx.fillText(
    options.guestNameKm,
    centerX,
    hasDistinctEn ? plaqueY + 50 : plaqueY + plaqueH / 2 + 2
  );

  if (hasDistinctEn && options.guestNameEn) {
    ctx.fillStyle = '#f3e5ab';
    let enFontSize = 22;
    ctx.font = `500 ${enFontSize}px "Plus Jakarta Sans", sans-serif`;
    while (ctx.measureText(options.guestNameEn.trim()).width > plaqueW - 70 && enFontSize > 14) {
      enFontSize -= 1;
      ctx.font = `500 ${enFontSize}px "Plus Jakarta Sans", sans-serif`;
    }
    ctx.fillText(options.guestNameEn.trim(), centerX, plaqueY + 98);
  }

  // 5. Wedding Details Panel (Date, Time, Location)
  const panelX = 96;
  const panelY = plaqueY + plaqueH + 30;
  const panelW = CARD_WIDTH - 192;
  const panelH = 352;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 24);
  ctx.fill();

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 24);
  ctx.stroke();

  const iconColX = panelX + 54;
  const textColX = panelX + 102;
  const textMaxW = panelW - 134;

  // Row 1: Date
  const row1Y = panelY + 62;
  ctx.fillStyle = 'rgba(140, 29, 64, 0.08)';
  ctx.beginPath();
  ctx.arc(iconColX, row1Y, 26, 0, Math.PI * 2);
  ctx.fill();
  drawCalendarIcon(ctx, iconColX, row1Y);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#b89726';
  ctx.font = '600 18px "Kantumruy Pro", sans-serif';
  ctx.fillText('កាលបរិច្ឆេទ (DATE)', textColX, row1Y - 22);

  ctx.fillStyle = '#2b241c';
  ctx.font = '700 25px "Kantumruy Pro", sans-serif';
  ctx.fillText(dateKm, textColX, row1Y + 8);

  ctx.fillStyle = '#786a58';
  ctx.font = '500 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(dateEn, textColX, row1Y + 36);

  // Subtle horizontal separator
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(panelX + 36, panelY + 116);
  ctx.lineTo(panelX + panelW - 36, panelY + 116);
  ctx.stroke();

  // Row 2: Time
  const row2Y = panelY + 168;
  ctx.fillStyle = 'rgba(140, 29, 64, 0.08)';
  ctx.beginPath();
  ctx.arc(iconColX, row2Y, 26, 0, Math.PI * 2);
  ctx.fill();
  drawClockIcon(ctx, iconColX, row2Y);

  ctx.fillStyle = '#b89726';
  ctx.font = '600 18px "Kantumruy Pro", sans-serif';
  ctx.fillText('វេលាម៉ោង (TIME)', textColX, row2Y - 20);

  ctx.fillStyle = '#2b241c';
  ctx.font = '700 25px "Kantumruy Pro", sans-serif';
  ctx.fillText(`${timeKm}  (${timeEn})`, textColX, row2Y + 14);

  // Subtle horizontal separator
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(panelX + 36, panelY + 214);
  ctx.lineTo(panelX + panelW - 36, panelY + 214);
  ctx.stroke();

  // Row 3: Location
  const row3Y = panelY + 266;
  ctx.fillStyle = 'rgba(140, 29, 64, 0.08)';
  ctx.beginPath();
  ctx.arc(iconColX, row3Y, 26, 0, Math.PI * 2);
  ctx.fill();
  drawLocationIcon(ctx, iconColX, row3Y);

  ctx.fillStyle = '#b89726';
  ctx.font = '600 18px "Kantumruy Pro", sans-serif';
  ctx.fillText('ទីតាំងប្រារព្ធពិធី (LOCATION)', textColX, row3Y - 26);

  ctx.fillStyle = '#2b241c';
  ctx.font = '700 24px "Kantumruy Pro", sans-serif';
  const venueTitleLines = wrapText(ctx, venueName, textMaxW, 1);
  ctx.fillText(venueTitleLines[0] || venueName, textColX, row3Y + 4);

  ctx.fillStyle = '#6b5f52';
  ctx.font = '400 19px "Kantumruy Pro", sans-serif';
  const addressLines = wrapText(ctx, venueAddress, textMaxW, 2);
  addressLines.forEach((line, idx) => {
    ctx.fillText(line, textColX, row3Y + 34 + idx * 26);
  });

  // 6. Invitation QR Code Section
  const qrSectionTop = panelY + panelH + 30;
  const qrSize = 300;
  const qrFramePad = 24;
  const qrBoxSize = qrSize + qrFramePad * 2;
  const qrBoxX = centerX - qrBoxSize / 2;
  const qrBoxY = qrSectionTop;

  // Soft shadow behind QR card
  ctx.save();
  ctx.shadowColor = 'rgba(140, 29, 64, 0.14)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 26);
  ctx.fill();
  ctx.restore();

  // Gold border on QR card
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 26);
  ctx.stroke();

  // Render crisp QR code onto offscreen canvas
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, options.invitationUrl, {
    width: qrSize,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#2b241c',
      light: '#ffffff',
    },
  });

  ctx.drawImage(qrCanvas, qrBoxX + qrFramePad, qrBoxY + qrFramePad, qrSize, qrSize);

  // Footer Scan Prompt
  ctx.textAlign = 'center';
  const footerStartY = qrBoxY + qrBoxSize + 38;
  ctx.fillStyle = '#8c1d40';
  ctx.font = '700 23px "Kantumruy Pro", sans-serif';
  ctx.fillText('ស្កេន QR Code ដើម្បីបើកសំបុត្រអញ្ជើញ និងបញ្ជាក់ការចូលរួម', centerX, footerStartY);

  ctx.fillStyle = '#786a58';
  ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Scan to open your digital wedding invitation & RSVP', centerX, footerStartY + 34);

  return canvas.toDataURL('image/png', 1.0);
}
