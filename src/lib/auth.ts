import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import prisma from './prisma';

const DEV_FALLBACK_JWT_SECRET = 'lyda-wedding-dev-only-secret-key';
const COOKIE_NAME = 'wedding_admin_session';

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be set in production');
  }
  return DEV_FALLBACK_JWT_SECRET;
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface TokenPayload {
  id?: string;
  email?: string;
  name?: string;
  role?: string;
  iat?: number;
  exp?: number;
}

export function signToken(payload: object, expiresInHours: number = 72): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const exp = now + expiresInHours * 3600;
  const fullPayload = Buffer.from(JSON.stringify({ ...payload, iat: now, exp })).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getJwtSecret())
    .update(`${header}.${fullPayload}`)
    .digest('base64url');
  return `${header}.${fullPayload}.${signature}`;
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, payload, signature] = parts;
    const expectedSig = crypto
      .createHmac('sha256', getJwtSecret())
      .update(`${header}.${payload}`)
      .digest('base64url');
    const sigBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as TokenPayload;
    if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get(COOKIE_NAME)?.value;
    if (!sessionToken) return null;

    const payload = verifyToken(sessionToken);
    if (!payload?.id) return null;

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: { id: true, email: true, name: true, role: true },
    });

    return user;
  } catch {
    return null;
  }
}

export async function requireAuth(allowedRoles?: string[]): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    throw new Error('FORBIDDEN');
  }
  return user;
}

/**
 * Verifies authentication AND wedding-level ownership / membership / role authorization.
 */
export async function requireWeddingAccess(
  weddingId: string,
  allowedRoles?: string[]
): Promise<SessionUser> {
  const user = await requireAuth();

  if (user.role === 'SUPER_ADMIN') {
    return user;
  }

  const wedding = await prisma.wedding.findUnique({
    where: { id: weddingId },
    select: { ownerId: true },
  });

  if (!wedding) {
    throw new Error('NOT_FOUND');
  }

  if (wedding.ownerId === user.id) {
    if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes('WEDDING_OWNER') && !allowedRoles.includes(user.role)) {
      throw new Error('FORBIDDEN');
    }
    return user;
  }

  const membership = await prisma.weddingMembership.findUnique({
    where: { weddingId_userId: { weddingId, userId: user.id } },
    select: { role: true },
  });

  if (!membership) {
    throw new Error('FORBIDDEN');
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(membership.role)) {
    throw new Error('FORBIDDEN');
  }

  return user;
}

export function handleAuthError(error: unknown): NextResponse | null {
  if (error instanceof Error) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error.message === 'FORBIDDEN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    if (error.message === 'NOT_FOUND') {
      return NextResponse.json({ error: 'Wedding not found' }, { status: 404 });
    }
  }
  return null;
}

export function shouldUseSecureCookie(request?: Request): boolean {
  if (process.env.COOKIE_SECURE === 'true') return true;
  if (process.env.COOKIE_SECURE === 'false') return false;
  if (request) {
    const forwardedProto = request.headers.get('x-forwarded-proto');
    if (forwardedProto) {
      return forwardedProto.split(',')[0].trim() === 'https';
    }
    if (request.url.startsWith('https://')) {
      return true;
    }
  }
  return (process.env.NEXT_PUBLIC_APP_URL || '').startsWith('https://');
}

export { COOKIE_NAME };
