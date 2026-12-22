export function makeDocId(prefix = 'item'): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function normalizeDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function buildWhatsAppUrl(phoneRaw: string, message: string): string {
  const digits = normalizeDigits(phoneRaw);
  const fullNumber = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${fullNumber}?text=${encodeURIComponent(message)}`;
}

export function buildTelUrl(phoneRaw: string): string {
  const digits = normalizeDigits(phoneRaw);
  return digits.length === 10 ? `tel:+91${digits}` : `tel:+${digits}`;
}

export function buildMailtoUrl(email: string, subject: string, body: string): string {
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function isSafeMediaUrl(url: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  );
}

export function extractYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url.trim());
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '').trim();
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      if (parsed.pathname.startsWith('/embed/')) return url.trim();
      const v = parsed.searchParams.get('v');
      return v ? `https://www.youtube.com/embed/${v}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function getSafeMapsEmbedSrc(mapsEmbedUrl: string, streetAddress: string, city: string): string | null {
  const rawEmbed = mapsEmbedUrl.trim();
  if (rawEmbed) {
    // Allow user to paste either a full iframe HTML snippet or a direct embed URL
    const match = rawEmbed.match(/src=["']([^"']+)["']/i);
    const candidate = match ? match[1] : rawEmbed;
    if (
      candidate.startsWith('https://www.google.com/maps/embed') ||
      candidate.startsWith('https://maps.google.com/')
    ) {
      return candidate;
    }
    // If they pasted a standard Google Maps link and also entered a street address, fall back to address query embed
  }
  const cleanAddress = streetAddress.trim();
  if (cleanAddress.length >= 6) {
    const query = encodeURIComponent(`${cleanAddress}, ${city || 'Coimbatore'}`);
    return `https://maps.google.com/maps?q=${query}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }
  return null;
}

export function formatWeight(grams: number): string {
  const num = Number.isFinite(grams) ? grams : 0;
  return `${num.toFixed(num % 1 === 0 ? 1 : 2)} g`;
}

export function formatTimestamp(ts?: { toDate?: () => Date } | null): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Recently';
  try {
    return ts.toDate().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Recently';
  }
}

export function sanitizeRefCode(input: string): string {
  return input
    .toUpperCase()
    .trim()
    .replace(/[^A-Z0-9-]/g, '');
}

/**
 * Compresses an uploaded image file to a JPEG data URL small enough
 * for Firestore document storage (<= ~90 KB) while keeping crisp quality.
 */
export async function compressImageFileToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('File is too large. Please select an image under 10 MB.');
  }

  const readerDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error('Selected image could not be decoded.'));
    element.src = readerDataUrl;
  });

  const maxDimensions = [900, 720, 560, 420];
  const qualities = [0.76, 0.62, 0.5, 0.4];

  for (let i = 0; i < maxDimensions.length; i++) {
    const maxDim = maxDimensions[i];
    const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * ratio));
    const height = Math.max(1, Math.round(img.height * ratio));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas image compression is unavailable.');
    ctx.fillStyle = '#0B0A08';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const out = canvas.toDataURL('image/jpeg', qualities[i]);
    if (out.length <= 92000) {
      return out;
    }
  }

  throw new Error('Image is still too detailed after compression. Try a smaller photo or paste an image URL.');
}
