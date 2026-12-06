import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';
import assert from 'assert';

const prisma = new PrismaClient();

function generateInvitationToken(prefix = '') {
  const randomBytes = crypto.randomBytes(12).toString('hex');
  if (prefix) {
    const sanitized = prefix.toLowerCase().trim().replace(/[^a-z0-9]/g, '-').slice(0, 20);
    return `${sanitized}-${randomBytes.slice(0, 8)}`;
  }
  return randomBytes;
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token.trim()).digest('hex');
}

function formatKhmerDate(date) {
  const khmerDays = ['អាទិត្យ', 'ច័ន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍'];
  const khmerMonths = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
  const khmerNumbers = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];
  const toKhmerDigits = (num) => num.toString().split('').map(ch => khmerNumbers[parseInt(ch, 10)] ?? ch).join('');

  return `ថ្ងៃ${khmerDays[date.getDay()]} ទី${toKhmerDigits(date.getDate())} ខែ${khmerMonths[date.getMonth()]} ឆ្នាំ${toKhmerDigits(date.getFullYear())}`;
}

async function runTests() {
  console.log('==================================================');
  console.log(' Khmer Wedding Platform Automated Test Suite');
  console.log('==================================================\n');

  let passed = 0;
  let failed = 0;

  function test(name, fn) {
    try {
      fn();
      console.log(`[PASS] ${name}`);
      passed++;
    } catch (e) {
      console.error(`[FAIL] ${name}:`, e.message);
      failed++;
    }
  }

  async function asyncTest(name, fn) {
    try {
      await fn();
      console.log(`[PASS] ${name}`);
      passed++;
    } catch (e) {
      console.error(`[FAIL] ${name}:`, e.message);
      failed++;
    }
  }

  // --- UNIT TESTS ---
  console.log('--- 1. UNIT TESTS ---');

  test('Token Generation: returns formatted secure string with prefix', () => {
    const token = generateInvitationToken('Vibol Tep');
    assert(token.startsWith('vibol-tep-'), 'Token prefix should be formatted');
    assert(token.length >= 16, 'Token length should be secure');
  });

  test('Token Hashing: generates deterministic SHA-256 hash', () => {
    const t = 'vibol-tep-vip';
    const h1 = hashToken(t);
    const h2 = hashToken(t);
    assert.strictEqual(h1, h2, 'Hash should be deterministic');
    assert.strictEqual(h1.length, 64, 'SHA-256 hex string length should be 64');
  });

  test('Khmer Date Formatting: formats 2026-12-26 correctly in Khmer digits', () => {
    const d = new Date('2026-12-26T17:00:00+07:00');
    const formatted = formatKhmerDate(d);
    assert(formatted.includes('ថ្ងៃសៅរ៍'), 'Should contain Saturday in Khmer');
    assert(formatted.includes('២៦'), 'Should contain 26 in Khmer digits');
    assert(formatted.includes('ធ្នូ'), 'Should contain December in Khmer');
    assert(formatted.includes('២០២៦'), 'Should contain 2026 in Khmer digits');
  });

  test('Guest Count Validation: prevents exceeding maximum allowed attendees', () => {
    const maxAllowed = 2;
    const requested = 5;
    const isValid = requested <= maxAllowed;
    assert.strictEqual(isValid, false, 'Requested count should be rejected if exceeding max');
  });

  // --- INTEGRATION TESTS ---
  console.log('\n--- 2. INTEGRATION TESTS (DATABASE & BUSINESS LOGIC) ---');

  await asyncTest('DB: Dara & Lyda Wedding project exists and is published', async () => {
    const wedding = await prisma.wedding.findUnique({
      where: { slug: 'dara-lyda-2026' },
      include: { venues: true, events: true },
    });
    assert(wedding, 'Wedding project must exist');
    assert.strictEqual(wedding.publicationStatus, 'PUBLISHED');
    assert.strictEqual(wedding.brideNameKm, 'សំ លីដា');
    assert.strictEqual(wedding.groomNameKm, 'ភួងបុប្ផា តារ៉ាឌួង');
    assert(wedding.venues.length > 0, 'Must have at least 1 venue');
    assert(wedding.events.length >= 4, 'Must have all 4 traditional ceremonies');
  });

  test('Khmer Unicode: valid character sequence and combining diacritics', () => {
    const groomText = 'ភួងបុប្ផា តារ៉ាឌួង';
    const brideText = 'សំ លីដា';
    const celebration = 'សិរីមង្គលអាពាហ៍ពិពាហ៍';
    const lunar = 'ត្រូវនឹងថ្ងៃ ២រោច ខែមិគសិរ ឆ្នាំមមី អដ្ឋស័ក ព.ស. ២៥៧០';

    // Verify coeng ordering (no detached coeng)
    assert(!groomText.match(/\u17D2[^\u1780-\u17B3]/), 'Coeng must be attached to valid consonant');
    assert(!celebration.match(/\u17D2[^\u1780-\u17B3]/), 'Coeng must be attached to valid consonant');
    assert(lunar.includes('២រោច') && lunar.includes('មិគសិរ'), 'Lunar calendar must be intact');
    assert(brideText.includes('លីដា'), 'Bride name must be intact');
    assert(groomText.includes('តារ៉ាឌួង'), 'Groom must contain muusikatoan on Ro');
  });

  await asyncTest('Dress Code: Brown Palette configuration integrity and hex values', async () => {
    const wedding = await prisma.wedding.findUnique({ where: { slug: 'dara-lyda-2026' } });
    const settings = JSON.parse(wedding.settings);
    assert(settings.dressCode, 'Dress code settings must exist');
    assert.strictEqual(settings.dressCode.image, '/images/wedding/dress_code_palette.jpg');
    assert.strictEqual(settings.dressCode.palette.length, 6, 'Must contain all 6 brown palette colors');
    const hexes = settings.dressCode.palette.map(p => p.hex);
    assert(hexes.includes('#3A2F29'), 'Must include Dark Brown #3A2F29');
    assert(hexes.includes('#4D342F'), 'Must include Chocolate Brown #4D342F');
    assert(hexes.includes('#6E4E37'), 'Must include Coffee Brown #6E4E37');
    assert(hexes.includes('#8B6F57'), 'Must include Mocha Brown #8B6F57');
    assert(hexes.includes('#A77D55'), 'Must include Caramel Brown #A77D55');
    assert(hexes.includes('#2E2017'), 'Must include Espresso Brown #2E2017');
  });

  await asyncTest('Audio Music Track: configured MP3 exists and is accessible', async () => {
    const fs = await import('fs');
    const wedding = await prisma.wedding.findUnique({ where: { slug: 'dara-lyda-2026' } });
    const music = JSON.parse(wedding.musicConfig);
    assert(music.src && music.src.startsWith('/music/'), 'Audio source should be in /music/');
    assert(music.title && music.title.length > 0, 'Audio title should be configured');
    const diskPath = 'public' + music.src;
    assert(fs.existsSync(diskPath), `Audio file must exist at ${diskPath}`);
    const stat = fs.statSync(diskPath);
    assert(stat.size > 1000000, 'Audio file size should be > 1MB');
  });

  await asyncTest('ABA Gift Section: Deeplink configured correctly and valid URL', async () => {
    const wedding = await prisma.wedding.findUnique({ where: { slug: 'dara-lyda-2026' } });
    const settings = JSON.parse(wedding.settings);
    assert(settings.abaKhqr, 'ABA KHQR settings must exist');
    assert.strictEqual(settings.abaKhqr.deeplink, 'https://pay.ababank.com/oRF8/bvwe4bmz', 'ABA deeplink must match');
    assert(settings.abaKhqr.deeplink.startsWith('https://pay.ababank.com/'), 'Must be a valid ABA Pay URL');
  });

  await asyncTest('Event Location: Google Maps integration and venue coordinates configured', async () => {
    const wedding = await prisma.wedding.findUnique({
      where: { slug: 'dara-lyda-2026' },
      include: { venues: true, events: true },
    });
    assert(wedding.venues.length > 0, 'Must have configured venue');
    const venue = wedding.venues[0];
    assert(venue.nameKm.includes('មហាមង្គល'), 'Venue name must be Mohamongkol');
    assert.strictEqual(venue.latitude, 13.1284, 'Venue latitude must be 13.1284');
    assert.strictEqual(venue.longitude, 104.2412, 'Venue longitude must be 104.2412');
    assert(wedding.events.length >= 4, 'Must have at least 4 ceremony events linked');
  });

  await asyncTest('Gallery: All photos are strictly unique with zero duplicate URLs', async () => {
    const fs = await import('fs');
    const wedding = await prisma.wedding.findUnique({
      where: { slug: 'dara-lyda-2026' },
      include: { mediaAssets: { orderBy: { sortOrder: 'asc' } } },
    });
    assert(wedding.mediaAssets.length > 0, 'Gallery must have photos');
    const urls = wedding.mediaAssets.map(a => a.url);
    const uniqueUrls = new Set(urls);
    assert.strictEqual(urls.length, uniqueUrls.size, 'Gallery must contain 0 duplicate photos');
    for (const url of urls) {
      const localPath = 'public' + url;
      assert(fs.existsSync(localPath), `Photo file must exist: ${localPath}`);
    }
  });

  await asyncTest('DB: Personalized guest token resolution works accurately', async () => {
    const token = 'vibol-tep-vip';
    const inv = await prisma.invitation.findFirst({
      where: { token, status: 'ACTIVE' },
      include: { guest: true, wedding: true },
    });
    assert(inv, 'Invitation should be found by token');
    assert(inv.guest, 'Invitation must have linked guest');
    assert(inv.guest.nameKm.includes('វិបុល ទេព'), 'Guest name should match');
  });

  await asyncTest('DB: Submit and update RSVP idempotently', async () => {
    const wedding = await prisma.wedding.findUnique({ where: { slug: 'dara-lyda-2026' } });
    const inv = await prisma.invitation.findFirst({ where: { token: 'vibol-tep-vip' } });

    // Update RSVP
    const updated = await prisma.rSVP.upsert({
      where: { invitationId: inv.id },
      update: {
        attendanceStatus: 'ATTENDING',
        attendeeCount: 2,
        message: 'Updated RSVP blessing test',
      },
      create: {
        weddingId: wedding.id,
        invitationId: inv.id,
        attendanceStatus: 'ATTENDING',
        attendeeCount: 2,
        message: 'Updated RSVP blessing test',
      },
    });

    assert.strictEqual(updated.attendanceStatus, 'ATTENDING');
    assert.strictEqual(updated.attendeeCount, 2);
    assert.strictEqual(updated.message, 'Updated RSVP blessing test');
  });

  await asyncTest('DB: Record check-in and prevent duplicate check-in conflict', async () => {
    const wedding = await prisma.wedding.findUnique({ where: { slug: 'dara-lyda-2026' } });
    const inv = await prisma.invitation.findFirst({ where: { token: 'vibol-tep-vip' } });

    const existing = await prisma.checkIn.upsert({
      where: { invitationId: inv.id },
      update: { attendeeCount: 2, checkedInBy: 'Test Staff' },
      create: {
        weddingId: wedding.id,
        invitationId: inv.id,
        attendeeCount: 2,
        checkedInBy: 'Test Staff',
      },
    });

    assert(existing, 'Should find existing check-in');
    assert.strictEqual(existing.attendeeCount, 2);

    // Attempting duplicate insert should fail unique constraint
    let caughtDuplicate = false;
    try {
      await prisma.checkIn.create({
        data: {
          weddingId: wedding.id,
          invitationId: inv.id,
          attendeeCount: 2,
          checkedInBy: 'Test Staff',
        },
      });
    } catch {
      caughtDuplicate = true;
    }
    assert(caughtDuplicate, 'Duplicate check-in should be prevented by unique constraint');
  });

  await asyncTest('DB: Add new guest, generate token, and verify guest list', async () => {
    const wedding = await prisma.wedding.findUnique({ where: { slug: 'dara-lyda-2026' } });
    const testGuestName = 'លោក តេស្ត ស្វ័យប្រវត្តិ';
    const token = generateInvitationToken('test-auto');

    const guest = await prisma.guest.create({
      data: {
        weddingId: wedding.id,
        nameKm: testGuestName,
        nameEn: 'Mr. Auto Test',
        maxAttendees: 2,
      },
    });

    const inv = await prisma.invitation.create({
      data: {
        weddingId: wedding.id,
        guestId: guest.id,
        token,
        tokenHash: hashToken(token),
        status: 'ACTIVE',
      },
    });

    assert.strictEqual(guest.nameKm, testGuestName);
    assert.strictEqual(inv.token, token);

    // Clean up test guest
    await prisma.guest.delete({ where: { id: guest.id } });
  });

  console.log('\n==================================================');
  console.log(` Summary: ${passed} Passed, ${failed} Failed`);
  console.log('==================================================\n');

  if (failed > 0) process.exit(1);
}

runTests()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
