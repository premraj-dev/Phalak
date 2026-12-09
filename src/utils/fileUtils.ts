import { BannerDesign } from '../types';

export function readFileAsDataUrl(file: File, maxDim = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image'));
    img.src = src;
  });
}

/**
 * Compresses a user-selected logo image client-side to a PNG Blob strictly under 100KB.
 */
export async function compressLogoUnder100KB(
  file: File
): Promise<{ blob: Blob; previewUrl: string }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const maxBytes = 100 * 1024;
    const dimensions = [320, 256, 200, 160, 128, 96, 64];

    for (const maxDim of dimensions) {
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round((img.width || maxDim) * scale));
      canvas.height = Math.max(1, Math.round((img.height || maxDim) * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) break;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const blob = await canvasToBlob(canvas, 'image/png');
      if (blob && blob.size < maxBytes) {
        const previewUrl = canvas.toDataURL('image/png');
        return { blob, previewUrl };
      }
    }

    // Final ultra-compact fallback if PNG still exceeds 100KB
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, 64, 64);
      const fallbackBlob = await canvasToBlob(canvas, 'image/png');
      if (fallbackBlob) {
        return { blob: fallbackBlob, previewUrl: canvas.toDataURL('image/png') };
      }
    }
    throw new Error('Could not compress logo under 100KB');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length <= maxChars) {
      current = (current + ' ' + w).trim();
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

export function formatIndianPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '').slice(0, 10);
  if (digits.length === 10) {
    return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return phone;
}

export function downloadBannerFile(banner: BannerDesign): void {
  const dims =
    banner.size === 'story'
      ? { w: 1080, h: 1920 }
      : banner.size === 'whatsapp'
      ? { w: 1280, h: 800 }
      : { w: 1080, h: 1080 };

  const isLight = banner.themeStyle === 'light';
  const bgStart = isLight ? '#F8FAFC' : banner.primaryColor;
  const bgEnd =
    banner.themeStyle === 'warm'
      ? '#451A03'
      : banner.themeStyle === 'vibrant'
      ? '#0F172A'
      : isLight
      ? '#EEF2FF'
      : '#111827';
  const fgMain = isLight ? '#101828' : '#FFFFFF';
  const fgSub = isLight ? '#475467' : '#E2E8F0';
  const badgeBg = isLight ? banner.primaryColor : banner.accentColor;
  const badgeFg = isLight ? '#FFFFFF' : '#111827';

  const headLines = wrapText(banner.headline, banner.size === 'whatsapp' ? 22 : 17);
  const subLines = wrapText(banner.subheadline, banner.size === 'whatsapp' ? 38 : 28);

  const headYStart = banner.size === 'story' ? 620 : banner.size === 'whatsapp' ? 280 : 370;
  const headSize = banner.size === 'story' ? 88 : banner.size === 'whatsapp' ? 66 : 78;
  const subSize = banner.size === 'story' ? 38 : 30;
  const subYStart = headYStart + headLines.length * (headSize + 14) + 32;

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${dims.w}" height="${dims.h}" viewBox="0 0 ${dims.w} ${dims.h}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bgStart}" />
      <stop offset="100%" stop-color="${bgEnd}" />
    </linearGradient>
  </defs>
  <rect width="${dims.w}" height="${dims.h}" fill="url(#bg)" />
  <circle cx="${dims.w - 120}" cy="140" r="280" fill="${banner.accentColor}" opacity="0.14" />
  <circle cx="110" cy="${dims.h - 140}" r="220" fill="${banner.primaryColor}" opacity="0.18" />
  <rect x="44" y="44" width="${dims.w - 88}" height="${dims.h - 88}" rx="36" fill="none" stroke="${fgMain}" stroke-opacity="0.18" stroke-width="3" />

  <text x="92" y="138" font-family="Plus Jakarta Sans, Noto Sans Devanagari, sans-serif" font-size="36" font-weight="700" fill="${fgMain}">${escapeXml(banner.shopName)}</text>
  ${banner.tagline ? `<text x="92" y="182" font-family="Plus Jakarta Sans, Noto Sans Devanagari, sans-serif" font-size="24" fill="${fgSub}" opacity="0.88">${escapeXml(banner.tagline)}</text>` : ''}

  <rect x="92" y="${headYStart - 120}" width="${Math.min(dims.w - 184, Math.max(280, banner.offerBadge.length * 26 + 70))}" height="68" rx="16" fill="${badgeBg}" />
  <text x="128" y="${headYStart - 75}" font-family="Plus Jakarta Sans, Noto Sans Devanagari, sans-serif" font-size="30" font-weight="800" fill="${badgeFg}">${escapeXml(banner.offerBadge)}</text>

  ${headLines
    .map(
      (line, i) =>
        `<text x="92" y="${headYStart + i * (headSize + 14)}" font-family="Plus Jakarta Sans, Noto Sans Devanagari, sans-serif" font-size="${headSize}" font-weight="800" fill="${fgMain}">${escapeXml(line)}</text>`
    )
    .join('\n  ')}

  ${subLines
    .map(
      (line, i) =>
        `<text x="92" y="${subYStart + i * (subSize + 12)}" font-family="Plus Jakarta Sans, Noto Sans Devanagari, sans-serif" font-size="${subSize}" font-weight="500" fill="${fgSub}">${escapeXml(line)}</text>`
    )
    .join('\n  ')}

  <rect x="92" y="${dims.h - 270}" width="380" height="86" rx="20" fill="${isLight ? '#101828' : '#FFFFFF'}" />
  <text x="130" y="${dims.h - 216}" font-family="Plus Jakarta Sans, Noto Sans Devanagari, sans-serif" font-size="36" font-weight="800" fill="${isLight ? '#FFFFFF' : banner.primaryColor}">${escapeXml(banner.priceText)}</text>

  <line x1="92" y1="${dims.h - 140}" x2="${dims.w - 92}" y2="${dims.h - 140}" stroke="${fgMain}" stroke-opacity="0.2" stroke-width="2" />
  <text x="92" y="${dims.h - 88}" font-family="Plus Jakarta Sans, Noto Sans Devanagari, sans-serif" font-size="28" font-weight="700" fill="${fgMain}">Call: +91 ${escapeXml(formatIndianPhone(banner.contactNumber))}</text>
  <text x="${dims.w - 92}" y="${dims.h - 88}" text-anchor="end" font-family="Plus Jakarta Sans, Noto Sans Devanagari, sans-serif" font-size="24" fill="${fgSub}">${escapeXml(banner.address.slice(0, 42))}</text>
</svg>`;

  const safeName = banner.shopName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const filename = `${safeName || 'phalak'}-${banner.size}.png`;

  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = dims.w;
    canvas.height = dims.h;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((pngBlob) => {
        const dlUrl = pngBlob ? URL.createObjectURL(pngBlob) : url;
        const a = document.createElement('a');
        a.href = dlUrl;
        a.download = pngBlob ? filename : filename.replace('.png', '.svg');
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => {
          URL.revokeObjectURL(url);
          if (pngBlob) URL.revokeObjectURL(dlUrl);
        }, 1500);
      }, 'image/png');
    } else {
      URL.revokeObjectURL(url);
    }
  };
  img.onerror = () => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.replace('.png', '.svg');
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };
  img.src = url;
}
