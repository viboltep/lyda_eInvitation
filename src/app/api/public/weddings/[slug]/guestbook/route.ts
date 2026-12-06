import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rateLimit';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const wedding = await prisma.wedding.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!wedding) {
      return NextResponse.json({ error: 'Wedding not found' }, { status: 404 });
    }

    const wishes = await prisma.wishesGuestbook.findMany({
      where: { weddingId: wedding.id },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return NextResponse.json({ wishes });
  } catch (error) {
    console.error('Error fetching guestbook:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const rateLimited = checkRateLimit(request, {
      namespace: 'public-guestbook',
      limit: 10,
      windowMs: 10 * 60 * 1000,
    });
    if (rateLimited) return rateLimited;

    const { slug } = await params;
    const wedding = await prisma.wedding.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!wedding) {
      return NextResponse.json({ error: 'Wedding not found' }, { status: 404 });
    }

    const body = await request.json();
    const { guestName, message, relationship } = body;

    if (!guestName || !message || !message.trim()) {
      return NextResponse.json({ error: 'Guest name and message are required' }, { status: 400 });
    }

    const wish = await prisma.wishesGuestbook.create({
      data: {
        weddingId: wedding.id,
        guestName: guestName.trim().slice(0, 150),
        message: message.trim().slice(0, 1000),
        relationship: relationship ? String(relationship).slice(0, 50) : null,
      },
    });

    return NextResponse.json({ success: true, wish });
  } catch (error) {
    console.error('Error creating guestbook entry:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
