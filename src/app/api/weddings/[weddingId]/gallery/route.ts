import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireWeddingAccess, handleAuthError } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    await requireWeddingAccess(weddingId);
    const media = await prisma.mediaAsset.findMany({
      where: { weddingId },
      orderBy: { sortOrder: 'asc' },
    });
    return NextResponse.json({ media });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    await requireWeddingAccess(weddingId, ['SUPER_ADMIN', 'WEDDING_OWNER', 'WEDDING_MANAGER']);
    const body = await request.json();
    const { url, assetType, altTextKm, altTextEn, sortOrder } = body;

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    const asset = await prisma.mediaAsset.create({
      data: {
        weddingId,
        url,
        assetType: assetType || 'PHOTO',
        altTextKm,
        altTextEn,
        sortOrder: parseInt(String(sortOrder), 10) || 0,
      },
    });

    return NextResponse.json({ success: true, asset });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    await requireWeddingAccess(weddingId, ['SUPER_ADMIN', 'WEDDING_OWNER', 'WEDDING_MANAGER']);
    const { searchParams } = new URL(request.url);
    const mediaId = searchParams.get('mediaId');

    if (!mediaId) {
      return NextResponse.json({ error: 'mediaId is required' }, { status: 400 });
    }

    await prisma.mediaAsset.delete({
      where: { id: mediaId, weddingId },
    });

    return NextResponse.json({ success: true, message: 'Media asset deleted' });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
