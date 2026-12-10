import crypto from 'crypto';

/**
 * Generate a cryptographically secure random token (URL-safe base64 or hex)
 */
export function generateInvitationToken(prefix: string = ''): string {
  const randomBytes = crypto.randomBytes(12).toString('hex');
  if (prefix) {
    const sanitizedPrefix = prefix
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 20)
      .replace(/-+$/, '');
    if (sanitizedPrefix) {
      return `${sanitizedPrefix}-${randomBytes.slice(0, 8)}`;
    }
  }
  return randomBytes;
}

/**
 * Compute SHA-256 hash of an invitation token for secure database lookup
 */
export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token.trim()).digest('hex');
}
