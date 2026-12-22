const OTP_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const OTP_LENGTH = 8;

/**
 * Generates a cryptographically strong 8-character unambiguous OTP (XXXX-XXXX).
 * 32^8 = ~1.1 trillion combinations — safe against online guessing without storing plaintext.
 */
export function generateOneTimeOtp(): string {
  const values = new Uint32Array(OTP_LENGTH);
  window.crypto.getRandomValues(values);
  let raw = '';
  for (let i = 0; i < OTP_LENGTH; i += 1) {
    raw += OTP_ALPHABET[values[i] % OTP_ALPHABET.length];
  }
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
}

export function normalizeOtpCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function maskOtpCode(code: string): string {
  const clean = normalizeOtpCode(code);
  const tail = clean.slice(-4).padStart(4, '•');
  return `••••-${tail}`;
}

export async function hashOtpCode(code: string): Promise<string> {
  const clean = normalizeOtpCode(code);
  const data = new TextEncoder().encode(`elvora-admin-otp:${clean}`);
  const digest = await window.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function isValidOtpFormat(code: string): boolean {
  const clean = normalizeOtpCode(code);
  return clean.length === OTP_LENGTH && /^[A-Z0-9]+$/.test(clean);
}
