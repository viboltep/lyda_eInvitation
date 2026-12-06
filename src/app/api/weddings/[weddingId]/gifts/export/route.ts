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

    const wedding = await prisma.wedding.findUnique({
      where: { id: weddingId },
      select: { slug: true },
    });

    const gifts = await prisma.giftRecord.findMany({
      where: { weddingId },
      orderBy: [{ receivedAt: 'desc' }, { createdAt: 'desc' }],
    });

    const headers = [
      'Envelope #',
      'Guest Name',
      'Side',
      'Gift Type',
      'Amount (USD)',
      'Amount (KHR)',
      'Payment Method',
      'Gift Description',
      'Notes',
      'Recorded By',
      'Received At',
    ];

    const escapeCsv = (val: unknown) => {
      if (val === null || val === undefined) return '""';
      const clean = String(val).replace(/"/g, '""');
      return `"${clean}"`;
    };

    const rows = gifts.map((g) =>
      [
        escapeCsv(g.envelopeNumber || ''),
        escapeCsv(g.guestName),
        escapeCsv(g.side),
        escapeCsv(g.giftType),
        escapeCsv(g.amountUsd.toFixed(2)),
        escapeCsv(g.amountKhr),
        escapeCsv(g.paymentMethod),
        escapeCsv(g.giftDescription || ''),
        escapeCsv(g.notes || ''),
        escapeCsv(g.recordedBy || ''),
        escapeCsv(g.receivedAt.toISOString()),
      ].join(',')
    );

    const totalUsd = gifts.reduce((sum, g) => sum + g.amountUsd, 0);
    const totalKhr = gifts.reduce((sum, g) => sum + g.amountKhr, 0);

    const totalRow = [
      escapeCsv('TOTAL'),
      escapeCsv(`${gifts.length} entries`),
      escapeCsv(''),
      escapeCsv(''),
      escapeCsv(totalUsd.toFixed(2)),
      escapeCsv(totalKhr),
      escapeCsv(''),
      escapeCsv(''),
      escapeCsv(''),
      escapeCsv(''),
      escapeCsv(''),
    ].join(',');

    const bom = '\uFEFF';
    const csvContent = bom + [headers.join(','), ...rows, totalRow].join('\r\n');

    return new Response(csvContent, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="wedding-gift-notebook-${wedding?.slug || 'export'}.csv"`,
      },
    });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error exporting gift notebook:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

