import { NextResponse } from 'next/server';
import { sendSecurityTelegramAlert } from '@/lib/telegramAlert';

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const MAX_BUCKETS = 10_000;
const buckets = new Map<string, RateLimitBucket>();

function pruneExpired(now: number) {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
  // If still over cap after pruning expired, drop oldest entries
  while (buckets.size >= MAX_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (!oldestKey) break;
    buckets.delete(oldestKey);
  }
}

export function getClientIp(request: Request): string {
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

export function checkRateLimit(
  request: Request,
  options: {
    namespace: string;
    limit: number;
    windowMs: number;
  }
): NextResponse | null {
  const now = Date.now();
  pruneExpired(now);

  const ip = getClientIp(request);
  const key = `${options.namespace}:${ip}`;
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + options.windowMs });
    return null;
  }

  existing.count += 1;
  if (existing.count > options.limit) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    let reqPath = options.namespace;
    try {
      reqPath = new URL(request.url).pathname;
    } catch {
      // fallback to namespace
    }
    sendSecurityTelegramAlert({
      type: 'RATE_LIMIT',
      ip,
      country: request.headers.get('cf-ipcountry')?.trim() || undefined,
      path: reqPath,
      method: request.method,
      userAgent: request.headers.get('user-agent') || undefined,
      reason: `API rate limit exceeded (${options.namespace}: >${options.limit} req/${Math.round(options.windowMs / 1000)}s)`,
      hitCount: existing.count,
    });
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(retryAfterSec),
        },
      }
    );
  }

  return null;
}
