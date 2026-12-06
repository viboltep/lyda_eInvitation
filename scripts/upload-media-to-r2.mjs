#!/usr/bin/env node
/**
 * Uploads all wedding photos, videos, music, and runtime uploads from public/
 * to Cloudflare R2 while preserving exact paths (images/*, video/*, music/*, uploads/*).
 *
 * Usage:
 *   npm run r2:sync
 *   npm run r2:sync -- --force   (re-upload even if file size matches)
 */

import fs from 'node:fs';
import path from 'node:path';
import { S3Client, PutObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';

const PROJECT_ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC_DIR = path.join(PROJECT_ROOT, 'public');
const TARGET_DIRS = ['images', 'video', 'music', 'uploads'];
const FORCE = process.argv.includes('--force');

// Load .env and .env.production if present (without overwriting existing shell env)
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(PROJECT_ROOT, '.env'));
loadEnvFile(path.join(PROJECT_ROOT, '.env.production'));

const accountId = process.env.R2_ACCOUNT_ID?.trim();
const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
const bucketName = process.env.R2_BUCKET_NAME?.trim();
const publicUrl = (
  process.env.R2_PUBLIC_URL?.trim() ||
  process.env.NEXT_PUBLIC_MEDIA_BASE_URL?.trim() ||
  ''
).replace(/\/+$/, '');

if (!accountId || !accessKeyId || !secretAccessKey || !bucketName) {
  console.error('Missing Cloudflare R2 credentials in .env or environment.');
  console.error('Required: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME');
  process.exit(1);
}

const CONTENT_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
};

function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return CONTENT_TYPES[ext] || 'application/octet-stream';
}

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue; // Skip .DS_Store etc.
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

const client = new S3Client({
  region: 'auto',
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

async function main() {
  const allFiles = TARGET_DIRS.flatMap((dir) => walkFiles(path.join(PUBLIC_DIR, dir)));
  console.log(`Found ${allFiles.length} media files across public/{${TARGET_DIRS.join(',')}}`);
  console.log(`Target R2 bucket: ${bucketName} (Account: ${accountId})`);

  let uploaded = 0;
  let skipped = 0;
  let failed = 0;

  for (const fullPath of allFiles) {
    const key = path.relative(PUBLIC_DIR, fullPath).split(path.sep).join('/');
    const stat = fs.statSync(fullPath);

    try {
      if (!FORCE) {
        try {
          const head = await client.send(
            new HeadObjectCommand({ Bucket: bucketName, Key: key })
          );
          if (head.ContentLength === stat.size) {
            skipped++;
            console.log(`  [skip]   ${key} (${(stat.size / 1024).toFixed(1)} KB)`);
            continue;
          }
        } catch {
          // Object does not exist yet — proceed to upload
        }
      }

      const body = fs.readFileSync(fullPath);
      const contentType = getContentType(fullPath);

      await client.send(
        new PutObjectCommand({
          Bucket: bucketName,
          Key: key,
          Body: body,
          ContentType: contentType,
          CacheControl: 'public, max-age=31536000, immutable',
        })
      );

      uploaded++;
      console.log(`  [upload] ${key} (${(stat.size / 1024).toFixed(1)} KB, ${contentType})`);
    } catch (err) {
      failed++;
      console.error(`  [ERROR]  ${key}:`, err?.message || err);
    }
  }

  console.log('');
  console.log(`R2 sync complete: ${uploaded} uploaded, ${skipped} skipped, ${failed} failed.`);
  if (publicUrl) {
    console.log(`Example photo URL: ${publicUrl}/images/wedding/IMG_3382.JPG`);
    console.log(`Example video URL: ${publicUrl}/video/love-story.mp4`);
  }

  if (failed > 0) {
    process.exit(1);
  }
}

main();
