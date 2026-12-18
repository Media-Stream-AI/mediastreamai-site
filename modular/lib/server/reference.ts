import { randomBytes } from 'node:crypto';

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // Crockford base32

/** Human-friendly enquiry reference: MSM-YYYYMMDD-XXXXXX. */
export function enquiryReference(now = new Date()): string {
  const d = now.toISOString().slice(0, 10).replace(/-/g, '');
  const bytes = randomBytes(6);
  let s = '';
  for (let i = 0; i < 6; i++) s += ALPHABET[bytes[i]! % 32];
  return `MSM-${d}-${s}`;
}
