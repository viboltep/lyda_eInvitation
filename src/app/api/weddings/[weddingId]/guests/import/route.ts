import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireWeddingAccess, handleAuthError } from '@/lib/auth';
import { generateInvitationToken, hashToken } from '@/lib/tokens';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    const user = await requireWeddingAccess(weddingId, ['SUPER_ADMIN', 'WEDDING_OWNER', 'WEDDING_MANAGER']);
    const body = await request.json();

    const { rows } = body;
    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: 'Array of guest rows is required' }, { status: 400 });
    }

    const createdGuests = [];
    const rejectedRows = [];

    // Pre-fetch existing guest names or phones to detect duplicates
    const existingGuests = await prisma.guest.findMany({
      where: { weddingId },
      select: { nameKm: true, nameEn: true, phone: true },
    });
    const existingPhones = new Set(existingGuests.map((g) => g.phone).filter(Boolean));
    const existingNames = new Set(
      existingGuests.flatMap((g) => [g.nameKm.toLowerCase(), g.nameEn.toLowerCase()])
    );

    // Pre-fetch default group
    const defaultGroup = await prisma.guestGroup.findFirst({
      where: { weddingId },
    });

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const nameKm = (row.nameKm || row.name || '').trim();
      const nameEn = (row.nameEn || row.englishName || '').trim();
      const phone = (row.phone || '').trim() || null;
      const email = (row.email || '').trim() || null;
      const maxAttendees = parseInt(row.maxAttendees || row.guestsCount || '2', 10) || 2;
      const notes = (row.notes || '').trim() || null;

      if (!nameKm && !nameEn) {
        rejectedRows.push({
          row: i + 1,
          reason: 'Missing both Khmer and English name',
          data: row,
        });
        continue;
      }

      const finalNameKm = nameKm || nameEn;
      const finalNameEn = nameEn || nameKm;

      // Duplicate detection
      const isDuplicateName =
        existingNames.has(finalNameKm.toLowerCase()) ||
        existingNames.has(finalNameEn.toLowerCase());
      const isDuplicatePhone = phone && existingPhones.has(phone);

      if (isDuplicateName || isDuplicatePhone) {
        rejectedRows.push({
          row: i + 1,
          reason: isDuplicatePhone ? 'Duplicate phone number already registered' : 'Duplicate guest name already exists',
          data: row,
        });
        continue;
      }

      // Create guest
      const guest = await prisma.guest.create({
        data: {
          weddingId,
          nameKm: finalNameKm,
          nameEn: finalNameEn,
          phone,
          email,
          guestGroupId: defaultGroup?.id || null,
          maxAttendees,
          notes,
        },
      });

      const token = generateInvitationToken(finalNameEn);
      const tokenHash = hashToken(token);

      const invitation = await prisma.invitation.create({
        data: {
          weddingId,
          guestId: guest.id,
          token,
          tokenHash,
          status: 'ACTIVE',
        },
      });

      existingNames.add(finalNameKm.toLowerCase());
      existingNames.add(finalNameEn.toLowerCase());
      if (phone) existingPhones.add(phone);

      createdGuests.push({
        id: guest.id,
        nameKm: guest.nameKm,
        nameEn: guest.nameEn,
        token: invitation.token,
      });
    }

    await prisma.auditLog.create({
      data: {
        weddingId,
        actorId: user.id,
        action: 'GUESTS_BULK_IMPORTED',
        entityType: 'GUEST',
        metadata: JSON.stringify({
          importedCount: createdGuests.length,
          rejectedCount: rejectedRows.length,
        }),
      },
    });

    return NextResponse.json({
      success: true,
      importedCount: createdGuests.length,
      rejectedCount: rejectedRows.length,
      createdGuests,
      rejectedRows,
    });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Error importing guests:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
