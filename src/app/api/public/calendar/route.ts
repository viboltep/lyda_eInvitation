import { NextRequest, NextResponse } from 'next/server';

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function formatIcsUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function foldIcsLine(line: string): string {
  const maxBytes = 74;
  if (Buffer.byteLength(line, 'utf8') <= maxBytes) return line;
  const segmenter = new Intl.Segmenter('km', { granularity: 'grapheme' });
  const chunks: string[] = [];
  let current = '';
  for (const { segment } of segmenter.segment(line)) {
    const next = current + segment;
    const limit = chunks.length === 0 ? maxBytes : maxBytes - 1;
    if (Buffer.byteLength(next, 'utf8') > limit && current.length > 0) {
      chunks.push(current);
      current = segment;
    } else {
      current = next;
    }
  }
  if (current) chunks.push(current);
  return chunks.join('\r\n ');
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const title = (searchParams.get('title') || 'សិរីមង្គលអាពាហ៍ពិពាហ៍').slice(0, 200);
  const startParam = searchParams.get('start');
  const endParam = searchParams.get('end');
  const location = (searchParams.get('location') || '').slice(0, 300);
  const description = (
    searchParams.get('description') ||
    'សិរីមង្គលអាពាហ៍ពិពាហ៍ — Khmer Wedding Celebration'
  ).slice(0, 500);
  const eventUrl = (searchParams.get('url') || '').slice(0, 300);

  const startDate = startParam ? new Date(startParam) : new Date();
  if (Number.isNaN(startDate.getTime())) {
    return NextResponse.json({ error: 'Invalid start date' }, { status: 400 });
  }

  const endDate = endParam
    ? new Date(endParam)
    : new Date(startDate.getTime() + 5 * 60 * 60 * 1000);
  const safeEndDate = Number.isNaN(endDate.getTime())
    ? new Date(startDate.getTime() + 5 * 60 * 60 * 1000)
    : endDate;

  const dtStamp = formatIcsUtc(new Date());
  const dtStart = formatIcsUtc(startDate);
  const dtEnd = formatIcsUtc(safeEndDate);
  const uid = `wedding-${dtStart}@lyda-wedding`;

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Lyda Wedding//Khmer Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(title)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
  ];

  if (location) {
    lines.push(`LOCATION:${escapeIcsText(location)}`);
  }
  if (eventUrl && /^https?:\/\//i.test(eventUrl)) {
    lines.push(`URL:${eventUrl}`);
  }

  // Reminders: 1 day before and 2 hours before
  lines.push(
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(title)}`,
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  );

  const icsBody = lines.map(foldIcsLine).join('\r\n') + '\r\n';

  // Use inline disposition on Apple devices so Safari opens Apple Calendar natively
  const ua = request.headers.get('user-agent') || '';
  const isApple = /iPhone|iPad|iPod|Macintosh/i.test(ua);
  const disposition = isApple
    ? 'inline; filename="wedding-invitation.ics"'
    : 'attachment; filename="wedding-invitation.ics"';

  return new NextResponse(icsBody, {
    status: 200,
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': disposition,
      'Cache-Control': 'no-store',
    },
  });
}
