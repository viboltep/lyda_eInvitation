import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { requireWeddingAccess, handleAuthError } from '@/lib/auth';
import { isR2Configured, uploadToR2 } from '@/lib/r2';

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const ALLOWED_AUDIO_TYPES: Record<string, string> = {
  'audio/mpeg': '.mp3',
  'audio/mp3': '.mp3',
  'audio/wav': '.wav',
  'audio/ogg': '.ogg',
  'audio/mp4': '.m4a',
};

const ALLOWED_VIDEO_TYPES: Record<string, string> = {
  'video/mp4': '.mp4',
  'video/quicktime': '.mov',
  'video/webm': '.webm',
};

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_AUDIO_BYTES = 20 * 1024 * 1024; // 20 MB
const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB

export async function POST(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    await requireWeddingAccess(weddingId, ['SUPER_ADMIN', 'WEDDING_OWNER', 'WEDDING_MANAGER']);

    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const mime = file.type;
    const isImage = mime in ALLOWED_IMAGE_TYPES;
    const isAudio = mime in ALLOWED_AUDIO_TYPES;
    const isVideo = mime in ALLOWED_VIDEO_TYPES;

    if (!isImage && !isAudio && !isVideo) {
      return NextResponse.json(
        { error: 'Unsupported file type. Allowed: JPG, PNG, WEBP, GIF, MP3, WAV, OGG, MP4, MOV, WEBM.' },
        { status: 400 }
      );
    }

    const maxBytes = isImage ? MAX_IMAGE_BYTES : isAudio ? MAX_AUDIO_BYTES : MAX_VIDEO_BYTES;
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: `File too large. Max size is ${Math.round(maxBytes / (1024 * 1024))}MB.` },
        { status: 400 }
      );
    }

    const ext = isImage
      ? ALLOWED_IMAGE_TYPES[mime]
      : isAudio
        ? ALLOWED_AUDIO_TYPES[mime]
        : ALLOWED_VIDEO_TYPES[mime];
    const assetType = isImage ? 'PHOTO' : isAudio ? 'AUDIO' : 'VIDEO';
    const safeWeddingDir = weddingId.replace(/[^a-zA-Z0-9_-]/g, '');
    const fileName = `${crypto.randomUUID()}${ext}`;
    const bytes = Buffer.from(await file.arrayBuffer());

    // Upload directly to Cloudflare R2 when configured
    if (isR2Configured()) {
      const key = `uploads/${safeWeddingDir}/${fileName}`;
      const uploaded = await uploadToR2({
        key,
        body: bytes,
        contentType: mime,
      });

      return NextResponse.json({
        success: true,
        url: uploaded.url,
        storageKey: uploaded.key,
        storage: 'r2',
        assetType,
        size: file.size,
      });
    }

    // Fallback to local filesystem when R2 is not configured (e.g., local dev)
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', safeWeddingDir);
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, fileName), bytes);

    const url = `/uploads/${safeWeddingDir}/${fileName}`;
    return NextResponse.json({
      success: true,
      url,
      storage: 'local',
      assetType,
      size: file.size,
    });
  } catch (error: unknown) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 });
  }
}
