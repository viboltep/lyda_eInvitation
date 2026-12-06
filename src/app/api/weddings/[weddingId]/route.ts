import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireWeddingAccess, handleAuthError } from '@/lib/auth';

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function deepMerge(
  base: Record<string, unknown>,
  patch: Record<string, unknown>
): Record<string, unknown> {
  const result: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) continue;
    if (isPlainObject(value) && isPlainObject(result[key])) {
      result[key] = deepMerge(result[key] as Record<string, unknown>, value);
    } else {
      result[key] = value;
    }
  }
  return result;
}

function safeParseJson(raw: string | null | undefined): Record<string, unknown> {
  try {
    const parsed = JSON.parse(raw || '{}');
    return isPlainObject(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    await requireWeddingAccess(weddingId);

    const wedding = await prisma.wedding.findUnique({
      where: { id: weddingId },
      include: {
        events: { orderBy: { sortOrder: 'asc' } },
        venues: true,
        mediaAssets: { orderBy: { sortOrder: 'asc' } },
        themes: true,
        guestGroups: true,
      },
    });

    if (!wedding) {
      return NextResponse.json({ error: 'Wedding not found' }, { status: 404 });
    }

    return NextResponse.json({
      wedding: {
        ...wedding,
        themeConfig: safeParseJson(wedding.themeConfig),
        musicConfig: safeParseJson(wedding.musicConfig),
        settings: safeParseJson(wedding.settings),
      },
    });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error fetching admin wedding:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    const user = await requireWeddingAccess(weddingId, ['SUPER_ADMIN', 'WEDDING_OWNER', 'WEDDING_MANAGER']);
    const body = (await request.json()) as Record<string, unknown>;

    const existing = await prisma.wedding.findUnique({
      where: { id: weddingId },
      select: { themeConfig: true, musicConfig: true, settings: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Wedding not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};
    if (typeof body.title === 'string' && body.title.trim()) updateData.title = body.title.trim();
    if (typeof body.brideNameKm === 'string' && body.brideNameKm.trim()) updateData.brideNameKm = body.brideNameKm.trim();
    if (typeof body.brideNameEn === 'string' && body.brideNameEn.trim()) updateData.brideNameEn = body.brideNameEn.trim();
    if (typeof body.groomNameKm === 'string' && body.groomNameKm.trim()) updateData.groomNameKm = body.groomNameKm.trim();
    if (typeof body.groomNameEn === 'string' && body.groomNameEn.trim()) updateData.groomNameEn = body.groomNameEn.trim();
    if (body.brideParentsKm !== undefined) updateData.brideParentsKm = body.brideParentsKm;
    if (body.brideParentsEn !== undefined) updateData.brideParentsEn = body.brideParentsEn;
    if (body.groomParentsKm !== undefined) updateData.groomParentsKm = body.groomParentsKm;
    if (body.groomParentsEn !== undefined) updateData.groomParentsEn = body.groomParentsEn;
    if (typeof body.weddingDate === 'string' && body.weddingDate) updateData.weddingDate = new Date(body.weddingDate);
    if (typeof body.timeZone === 'string' && body.timeZone) updateData.timeZone = body.timeZone;
    if (typeof body.defaultLocale === 'string' && body.defaultLocale) updateData.defaultLocale = body.defaultLocale;
    if (typeof body.enabledLocales === 'string' && body.enabledLocales) updateData.enabledLocales = body.enabledLocales;
    if (typeof body.publicationStatus === 'string' && ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(body.publicationStatus)) {
      updateData.publicationStatus = body.publicationStatus;
    }

    if (body.themeConfig !== undefined) {
      const incoming = typeof body.themeConfig === 'string'
        ? safeParseJson(body.themeConfig)
        : isPlainObject(body.themeConfig) ? body.themeConfig : {};
      updateData.themeConfig = JSON.stringify(deepMerge(safeParseJson(existing.themeConfig), incoming));
    }
    if (body.musicConfig !== undefined) {
      const incoming = typeof body.musicConfig === 'string'
        ? safeParseJson(body.musicConfig)
        : isPlainObject(body.musicConfig) ? body.musicConfig : {};
      updateData.musicConfig = JSON.stringify(deepMerge(safeParseJson(existing.musicConfig), incoming));
    }
    if (body.settings !== undefined) {
      const incoming = typeof body.settings === 'string'
        ? safeParseJson(body.settings)
        : isPlainObject(body.settings) ? body.settings : {};
      updateData.settings = JSON.stringify(deepMerge(safeParseJson(existing.settings), incoming));
    }

    const updated = await prisma.wedding.update({
      where: { id: weddingId },
      data: updateData,
    });

    await prisma.auditLog.create({
      data: {
        weddingId,
        actorId: user.id,
        action: 'WEDDING_SETTINGS_UPDATED',
        entityType: 'WEDDING',
        entityId: weddingId,
        metadata: JSON.stringify({ fields: Object.keys(updateData) }),
      },
    });

    return NextResponse.json({
      success: true,
      wedding: {
        ...updated,
        themeConfig: safeParseJson(updated.themeConfig),
        musicConfig: safeParseJson(updated.musicConfig),
        settings: safeParseJson(updated.settings),
      },
    });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error updating wedding settings:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
