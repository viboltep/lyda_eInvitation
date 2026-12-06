const MEDIA_BASE_URL = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL || '').replace(/\/+$/, '');

const R2_MEDIA_PREFIXES = ['/images/', '/video/', '/music/', '/uploads/'];

function encodePathSegment(segment: string): string {
  try {
    return encodeURIComponent(decodeURIComponent(segment));
  } catch {
    return encodeURIComponent(segment);
  }
}

/**
 * Resolves a local media path (/images/*, /video/*, /music/*, /uploads/*)
 * to Cloudflare R2 when NEXT_PUBLIC_MEDIA_BASE_URL is configured.
 * Leaves absolute URLs (http/https/data/blob) and local UI icons untouched.
 */
export function resolveMediaUrl(url: string | null | undefined): string {
  if (!url) return '';
  if (/^(https?:\/\/|data:|blob:)/i.test(url)) return url;

  const normalized = url.startsWith('/') ? url : `/${url}`;
  if (!MEDIA_BASE_URL) return normalized;

  if (R2_MEDIA_PREFIXES.some((prefix) => normalized.startsWith(prefix))) {
    const encodedPath = normalized.split('/').map(encodePathSegment).join('/');
    return `${MEDIA_BASE_URL}${encodedPath}`;
  }

  return normalized;
}
