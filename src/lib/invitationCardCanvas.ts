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
const CARD_HEIGHT = 1400;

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

  const ppMs = validDate.getTime() + 7 * 60 * 60 * 1000;
  const pp = new Date(ppMs);

  const weekdayIdx = pp.getUTCDay();
  const day = pp.getUTCDate();
  const monthIdx = pp.getUTCMonth();
  const year = pp.getUTCFullYear();
  const hour24 = pp.getUTCHours();
  const minute = pp.getUTCMinutes();

  const dateKm = `ថ្ងៃ${KHMER_DAYS[weekdayIdx]} ទី${toKhmerDigits(day)} ខែ${KHMER_MONTHS[monthIdx]} ឆ្នាំ${toKhmerDigits(year)}`;

  const hour12 = hour24 % 12 || 12;
  const minutePad = String(minute).padStart(2, '0');
  const periodKm =
    hour24 < 12 ? 'ព្រឹក' : hour24 < 17 ? 'រសៀល' : hour24 < 21 ? 'ល្ងាច' : 'យប់';

  const timeKm = `ម៉ោង ${toKhmerDigits(hour12)}:${toKhmerDigits(minutePad)} ${periodKm}`;

  return { dateKm, timeKm };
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

async function ensureFontsLoaded() {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    await Promise.allSettled([
      document.fonts.load('400 44px "Khmer OS Muol Light"'),
      document.fonts.load('400 44px "Moul"'),
      document.fonts.load('700 56px "Kantumruy Pro"'),
      document.fonts.load('500 28px "Kantumruy Pro"'),
      document.fonts.load('700 56px "Playfair Display"'),
      document.fonts.load('600 28px "Plus Jakarta Sans"'),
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

  const venueName =
    wedding?.venue?.nameKm?.trim() ||
    wedding?.venue?.nameEn?.trim() ||
    'ភោជនីយដ្ឋាន មហាមង្គល';

  const { dateKm, timeKm } = getPhnomPenhParts(wedding?.weddingDate);

  // 1. Warm Champagne Backdrop
  const backdropColor = '#fcf9f2';
  ctx.fillStyle = backdropColor;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // 2. Simple Ticket-Style White Card (matching AbaGiftSection reference)
  const cardX = 48;
  const cardY = 48;
  const cardW = CARD_WIDTH - cardX * 2;
  const cardH = CARD_HEIGHT - cardY * 2;
  const cardR = 44;

  ctx.save();
  ctx.shadowColor = 'rgba(77, 52, 47, 0.10)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(214, 211, 209, 0.85)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.stroke();

  // 3. Top Area — Bold Heading + Big Centered QR Code
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#292524';
  ctx.font = '400 44px "Khmer OS Muol Light", "Moul", "Kantumruy Pro", serif';
  ctx.fillText('សិរីមង្គលអាពាហ៍ពិពាហ៍', centerX, cardY + 76);

  ctx.fillStyle = '#d4af37';
  drawRoundedRect(ctx, centerX - 52, cardY + 122, 104, 5, 2.5);
  ctx.fill();

  const qrSize = 460;
  const qrPad = 28;
  const qrBoxSize = qrSize + qrPad * 2;
  const qrBoxX = centerX - qrBoxSize / 2;
  const qrBoxY = cardY + 158;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.06)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 32);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#e7e5e4';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 32);
  ctx.stroke();

  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, options.invitationUrl, {
    width: qrSize,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#1c1917',
      light: '#ffffff',
    },
  });
  ctx.drawImage(qrCanvas, qrBoxX + qrPad, qrBoxY + qrPad, qrSize, qrSize);

  ctx.fillStyle = '#78716c';
  ctx.font = '600 25px "Kantumruy Pro", sans-serif';
  ctx.fillText('ស្កេន QR Code ដើម្បីបើកសំបុត្រអញ្ជើញ', centerX, qrBoxY + qrBoxSize + 44);

  // 4. Perforated Ticket Divider with Side Notches
  const dividerY = qrBoxY + qrBoxSize + 96;
  const notchR = 28;

  ctx.save();
  ctx.strokeStyle = '#d6d3d1';
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 12]);
  ctx.beginPath();
  ctx.moveTo(cardX + notchR + 18, dividerY);
  ctx.lineTo(cardX + cardW - notchR - 18, dividerY);
  ctx.stroke();
  ctx.restore();

  // Left semi-circle notch
  ctx.save();
  ctx.fillStyle = backdropColor;
  ctx.beginPath();
  ctx.arc(cardX, dividerY, notchR, -Math.PI / 2, Math.PI / 2, false);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(214, 211, 209, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cardX, dividerY, notchR, -Math.PI / 2, Math.PI / 2, false);
  ctx.stroke();
  ctx.restore();

  // Right semi-circle notch
  ctx.save();
  ctx.fillStyle = backdropColor;
  ctx.beginPath();
  ctx.arc(cardX + cardW, dividerY, notchR, Math.PI / 2, (Math.PI * 3) / 2, false);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(214, 211, 209, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cardX + cardW, dividerY, notchR, Math.PI / 2, (Math.PI * 3) / 2, false);
  ctx.stroke();
  ctx.restore();

  // 5. Bottom Ticket Stub — Clean, Simple & Large Fonts
  const stubPadX = 68;
  const stubX = cardX + stubPadX;
  const stubW = cardW - stubPadX * 2;
  const hasDistinctEn =
    Boolean(options.guestNameEn?.trim()) &&
    options.guestNameEn!.trim().toLowerCase() !== options.guestNameKm.trim().toLowerCase();

  ctx.textAlign = 'left';

  // Honored Guest Label
  const guestLabelY = dividerY + 62;
  ctx.fillStyle = '#a8a29e';
  ctx.font = '500 26px "Kantumruy Pro", sans-serif';
  ctx.fillText('ភ្ញៀវកិត្តិយស', stubX, guestLabelY);

  // Primary Guest Name (Large, script-aware)
  const primaryName = options.guestNameKm.trim();
  const primaryHasKhmer = /[\u1780-\u17FF]/.test(primaryName);
  const primaryFontFamily = primaryHasKhmer
    ? '"Kantumruy Pro", "Noto Serif Khmer", serif'
    : '"Playfair Display", Georgia, serif';

  ctx.fillStyle = '#1c1917';
  let guestFontSize = primaryHasKhmer ? 54 : 58;
  ctx.font = `700 ${guestFontSize}px ${primaryFontFamily}`;
  while (ctx.measureText(primaryName).width > stubW && guestFontSize > 26) {
    guestFontSize -= 2;
    ctx.font = `700 ${guestFontSize}px ${primaryFontFamily}`;
  }
  const primaryNameY = guestLabelY + 60;
  ctx.fillText(primaryName, stubX, primaryNameY);

  let nextY = primaryNameY + 66;

  // Optional Secondary Guest Name (only if distinct)
  if (hasDistinctEn && options.guestNameEn) {
    const secondaryName = options.guestNameEn.trim();
    const secondaryHasKhmer = /[\u1780-\u17FF]/.test(secondaryName);
    const secondaryFontFamily = secondaryHasKhmer
      ? '"Kantumruy Pro", "Noto Serif Khmer", sans-serif'
      : '"Plus Jakarta Sans", sans-serif';

    ctx.fillStyle = '#78716c';
    let enFontSize = 30;
    ctx.font = `500 ${enFontSize}px ${secondaryFontFamily}`;
    while (ctx.measureText(secondaryName).width > stubW && enFontSize > 18) {
      enFontSize -= 1;
      ctx.font = `500 ${enFontSize}px ${secondaryFontFamily}`;
    }
    ctx.fillText(secondaryName, stubX, primaryNameY + 56);
    nextY = primaryNameY + 108;
  }

  // Couple Signature Badge (large & clean)
  const badgeH = 66;
  const badgeText = `${groomKm}  ♥  ${brideKm}`;
  let badgeFontSize = 28;
  ctx.font = `700 ${badgeFontSize}px "Kantumruy Pro", sans-serif`;
  while (ctx.measureText(badgeText).width > stubW - 52 && badgeFontSize > 18) {
    badgeFontSize -= 1;
    ctx.font = `700 ${badgeFontSize}px "Kantumruy Pro", sans-serif`;
  }
  const badgeW = Math.min(stubW, ctx.measureText(badgeText).width + 52);

  ctx.fillStyle = '#8c1d40';
  drawRoundedRect(ctx, stubX, nextY, badgeW, badgeH, 14);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.fillText(badgeText, stubX + 26, nextY + badgeH / 2 + 1);

  // Simple, Large Date + Venue lines
  const dateLine = `${dateKm}  •  ${timeKm}`;
  let dateFontSize = 27;
  ctx.fillStyle = '#1c1917';
  ctx.font = `700 ${dateFontSize}px "Kantumruy Pro", sans-serif`;
  while (ctx.measureText(dateLine).width > stubW && dateFontSize > 18) {
    dateFontSize -= 1;
    ctx.font = `700 ${dateFontSize}px "Kantumruy Pro", sans-serif`;
  }
  const dateY = nextY + badgeH + 54;
  ctx.fillText(dateLine, stubX, dateY);

  let venueFontSize = 25;
  ctx.fillStyle = '#57534e';
  ctx.font = `500 ${venueFontSize}px "Kantumruy Pro", sans-serif`;
  while (ctx.measureText(venueName).width > stubW && venueFontSize > 18) {
    venueFontSize -= 1;
    ctx.font = `500 ${venueFontSize}px "Kantumruy Pro", sans-serif`;
  }
  ctx.fillText(venueName, stubX, dateY + 48);

  return canvas.toDataURL('image/png', 1.0);
}
