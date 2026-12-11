type SecurityAlertType = 'SCANNER' | 'DDOS' | 'RATE_LIMIT';

interface SecurityAlertPayload {
  type: SecurityAlertType;
  ip: string;
  country?: string;
  path: string;
  method?: string;
  userAgent?: string;
  reason: string;
  hitCount?: number;
}

const PER_IP_COOLDOWN_MS = 5 * 60 * 1000; // 1 alert per (type + IP) every 5 minutes
const GLOBAL_WINDOW_MS = 60 * 1000;
const GLOBAL_MAX_ALERTS_PER_MIN = 10;

const ipCooldowns = new Map<string, number>();
let globalAlertCount = 0;
let globalWindowResetAt = 0;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatPhnomPenhTime(date: Date): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Phnom_Penh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

function pruneCooldowns(now: number) {
  if (ipCooldowns.size < 2000) return;
  for (const [key, expiresAt] of ipCooldowns) {
    if (expiresAt <= now) {
      ipCooldowns.delete(key);
    }
  }
}

/**
 * Fire-and-forget Telegram security notification with anti-spam cooldown.
 * Configure TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in .env.production.
 */
export function sendSecurityTelegramAlert(payload: SecurityAlertPayload): void {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!botToken || !chatId) return;

  const now = Date.now();
  pruneCooldowns(now);

  // Per-(type + IP) cooldown so a single attacker cannot spam Telegram
  const cooldownKey = `${payload.type}:${payload.ip}`;
  const expiresAt = ipCooldowns.get(cooldownKey);
  if (expiresAt && expiresAt > now) {
    return;
  }

  // Global alert rate cap
  if (now >= globalWindowResetAt) {
    globalWindowResetAt = now + GLOBAL_WINDOW_MS;
    globalAlertCount = 0;
  }
  if (globalAlertCount >= GLOBAL_MAX_ALERTS_PER_MIN) {
    return;
  }

  ipCooldowns.set(cooldownKey, now + PER_IP_COOLDOWN_MS);
  globalAlertCount += 1;

  const headerMap: Record<SecurityAlertType, string> = {
    SCANNER: '🔍 <b>Vulnerability Scanner Blocked</b>',
    DDOS: '🚨 <b>Possible DDoS / Flood Detected</b>',
    RATE_LIMIT: '🛡️ <b>API Rate Limit Triggered</b>',
  };

  const site = process.env.NEXT_PUBLIC_APP_URL || 'Lyda Wedding';
  const countryLabel = payload.country ? ` (${escapeHtml(payload.country)})` : '';
  const ua = (payload.userAgent || 'unknown').slice(0, 140);

  const lines = [
    headerMap[payload.type],
    '',
    `<b>Site:</b> ${escapeHtml(site)}`,
    `<b>IP:</b> <code>${escapeHtml(payload.ip)}</code>${countryLabel}`,
    `<b>Request:</b> <code>${escapeHtml(payload.method || 'GET')} ${escapeHtml(payload.path.slice(0, 160))}</code>`,
    `<b>Reason:</b> ${escapeHtml(payload.reason)}`,
  ];

  if (payload.hitCount !== undefined) {
    lines.push(`<b>Hits:</b> ${payload.hitCount}`);
  }

  lines.push(
    `<b>UA:</b> <code>${escapeHtml(ua)}</code>`,
    `<b>Time (ICT):</b> ${formatPhnomPenhTime(new Date(now))}`
  );

  const text = lines.join('\n');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);

  fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
    signal: controller.signal,
  })
    .catch((err) => {
      console.error('[telegramAlert] Failed to send alert:', err instanceof Error ? err.message : err);
    })
    .finally(() => {
      clearTimeout(timeout);
    });
}
