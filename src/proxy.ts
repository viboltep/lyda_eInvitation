import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { sendSecurityTelegramAlert } from '@/lib/telegramAlert';

const COOKIE_NAME = 'wedding_admin_session';

// Common vulnerability scanner paths & probe patterns
const SCANNER_PATH_RE =
  /^\/(\.env|\.git|wp-admin|wp-login|wp-content|wp-includes|xmlrpc\.php|phpmyadmin|pma|adminer|cgi-bin|vendor\/phpunit|actuator|server-status|boaform|hudson)|\.(php|asp|aspx|jsp|cgi|sql|bak|old|orig|swp|ini|conf)$|\.\.\//i;

// Known automated exploit/scanner User-Agents (never blocks Messenger, Telegram, WhatsApp, Googlebot)
const SCANNER_UA_RE =
  /(sqlmap|nikto|nmap|masscan|zgrab|nuclei|acunetix|netsparker|dirbuster|gobuster|ffuf|wpscan|havij|nessus|openvas|hydra|medusa)/i;

// Global DDoS / flood sliding window per IP (generous for real guests, catches floods)
const DDOS_WINDOW_MS = 60 * 1000;
const DDOS_MAX_REQ_PER_MIN = 120;
const MAX_TRACKED_IPS = 10_000;

interface IpWindow {
  count: number;
  resetAt: number;
}

const ipWindows = new Map<string, IpWindow>();

function getProxyClientIp(request: NextRequest): string {
  const cfIp = request.headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;

  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;

  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }

  return 'unknown';
}

function pruneIpWindows(now: number) {
  if (ipWindows.size < MAX_TRACKED_IPS) return;
  for (const [ip, win] of ipWindows) {
    if (win.resetAt <= now) {
      ipWindows.delete(ip);
    }
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip = getProxyClientIp(request);
  const country = request.headers.get('cf-ipcountry')?.trim() || undefined;
  const userAgent = request.headers.get('user-agent') || '';

  // 1. Detect & block vulnerability scanners immediately (404 + Telegram alert)
  const isScannerPath = SCANNER_PATH_RE.test(pathname);
  const isScannerUa = Boolean(userAgent) && SCANNER_UA_RE.test(userAgent);
  if (isScannerPath || isScannerUa) {
    sendSecurityTelegramAlert({
      type: 'SCANNER',
      ip,
      country,
      path: pathname,
      method: request.method,
      userAgent,
      reason: isScannerPath
        ? 'Blocked vulnerability probe path'
        : 'Blocked automated scanner User-Agent',
    });
    return new NextResponse(null, { status: 404 });
  }

  // 2. Global DDoS / request flood detection per IP (skip internal health check)
  if (pathname !== '/api/health' && ip !== '127.0.0.1' && ip !== '::1') {
    const now = Date.now();
    pruneIpWindows(now);
    const existing = ipWindows.get(ip);
    if (!existing || existing.resetAt <= now) {
      ipWindows.set(ip, { count: 1, resetAt: now + DDOS_WINDOW_MS });
    } else {
      existing.count += 1;
      if (existing.count > DDOS_MAX_REQ_PER_MIN) {
        const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
        sendSecurityTelegramAlert({
          type: 'DDOS',
          ip,
          country,
          path: pathname,
          method: request.method,
          userAgent,
          reason: `Exceeded ${DDOS_MAX_REQ_PER_MIN} requests/min threshold`,
          hitCount: existing.count,
        });
        return NextResponse.json(
          { error: 'Too many requests. Please slow down.' },
          {
            status: 429,
            headers: { 'Retry-After': String(retryAfterSec) },
          }
        );
      }
    }
  }

  // 3. Admin route session guard
  if (pathname === '/admin' || pathname === '/admin/') {
    const hasSession = Boolean(request.cookies.get(COOKIE_NAME)?.value);
    return NextResponse.redirect(
      new URL(hasSession ? '/admin/dashboard' : '/admin/login', request.url)
    );
  }

  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const sessionToken = request.cookies.get(COOKIE_NAME)?.value;
    if (!sessionToken) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Run on all routes except static assets so real guest page loads stay fast
    '/((?!_next/static|_next/image|favicon\\.ico|icon\\.svg|apple-icon\\.png|fonts/|icons/|portraits/|qr/|audio/|images/|og-cover\\.jpg).*)',
  ],
};
