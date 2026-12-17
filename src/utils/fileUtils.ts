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

export function formatIndianPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '').slice(0, 10);
  if (digits.length === 10) {
    return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return phone;
}

export function getBannerPngFilename(banner: BannerDesign): string {
  const safeName = (banner.shopName || 'phalak')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `${safeName || 'phalak'}-${banner.size}.png`;
}

export async function getBannerPngBlob(
  banner: BannerDesign,
  fallbackLang: 'en' | 'hi' | 'mr' | 'bn' | 'ta' | 'te' | 'gu' | 'kn' | 'ml' | 'pa' | 'ur' = 'en'
): Promise<{ blob: Blob; dataUrl: string }> {
  const { getCachedRenderedBanner, renderBannerToPng } = await import(
    '../lib/renderBanner'
  );

  const cached = getCachedRenderedBanner(banner, fallbackLang);
  if (cached) {
    return { blob: cached.blob, dataUrl: cached.dataUrl };
  }

  if (banner.renderedPngUrl && banner.renderedPngUrl.startsWith('data:image/png')) {
    const res = await fetch(banner.renderedPngUrl);
    const blob = await res.blob();
    return { blob, dataUrl: banner.renderedPngUrl };
  }

  const rendered = await renderBannerToPng(banner, fallbackLang);
  return { blob: rendered.blob, dataUrl: rendered.dataUrl };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function downloadBannerFile(
  banner: BannerDesign,
  fallbackLang: 'en' | 'hi' | 'mr' | 'bn' | 'ta' | 'te' | 'gu' | 'kn' | 'ml' | 'pa' | 'ur' = 'en'
): Promise<void> {
  const filename = getBannerPngFilename(banner);
  const { blob } = await getBannerPngBlob(banner, fallbackLang);
  triggerBlobDownload(blob, filename);
}

