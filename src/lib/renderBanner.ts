import { AppLanguage, BannerDesign } from '../types';
import { getLanguageMeta, isRtlLanguage } from '../i18n';
import { formatIndianPhone } from '../utils/fileUtils';
import {
  containsUnsupportedClaim,
  getOccasionGreetingLine,
  resolveBannerLanguage,
} from './generateBanner';
import {
  DesignMotif,
  resolveDesignRule,
  selectBannerMotifs,
} from './designRules';
import { getLibraryProductForm } from './textLibrary';
import { selectBestVisualAsset } from './visualEngine';
import { resolveAdvancedComposition } from './compositionEngine';

export interface RenderedBannerOutput {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
  renderedAllText: string;
}

const RENDER_CACHE = new Map<string, RenderedBannerOutput>();
const MAX_CACHE_ENTRIES = 40;

function getRenderCacheKey(banner: BannerDesign, lang: AppLanguage): string {
  return [
    'v6',
    banner.id,
    banner.variant,
    banner.occasion || '',
    (banner.mentions || []).join(','),
    (banner.selectedProducts || []).join(','),
    banner.shopCategory || '',
    banner.style || '',
    banner.tone || '',
    banner.themeStyle,
    banner.size,
    lang,
    banner.primaryColor,
    banner.headline,
    banner.subheadline,
    banner.offerBadge,
    banner.priceText,
    banner.ctaText,
    banner.requirement,
    banner.shopName,
    banner.shopLogoUrl || '',
    banner.productPhotoUrl || '',
    banner.contactNumber,
    banner.address,
    banner.tagline,
  ].join('|');
}

export function getCachedRenderedBanner(
  banner: BannerDesign,
  fallbackLang: AppLanguage = 'en'
): RenderedBannerOutput | null {
  const lang = resolveBannerLanguage(banner.language, fallbackLang);
  return RENDER_CACHE.get(getRenderCacheKey(banner, lang)) || null;
}

function setCachedRenderedBanner(key: string, value: RenderedBannerOutput): void {
  if (RENDER_CACHE.size >= MAX_CACHE_ENTRIES) {
    const oldest = RENDER_CACHE.keys().next().value;
    if (oldest) RENDER_CACHE.delete(oldest);
  }
  RENDER_CACHE.set(key, value);
}

export function getBannerDimensions(size: BannerDesign['size']): {
  width: number;
  height: number;
} {
  if (size === 'story') return { width: 1080, height: 1920 };
  if (size === 'whatsapp') return { width: 1080, height: 1350 };
  return { width: 1080, height: 1080 };
}

// ---------------------------------------------------------------------------
// Customer Fact Extraction, Deadline Formatting, Hook Extraction & Verification
// ---------------------------------------------------------------------------

interface CustomerFacts {
  percents: string[];
  prices: string[];
  dates: string[];
  numbers: string[];
  conditions: string[];
  products: string[];
  deadlineLine: string | null;
  requiredTokens: string[];
}

interface MainHookInfo {
  bigValue: string;
  label: string;
}

const MONTH_PATTERN =
  '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?|जाने(?:वारी)?|फेब्रु(?:वारी)?|मार्च|एप्रि(?:ल)?|मे|जून|जुलै|ऑग(?:स्ट)?|सप्टें(?:बर)?|ऑक्टो(?:बर)?|नोव्हें(?:बर)?|डिसें(?:बर)?|जन(?:वरी)?|फर(?:वरी)?|अप्रै(?:ल)?|मई|जुल(?:ाई)?|अग(?:स्त)?|सित(?:ंबर)?|अक्तू(?:बर)?|अक्टूबर|नवं(?:बर)?|दिसं?(?:बर)?|दिसम्बर)';

const DAY_PATTERN =
  '(?:Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|रविवार|सोमवार|मंगळवार|मंगलवार|बुधवार|गुरुवार|शुक्रवार|शनिवार)';

function formatDeadlineLine(rawDatePhrase: string, lang: AppLanguage): string {
  const cleaned = rawDatePhrase.trim().replace(/[.,!]+$/, '');
  if (!cleaned) return '';

  if (lang === 'mr') {
    if (/ऑफर/i.test(cleaned) && /पर्यंत/.test(cleaned)) return cleaned;
    const core = cleaned
      .replace(/^(?:ऑफर|offer|valid\s+(?:till|until|up\s*to)|till|until|upto)\s+/i, '')
      .replace(/(?:पर्यंत|तक)\s*$/, '')
      .trim();
    return `ऑफर ${core}पर्यंत`;
  }
  if (lang === 'hi') {
    if (/ऑफर/i.test(cleaned) && /तक/.test(cleaned)) return cleaned;
    const core = cleaned
      .replace(/^(?:ऑफर|offer|valid\s+(?:till|until|up\s*to)|till|until|upto)\s+/i, '')
      .replace(/(?:पर्यंत|तक)\s*$/, '')
      .trim();
    return `ऑफर ${core} तक`;
  }
  if (lang === 'bn') {
    const core = cleaned
      .replace(/^(?:offer|valid\s+(?:till|until|up\s*to)|till|until|upto)\s+/i, '')
      .trim();
    return `অফার ${core} পর্যন্ত`;
  }
  if (lang === 'gu') {
    const core = cleaned
      .replace(/^(?:offer|valid\s+(?:till|until|up\s*to)|till|until|upto)\s+/i, '')
      .trim();
    return `ઓફર ${core} સુધી`;
  }
  if (/^(?:offer|valid)\b/i.test(cleaned)) return cleaned;
  const core = cleaned.replace(/^(?:till|until|up\s*to|upto)\s+/i, '').trim();
  return `Offer valid till ${core}`;
}

function extractCustomerFacts(
  requirement: string,
  lang: AppLanguage,
  selectedProducts?: string[]
): CustomerFacts {
  const text = (requirement || '').trim();
  const cleanProducts = Array.from(
    new Set((selectedProducts || []).map((p) => p.trim()).filter(Boolean))
  );

  if (!text && cleanProducts.length === 0) {
    return {
      percents: [],
      prices: [],
      dates: [],
      numbers: [],
      conditions: [],
      products: [],
      deadlineLine: null,
      requiredTokens: [],
    };
  }

  const percents = Array.from(text.matchAll(/\d+(?:\.\d+)?\s*%/g)).map((m) =>
    m[0].replace(/\s+/g, '')
  );

  const prices = Array.from(
    text.matchAll(/(?:₹|rs\.?|inr)\s*\d[\d,]*(?:\.\d+)?(?:\s*\/-)?/gi)
  ).map((m) => m[0].trim());

  const dateMatches: string[] = [];
  const fullDateRegex = new RegExp(
    `(?:(?:ऑफर|offer|valid\\s+(?:till|until|up\\s*to)|till|until|upto|before)\\s+)?\\d{1,2}(?:st|nd|rd|th)?\\s+${MONTH_PATTERN}(?:\\s+\\d{2,4})?(?:\\s*(?:पर्यंत|तक))?`,
    'gi'
  );
  const slashDateRegex = /\b\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?\b/g;
  const weekdayDeadlineRegex = new RegExp(
    `(?:(?:ऑफर|offer|valid\\s+(?:till|until|up\\s*to)|till|until|upto)\\s+${DAY_PATTERN}(?:\\s*(?:पर्यंत|तक))?|${DAY_PATTERN}(?:पर्यंत|तक))`,
    'gi'
  );

  for (const m of text.matchAll(fullDateRegex)) dateMatches.push(m[0].trim());
  for (const m of text.matchAll(slashDateRegex)) dateMatches.push(m[0].trim());
  for (const m of text.matchAll(weekdayDeadlineRegex)) dateMatches.push(m[0].trim());

  const uniqueDates = Array.from(new Set(dateMatches));
  const deadlineLine =
    uniqueDates.length > 0 ? formatDeadlineLine(uniqueDates[0], lang) : null;

  const rawNumbers = Array.from(text.matchAll(/\d[\d,]*(?:\.\d+)?/g)).map((m) =>
    m[0].trim()
  );
  const uniqueNumbers = Array.from(new Set(rawNumbers));

  // Extract explicit short conditions (e.g. "min purchase ₹999", "only on sarees", "t&c apply", "limited stock")
  const conditionRegex =
    /(?:\b(?:only\s+(?:on|for|today)|valid\s+on|min(?:imum)?\s+(?:bill|order|purchase)|above\s+₹?\d+|first\s+\d+|limited\s+stock|conditions?\s+apply|t&c\s+apply|no\s+exchange|free\s+delivery|members?\s+only|फक्त\s+[^,।!]+|केवल\s+[^,।!]+|शर्तें\s+लागू|अटी\s+लागू)\b[^,।!\n]*)/gi;
  const conditions = Array.from(
    new Set(
      Array.from(text.matchAll(conditionRegex)).map((m) =>
        m[0].trim().replace(/[.,!]+$/, '')
      )
    )
  ).filter((c) => c.length >= 4 && c.length <= 48);

  const requiredTokens: string[] = [];
  const seenNorm = new Set<string>();
  const addToken = (tok: string) => {
    const norm = tok.toLowerCase().replace(/[\s,]+/g, '');
    if (!norm || seenNorm.has(norm)) return;
    seenNorm.add(norm);
    requiredTokens.push(tok);
  };

  percents.forEach(addToken);
  prices.forEach(addToken);
  uniqueDates.forEach(addToken);
  cleanProducts.forEach(addToken);
  conditions.forEach(addToken);
  uniqueNumbers.forEach((n) => {
    const cleanN = n.replace(/,/g, '');
    const covered = requiredTokens.some((existing) =>
      existing.replace(/,/g, '').includes(cleanN)
    );
    if (!covered) addToken(n);
  });

  return {
    percents,
    prices,
    dates: uniqueDates,
    numbers: uniqueNumbers,
    conditions,
    products: cleanProducts,
    deadlineLine,
    requiredTokens,
  };
}

function normalizeForCheck(text: string): string {
  return (text || '').toLowerCase().replace(/[\s,]+/g, '');
}

function findMissingFactTokens(
  facts: CustomerFacts,
  renderedAllText: string,
  lang: AppLanguage
): string[] {
  const haystack = normalizeForCheck(renderedAllText);
  const productNormSet = new Set(facts.products.map((p) => normalizeForCheck(p)));
  const missing: string[] = [];

  for (const tok of facts.requiredTokens) {
    const needle = normalizeForCheck(tok);
    if (!needle) continue;
    if (!haystack.includes(needle)) {
      if (productNormSet.has(needle)) {
        const form = getLibraryProductForm(tok, lang).formatted;
        if (form && haystack.includes(normalizeForCheck(form))) {
          continue;
        }
      }

      const digitsOnly = needle.replace(/\D/g, '');
      const significantWords = tok
        .split(/\s+/)
        .filter(
          (w) =>
            w.length >= 3 &&
            !/^(till|until|valid|offer|upto|ऑफर|only|for)$/i.test(w)
        );
      const hasWordMatch =
        significantWords.length > 0 &&
        significantWords.every((w) => haystack.includes(normalizeForCheck(w)));

      if (digitsOnly && hasWordMatch && haystack.includes(digitsOnly)) {
        continue;
      }
      if (!digitsOnly && hasWordMatch) {
        continue;
      }
      missing.push(tok);
    }
  }

  return missing;
}

function extractMainHook(
  banner: BannerDesign,
  facts: CustomerFacts,
  lang: AppLanguage
): MainHookInfo | null {
  const sources = [
    banner.offerBadge,
    banner.priceText,
    banner.requirement,
  ]
    .filter(Boolean)
    .join(' ');

  // 1. Percent offer
  const pctMatch = sources.match(/(\d{1,3}(?:\.\d+)?)\s*%/);
  if (pctMatch || facts.percents.length > 0) {
    const pctNum = pctMatch ? pctMatch[1] : facts.percents[0].replace('%', '');
    const bigValue = `${pctNum}%`;

    const badgeRaw = (banner.offerBadge || '').trim();
    let label = '';
    if (badgeRaw && !/^\d+\s*%$/.test(badgeRaw)) {
      const stripped = badgeRaw
        .replace(new RegExp(`${pctNum}\\s*%`, 'i'), '')
        .trim();
      if (stripped) label = stripped.toUpperCase();
    }
    if (!label) {
      const defaultOffLabel: Record<AppLanguage, string> = {
        en: 'FLAT OFF',
        hi: 'महा छूट',
        mr: 'खास सूट',
        bn: 'বিশেষ ছাড়',
        ta: 'சிறப்பு தள்ளுபடி',
        te: 'ప్రత్యేక తగ్గింపు',
        gu: 'ખાસ છૂટ',
        kn: 'ವಿಶೇಷ ರಿಯಾಯಿತಿ',
        ml: 'പ്രത്യേക കിഴിവ്',
        pa: 'ਖ਼ਾਸ ਛੋਟ',
        ur: 'خاص رعایت',
      };
      label = defaultOffLabel[lang];
    }
    return { bigValue, label };
  }

  // 2. Price hook
  const priceMatch = sources.match(/(?:₹|rs\.?|inr)\s*(\d[\d,]*(?:\.\d+)?)/i);
  if (priceMatch || facts.prices.length > 0) {
    const bigValue = priceMatch
      ? `₹${priceMatch[1]}`
      : facts.prices[0].replace(/\s+/g, '');
    const startLabel: Record<AppLanguage, string> = {
      en: 'SPECIAL PRICE',
      hi: 'खास कीमत',
      mr: 'फक्त किंमत',
      bn: 'বিশেষ দাম',
      ta: 'சிறப்பு விலை',
      te: 'ప్రత్యేక ధర',
      gu: 'ખાસ કિંમત',
      kn: 'ವಿಶೇಷ ಬೆಲೆ',
      ml: 'പ്രത്യേക വില',
      pa: 'ਖ਼ਾਸ ਕੀਮਤ',
      ur: 'خاص قیمت',
    };
    const badgeRaw = (banner.offerBadge || '').trim();
    const cleanedLabel = badgeRaw
      .replace(/(?:₹|rs\.?|inr)\s*\d[\d,]*(?:\.\d+)?/gi, '')
      .trim();
    return {
      bigValue,
      label: cleanedLabel || startLabel[lang],
    };
  }

  // 3. Explicit non-numeric offer badge (e.g., Buy 1 Get 1 Free on Shirts)
  const explicitOffer = (banner.offerBadge || '').trim();
  if (explicitOffer) {
    if (/buy\s*1\s*get\s*1/i.test(explicitOffer)) {
      const rest = explicitOffer
        .replace(/buy\s*1\s*get\s*1(?:\s*free)?/i, '')
        .trim();
      return {
        bigValue: '1 + 1',
        label: rest ? `FREE ${rest.toUpperCase()}` : 'FREE OFFER',
      };
    }
    return { bigValue: explicitOffer, label: '' };
  }

  return null;
}

// ---------------------------------------------------------------------------
// Address Normalization & 2-Line Wrapping (NEVER truncate with "...")
// ---------------------------------------------------------------------------

const STATE_NAMES = new Set([
  'maharashtra',
  'महाराष्ट्र',
  'karnataka',
  'कर्नाटक',
  'gujarat',
  'गुजरात',
  'rajasthan',
  'राजस्थान',
  'uttar pradesh',
  'madhya pradesh',
  'tamil nadu',
  'telangana',
  'andhra pradesh',
  'west bengal',
  'kerala',
  'punjab',
  'haryana',
  'bihar',
  'odisha',
  'goa',
  'jharkhand',
  'chhattisgarh',
  'assam',
  'delhi',
  'india',
  'भारत',
]);

function normalizeAddressString(raw: string): string {
  return (raw || '')
    .replace(/\r?\n+/g, ', ')
    .replace(/\s*,\s*/g, ', ')
    .replace(/(?:,\s*){2,}/g, ', ')
    .replace(/^[,\s]+|[,\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractCityFromAddress(address: string): string {
  const cleaned = normalizeAddressString(address);
  if (!cleaned) return '';

  const commaParts = cleaned
    .split(',')
    .map((p) => p.replace(/[-–]?\s*\b\d{6}\b/g, '').trim())
    .filter(Boolean);

  while (
    commaParts.length > 1 &&
    STATE_NAMES.has(commaParts[commaParts.length - 1].toLowerCase())
  ) {
    commaParts.pop();
  }

  if (commaParts.length >= 2) {
    return commaParts[commaParts.length - 1];
  }

  const single = commaParts[0] || cleaned;
  const words = single
    .replace(/[-–]?\s*\b\d{6}\b/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length <= 2) return words.join(' ');
  const lastWord = words[words.length - 1].toLowerCase();
  if (STATE_NAMES.has(lastWord) && words.length >= 2) {
    return words[words.length - 2];
  }
  return words.slice(-2).join(' ');
}

function wrapAddressLinesClean(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const normalized = normalizeAddressString(text);
  if (!normalized) return [];
  // Keep commas attached to preceding word so a line NEVER starts with a comma
  const rawTokens = normalized.split(/\s+/).filter(Boolean);
  const tokens: string[] = [];
  for (const tok of rawTokens) {
    if (/^[,.;:]+$/.test(tok) && tokens.length > 0) {
      tokens[tokens.length - 1] += tok;
    } else {
      tokens.push(tok.replace(/^,+/, ''));
    }
  }

  const lines: string[] = [];
  let current = '';
  for (const tok of tokens) {
    if (!tok) continue;
    const candidate = current ? `${current} ${tok}` : tok;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current.replace(/^[,\s]+/, '').trim());
        current = '';
      }
      current = tok.replace(/^[,\s]+/, '').trim();
    }
  }
  if (current) {
    lines.push(current.replace(/^[,\s]+/, '').trim());
  }
  return lines.filter(Boolean);
}

function fitAddressFooterLines(
  ctx: CanvasRenderingContext2D,
  address: string,
  maxWidth: number,
  fontFamily: string,
  baseSize: number
): { lines: string[]; fontSize: number; lineHeight: number } {
  const normalized = normalizeAddressString(address);
  if (!normalized) return { lines: [], fontSize: baseSize, lineHeight: Math.round(baseSize * 1.24) };

  const sizes = [baseSize, Math.max(18, baseSize - 2), Math.max(16, baseSize - 4)];

  const tryWrapMax2 = (text: string) => {
    for (const size of sizes) {
      ctx.font = `500 ${size}px ${fontFamily}`;
      const lines = wrapAddressLinesClean(ctx, text, maxWidth);
      const widest = lines.reduce(
        (acc, l) => Math.max(acc, ctx.measureText(l).width),
        0
      );
      if (lines.length <= 2 && widest <= maxWidth + 1) {
        return {
          lines,
          fontSize: size,
          lineHeight: Math.round(size * 1.24),
        };
      }
    }
    return null;
  };

  // 1. Try full address up to 2 lines (never truncate with "...")
  const fullFit = tryWrapMax2(normalized);
  if (fullFit) return fullFit;

  // 2. Too long -> fall back to saved city only (max 2 lines, never truncate with "...")
  const city = extractCityFromAddress(normalized);
  if (city) {
    const cityFit = tryWrapMax2(city);
    if (cityFit) return cityFit;
    ctx.font = `500 ${sizes[sizes.length - 1]}px ${fontFamily}`;
    return {
      lines: wrapAddressLinesClean(ctx, city, maxWidth).slice(0, 2),
      fontSize: sizes[sizes.length - 1],
      lineHeight: Math.round(sizes[sizes.length - 1] * 1.24),
    };
  }

  ctx.font = `500 ${sizes[sizes.length - 1]}px ${fontFamily}`;
  return {
    lines: wrapAddressLinesClean(ctx, normalized, maxWidth).slice(0, 2),
    fontSize: sizes[sizes.length - 1],
    lineHeight: Math.round(sizes[sizes.length - 1] * 1.24),
  };
}

// ---------------------------------------------------------------------------
// Color & WCAG Contrast Utilities (Min 4.5:1)
// ---------------------------------------------------------------------------

function parseHexColor(hex: string): [number, number, number] {
  const cleaned = (hex || '').trim().replace(/^#/, '');
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return [r, g, b];
    }
  }
  if (cleaned.length === 6) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return [r, g, b];
    }
  }
  return [30, 79, 216];
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${[clamp(r), clamp(g), clamp(b)]
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')}`;
}

function mixHex(hexA: string, hexB: string, ratioB: number): string {
  const [r1, g1, b1] = parseHexColor(hexA);
  const [r2, g2, b2] = parseHexColor(hexB);
  const t = Math.max(0, Math.min(1, ratioB));
  return toHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = parseHexColor(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function getRelativeLuminance(hex: string): number {
  const [r, g, b] = parseHexColor(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

function pickReadableText(bgHex: string): {
  primary: string;
  secondary: string;
  isDarkBg: boolean;
} {
  const whiteContrast = getContrastRatio(bgHex, '#FFFFFF');
  const darkContrast = getContrastRatio(bgHex, '#111827');
  if (whiteContrast >= 4.5 && whiteContrast >= darkContrast) {
    return {
      primary: '#FFFFFF',
      secondary: 'rgba(255, 255, 255, 0.88)',
      isDarkBg: true,
    };
  }
  if (darkContrast >= 4.5) {
    return {
      primary: '#111827',
      secondary: 'rgba(17, 24, 39, 0.82)',
      isDarkBg: false,
    };
  }
  return whiteContrast >= darkContrast
    ? { primary: '#FFFFFF', secondary: 'rgba(255, 255, 255, 0.88)', isDarkBg: true }
    : { primary: '#111827', secondary: 'rgba(17, 24, 39, 0.82)', isDarkBg: false };
}

function ensureAccessibleOnBg(fgHex: string, bgHex: string): string {
  if (getContrastRatio(fgHex, bgHex) >= 4.5) return fgHex;
  const isLightBg = getRelativeLuminance(bgHex) > 0.4;
  const target = isLightBg ? '#111827' : '#FFFFFF';
  let candidate = fgHex;
  for (let i = 0; i < 8; i++) {
    if (getContrastRatio(candidate, bgHex) >= 4.5) return candidate;
    candidate = mixHex(candidate, target, 0.24);
  }
  return target;
}

// ---------------------------------------------------------------------------
// Font & CORS-Safe Image Loading
// ---------------------------------------------------------------------------

async function ensureLanguageFontLoaded(lang: AppLanguage): Promise<string> {
  const meta = getLanguageMeta(lang);

  if (typeof document !== 'undefined' && meta.fontUrl) {
    const linkId = `phalak-canvas-font-${lang}`;
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = meta.fontUrl;
      document.head.appendChild(link);
    }
  }

  const primaryFontMatch = meta.fontFamily.match(/"([^"]+)"/);
  const primaryFont = primaryFontMatch ? primaryFontMatch[1] : 'Plus Jakarta Sans';

  if (typeof document !== 'undefined' && document.fonts?.load) {
    const timeout = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 2200);
    });
    const loaders = Promise.allSettled([
      document.fonts.load(`800 48px "${primaryFont}"`),
      document.fonts.load(`500 32px "${primaryFont}"`),
      document.fonts.ready,
    ]);
    await Promise.race([loaders, timeout]);
  }

  return meta.fontFamily;
}

function decodeImageElement(src: string, crossOrigin?: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (crossOrigin) img.crossOrigin = crossOrigin;
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = src;
  });
}

function appendCacheBustParam(url: string): string {
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}_canvas=1`;
}

async function loadImageForCanvas(url: string | null | undefined): Promise<{
  img: HTMLImageElement;
  cleanup?: () => void;
} | null> {
  if (!url || !url.trim()) return null;

  if (url.startsWith('data:') || url.startsWith('blob:')) {
    try {
      const img = await decodeImageElement(url);
      return { img };
    } catch {
      return null;
    }
  }

  try {
    const res = await fetch(url, { mode: 'cors', cache: 'no-store' });
    if (res.ok) {
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      try {
        const img = await decodeImageElement(objUrl);
        return { img, cleanup: () => URL.revokeObjectURL(objUrl) };
      } catch {
        URL.revokeObjectURL(objUrl);
      }
    }
  } catch {
    // Fall through
  }

  try {
    const img = await decodeImageElement(appendCacheBustParam(url), 'anonymous');
    return { img };
  } catch {
    try {
      const img = await decodeImageElement(url, 'anonymous');
      return { img };
    } catch {
      return null;
    }
  }
}

// ---------------------------------------------------------------------------
// Text Wrapping, Balanced Headlines & Auto-Shrink Layout Engine
// ---------------------------------------------------------------------------

interface WrappedTextLayout {
  fontSize: number;
  lineHeight: number;
  lines: string[];
  totalHeight: number;
}

function wrapLinesAtFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const clean = (text || '').trim();
  if (!clean) return [];

  const paragraphs = clean.split(/\n+/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;

    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) {
          lines.push(current);
          current = '';
        }
        if (ctx.measureText(word).width <= maxWidth) {
          current = word;
        } else {
          let chunk = '';
          for (const ch of Array.from(word)) {
            if (ctx.measureText(chunk + ch).width <= maxWidth) {
              chunk += ch;
            } else {
              if (chunk) lines.push(chunk);
              chunk = ch;
            }
          }
          current = chunk;
        }
      }
    }
    if (current) lines.push(current);
  }

  return lines;
}

/**
 * Balances line breaks for headlines: last line must have >= 2 words (or >= 35% of maxWidth),
 * never a single short word left alone on the last line.
 */
function wrapBalancedHeadline(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): { lines: string[]; hasOrphan: boolean } {
  const clean = (text || '').trim().replace(/\s+/g, ' ');
  if (!clean) return { lines: [], hasOrphan: false };

  const words = clean.split(' ').filter(Boolean);
  if (words.length <= 1) return { lines: words, hasOrphan: false };

  if (ctx.measureText(clean).width <= maxWidth) {
    return { lines: [clean], hasOrphan: false };
  }

  const greedy = wrapLinesAtFont(ctx, clean, maxWidth);
  if (words.length === 2) {
    const lastW = greedy.length > 1 ? ctx.measureText(greedy[greedy.length - 1]).width : maxWidth;
    return { lines: greedy, hasOrphan: greedy.length > 1 && lastW < maxWidth * 0.35 };
  }

  const n = words.length;
  const lineText = (i: number, j: number) => words.slice(i, j).join(' ');
  const totalWidth = ctx.measureText(clean).width;
  const targetK = Math.max(2, greedy.length);
  const idealWidth = Math.min(maxWidth * 0.92, totalWidth / targetK);

  const solveForLineCount = (
    k: number,
    strictLastLine: boolean
  ): string[] | null => {
    const INF = 1e15;
    const dp: number[][] = Array.from({ length: k + 1 }, () =>
      Array(n + 1).fill(INF)
    );
    const parent: number[][] = Array.from({ length: k + 1 }, () =>
      Array(n + 1).fill(-1)
    );
    dp[0][0] = 0;

    for (let l = 1; l <= k; l++) {
      for (let j = l; j <= n; j++) {
        for (let i = l - 1; i < j; i++) {
          if (dp[l - 1][i] >= INF) continue;
          const wordCount = j - i;
          const segment = lineText(i, j);
          const w = ctx.measureText(segment).width;
          if (w > maxWidth) continue;

          if (strictLastLine && l === k && j === n) {
            if (wordCount < 2 && w < maxWidth * 0.35) continue;
          }

          const diff = w - idealWidth;
          const orphanPenalty = wordCount === 1 ? maxWidth * maxWidth * 0.7 : 0;
          const cost = dp[l - 1][i] + diff * diff + orphanPenalty;
          if (cost < dp[l][j]) {
            dp[l][j] = cost;
            parent[l][j] = i;
          }
        }
      }
    }

    if (dp[k][n] >= INF) return null;

    const result: string[] = [];
    let cur = n;
    for (let l = k; l >= 1; l--) {
      const prev = parent[l][cur];
      if (prev < 0) return null;
      result.unshift(lineText(prev, cur));
      cur = prev;
    }
    return result;
  };

  const balancedNoOrphan = solveForLineCount(targetK, true);
  if (balancedNoOrphan) {
    const lastLine = balancedNoOrphan[balancedNoOrphan.length - 1];
    const lastWords = lastLine.split(/\s+/).length;
    const lastWidth = ctx.measureText(lastLine).width;
    const ok = lastWords >= 2 || lastWidth >= maxWidth * 0.35;
    return { lines: balancedNoOrphan, hasOrphan: !ok };
  }

  const greedyLast = greedy[greedy.length - 1];
  const greedyLastWords = greedyLast.split(/\s+/).length;
  const greedyLastW = ctx.measureText(greedyLast).width;
  if (greedyLastWords >= 2 || greedyLastW >= maxWidth * 0.35) {
    return { lines: greedy, hasOrphan: false };
  }

  const bestBalanced = solveForLineCount(targetK, false);
  return {
    lines: bestBalanced || greedy,
    hasOrphan: true,
  };
}

function fitTextBlock(
  ctx: CanvasRenderingContext2D,
  text: string,
  opts: {
    maxWidth: number;
    maxHeight: number;
    startSize: number;
    minSize: number;
    weight: 500 | 800;
    fontFamily: string;
    lineHeightRatio?: number;
    maxLines?: number;
    balancedHeadline?: boolean;
    neverTruncate?: boolean;
  }
): WrappedTextLayout {
  const ratio = opts.lineHeightRatio ?? 1.24;
  const maxLines = opts.maxLines ?? 12;

  for (let size = opts.startSize; size >= opts.minSize; size -= 2) {
    ctx.font = `${opts.weight} ${size}px ${opts.fontFamily}`;
    let lines: string[];
    let hasOrphan = false;

    if (opts.balancedHeadline) {
      const balanced = wrapBalancedHeadline(ctx, text, opts.maxWidth);
      lines = balanced.lines;
      hasOrphan = balanced.hasOrphan;
    } else {
      lines = wrapLinesAtFont(ctx, text, opts.maxWidth);
    }

    const lineHeight = Math.round(size * ratio);
    const totalHeight = lines.length * lineHeight;
    const widest = lines.reduce(
      (acc, l) => Math.max(acc, ctx.measureText(l).width),
      0
    );

    if (
      !hasOrphan &&
      lines.length <= maxLines &&
      totalHeight <= opts.maxHeight &&
      widest <= opts.maxWidth + 2
    ) {
      return { fontSize: size, lineHeight, lines, totalHeight };
    }
  }

  if (opts.balancedHeadline) {
    for (let size = opts.startSize; size >= opts.minSize; size -= 2) {
      ctx.font = `${opts.weight} ${size}px ${opts.fontFamily}`;
      const balanced = wrapBalancedHeadline(ctx, text, opts.maxWidth);
      const lineHeight = Math.round(size * ratio);
      const totalHeight = balanced.lines.length * lineHeight;
      const widest = balanced.lines.reduce(
        (acc, l) => Math.max(acc, ctx.measureText(l).width),
        0
      );
      if (
        balanced.lines.length <= maxLines &&
        totalHeight <= opts.maxHeight &&
        widest <= opts.maxWidth + 2
      ) {
        return {
          fontSize: size,
          lineHeight,
          lines: balanced.lines,
          totalHeight,
        };
      }
    }
  }

  const finalSize = opts.minSize;
  ctx.font = `${opts.weight} ${finalSize}px ${opts.fontFamily}`;
  const rawLines = opts.balancedHeadline
    ? wrapBalancedHeadline(ctx, text, opts.maxWidth).lines
    : wrapLinesAtFont(ctx, text, opts.maxWidth);
  const lineHeight = Math.round(finalSize * ratio);

  if (opts.neverTruncate) {
    return {
      fontSize: finalSize,
      lineHeight,
      lines: rawLines,
      totalHeight: rawLines.length * lineHeight,
    };
  }

  const maxFitLines = Math.max(
    1,
    Math.min(maxLines, Math.floor(opts.maxHeight / lineHeight))
  );
  const lines = rawLines.slice(0, maxFitLines);
  return {
    fontSize: finalSize,
    lineHeight,
    lines,
    totalHeight: lines.length * lineHeight,
  };
}

function drawTextBlock(
  ctx: CanvasRenderingContext2D,
  layout: WrappedTextLayout,
  opts: {
    x: number;
    y: number;
    color: string;
    weight: 500 | 800;
    fontFamily: string;
    align: CanvasTextAlign;
    dir: 'ltr' | 'rtl';
  }
): void {
  ctx.save();
  ctx.font = `${opts.weight} ${layout.fontSize}px ${opts.fontFamily}`;
  ctx.fillStyle = opts.color;
  ctx.textAlign = opts.align;
  ctx.textBaseline = 'top';
  ctx.direction = opts.dir;

  layout.lines.forEach((line, i) => {
    ctx.fillText(line, opts.x, opts.y + i * layout.lineHeight);
  });
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Visual Primitives & Pure Flat Geometric Vector Motif Library (NO text/numbers)
// ---------------------------------------------------------------------------

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  borderColor?: string,
  borderWidth = 4
): void {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.clip();

  const imgW = img.naturalWidth || img.width || w;
  const imgH = img.naturalHeight || img.height || h;
  const scale = Math.max(w / imgW, h / imgH);
  const drawW = imgW * scale;
  const drawH = imgH * scale;
  const drawX = x + (w - drawW) / 2;
  const drawY = y + (h - drawH) / 2;
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();

  if (borderColor) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.lineWidth = borderWidth;
    ctx.strokeStyle = borderColor;
    ctx.stroke();
    ctx.restore();
  }
}

function drawShopLogoTile(
  ctx: CanvasRenderingContext2D,
  logoImg: HTMLImageElement | null,
  shopName: string,
  x: number,
  y: number,
  size: number,
  bgColor: string,
  fgColor: string,
  borderColor: string,
  fontFamily: string
): void {
  if (logoImg) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(x, y, size, size, Math.round(size * 0.24));
    ctx.fill();
    ctx.restore();
    drawCoverImage(
      ctx,
      logoImg,
      x,
      y,
      size,
      size,
      Math.round(size * 0.24),
      borderColor,
      3
    );
    return;
  }

  ctx.save();
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, Math.round(size * 0.24));
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  const initial = (shopName.trim()[0] || 'P').toUpperCase();
  ctx.fillStyle = fgColor;
  ctx.font = `800 ${Math.round(size * 0.48)}px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(initial, x + size / 2, y + size / 2 + 2);
  ctx.restore();
}

function drawPhoneIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2.2, size * 0.11);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const s = size / 24;
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(22, 16.92);
  ctx.lineTo(22, 19.92);
  ctx.quadraticCurveTo(22, 21.8, 19.8, 21.98);
  ctx.quadraticCurveTo(10, 21.1, 2.9, 14);
  ctx.quadraticCurveTo(1.9, 6.2, 2.02, 4.18);
  ctx.quadraticCurveTo(2.15, 2, 4.08, 2);
  ctx.lineTo(7.08, 2);
  ctx.lineTo(8.5, 6.2);
  ctx.lineTo(6.4, 8.2);
  ctx.quadraticCurveTo(9, 13, 15.8, 15.6);
  ctx.lineTo(17.8, 13.5);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a pure flat geometric vector motif (NO text, NO numbers, NO claims).
 * Supports every DesignMotif in designRules.ts.
 */
function drawFlatVectorMotif(
  ctx: CanvasRenderingContext2D,
  motif: DesignMotif,
  cx: number,
  cy: number,
  size: number,
  primaryColor: string,
  secondaryColor: string,
  alpha = 1
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  const r = size / 2;
  ctx.fillStyle = primaryColor;
  ctx.strokeStyle = primaryColor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (motif) {
    case 'diya': {
      // Crisp solid teardrop outer flame + inner flame
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.88);
      ctx.quadraticCurveTo(r * 0.32, -r * 0.34, r * 0.18, -r * 0.06);
      ctx.lineTo(-r * 0.18, -r * 0.06);
      ctx.quadraticCurveTo(-r * 0.32, -r * 0.34, 0, -r * 0.88);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.54);
      ctx.quadraticCurveTo(r * 0.14, -r * 0.24, 0, -r * 0.1);
      ctx.quadraticCurveTo(-r * 0.14, -r * 0.24, 0, -r * 0.54);
      ctx.closePath();
      ctx.fill();
      // Solid earthen bowl
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.moveTo(-r * 0.84, r * 0.02);
      ctx.lineTo(r * 0.84, r * 0.02);
      ctx.quadraticCurveTo(r * 0.68, r * 0.62, 0, r * 0.62);
      ctx.quadraticCurveTo(-r * 0.68, r * 0.62, -r * 0.84, r * 0.02);
      ctx.closePath();
      ctx.fill();
      // Solid pedestal base
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.roundRect(-r * 0.38, r * 0.68, r * 0.76, r * 0.16, r * 0.06);
      ctx.fill();
      break;
    }
    case 'rangoli':
    case 'flower': {
      const petals = 8;
      for (let i = 0; i < petals; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / petals);
        ctx.fillStyle = i % 2 === 0 ? primaryColor : secondaryColor;
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.48, r * 0.2, r * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'cake': {
      // Candle & solid teardrop flame
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.roundRect(-r * 0.07, -r * 0.66, r * 0.14, r * 0.28, r * 0.04);
      ctx.fill();
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.92);
      ctx.quadraticCurveTo(r * 0.14, -r * 0.76, 0, -r * 0.68);
      ctx.quadraticCurveTo(-r * 0.14, -r * 0.76, 0, -r * 0.92);
      ctx.fill();
      // Top tier (non-overlapping above bottom tier)
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.roundRect(-r * 0.48, -r * 0.36, r * 0.96, r * 0.38, [r * 0.1, r * 0.1, 0, 0]);
      ctx.fill();
      // Bottom tier
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.roundRect(-r * 0.74, r * 0.04, r * 1.48, r * 0.54, [r * 0.1, r * 0.1, r * 0.06, r * 0.06]);
      ctx.fill();
      // Solid platter
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.roundRect(-r * 0.88, r * 0.62, r * 1.76, r * 0.14, r * 0.06);
      ctx.fill();
      break;
    }
    case 'balloon': {
      // Strings first so knots sit cleanly on top
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = Math.max(3.5, r * 0.065);
      ctx.beginPath();
      ctx.moveTo(-r * 0.26, r * 0.26);
      ctx.quadraticCurveTo(-r * 0.38, r * 0.56, -r * 0.14, r * 0.86);
      ctx.moveTo(r * 0.32, r * 0.36);
      ctx.quadraticCurveTo(r * 0.42, r * 0.64, r * 0.2, r * 0.88);
      ctx.stroke();
      // Left balloon + knot
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.ellipse(-r * 0.28, -r * 0.24, r * 0.34, r * 0.44, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-r * 0.34, r * 0.26);
      ctx.lineTo(-r * 0.18, r * 0.26);
      ctx.lineTo(-r * 0.26, r * 0.16);
      ctx.closePath();
      ctx.fill();
      // Right balloon + knot (spaced cleanly without overlap seam)
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.ellipse(r * 0.32, -r * 0.06, r * 0.3, r * 0.39, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(r * 0.24, r * 0.38);
      ctx.lineTo(r * 0.39, r * 0.38);
      ctx.lineTo(r * 0.32, r * 0.29);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'gift': {
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.roundRect(-r * 0.66, -r * 0.08, r * 1.32, r * 0.78, r * 0.12);
      ctx.fill();
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.roundRect(-r * 0.76, -r * 0.38, r * 1.52, r * 0.26, r * 0.08);
      ctx.fill();
      ctx.fillRect(-r * 0.12, -r * 0.38, r * 0.24, r * 1.08);
      ctx.lineWidth = Math.max(4.5, r * 0.12);
      ctx.strokeStyle = primaryColor;
      ctx.beginPath();
      ctx.ellipse(-r * 0.25, -r * 0.56, r * 0.23, r * 0.13, -0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(r * 0.25, -r * 0.56, r * 0.23, r * 0.13, 0.3, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'ring': {
      ctx.lineWidth = Math.max(6, r * 0.16);
      ctx.strokeStyle = primaryColor;
      ctx.beginPath();
      ctx.arc(0, r * 0.12, r * 0.56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.84);
      ctx.lineTo(r * 0.32, -r * 0.5);
      ctx.lineTo(0, -r * 0.32);
      ctx.lineTo(-r * 0.32, -r * 0.5);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'color_splash': {
      const blobs = [
        { x: 0, y: 0, rad: r * 0.44, c: primaryColor },
        { x: -r * 0.5, y: -r * 0.38, rad: r * 0.2, c: secondaryColor },
        { x: r * 0.54, y: -r * 0.26, rad: r * 0.18, c: primaryColor },
        { x: -r * 0.42, y: r * 0.5, rad: r * 0.2, c: primaryColor },
        { x: r * 0.46, y: r * 0.48, rad: r * 0.22, c: secondaryColor },
      ];
      for (const b of blobs) {
        ctx.fillStyle = b.c;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.rad, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'crescent': {
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0.45 * Math.PI, 1.55 * Math.PI, false);
      ctx.bezierCurveTo(
        -r * 0.1,
        -r * 0.42,
        -r * 0.1,
        r * 0.42,
        Math.cos(0.45 * Math.PI) * r * 0.68,
        Math.sin(0.45 * Math.PI) * r * 0.68
      );
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const sr = i % 2 === 0 ? r * 0.22 : r * 0.09;
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        const px = r * 0.36 + Math.cos(ang) * sr;
        const py = -r * 0.16 + Math.sin(ang) * sr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'lantern': {
      ctx.lineWidth = Math.max(4, r * 0.08);
      ctx.strokeStyle = primaryColor;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.88);
      ctx.lineTo(0, -r * 0.6);
      ctx.stroke();
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.moveTo(-r * 0.3, -r * 0.6);
      ctx.lineTo(r * 0.3, -r * 0.6);
      ctx.lineTo(r * 0.46, -r * 0.15);
      ctx.lineTo(r * 0.34, r * 0.56);
      ctx.lineTo(-r * 0.34, r * 0.56);
      ctx.lineTo(-r * 0.46, -r * 0.15);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.roundRect(-r * 0.18, -r * 0.28, r * 0.36, r * 0.54, r * 0.1);
      ctx.fill();
      break;
    }
    case 'tree': {
      // Star on top
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const sr = i % 2 === 0 ? r * 0.18 : r * 0.075;
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        const px = Math.cos(ang) * sr;
        const py = -r * 0.76 + Math.sin(ang) * sr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      // 3 solid stacked triangles traced as ONE unified silhouette (ZERO overlap!)
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.56);
      ctx.lineTo(r * 0.36, -r * 0.18);
      ctx.lineTo(r * 0.16, -r * 0.18);
      ctx.lineTo(r * 0.58, r * 0.2);
      ctx.lineTo(r * 0.26, r * 0.2);
      ctx.lineTo(r * 0.82, r * 0.58);
      ctx.lineTo(-r * 0.82, r * 0.58);
      ctx.lineTo(-r * 0.26, r * 0.2);
      ctx.lineTo(-r * 0.58, r * 0.2);
      ctx.lineTo(-r * 0.16, -r * 0.18);
      ctx.lineTo(-r * 0.36, -r * 0.18);
      ctx.closePath();
      ctx.fill();
      // Small solid trunk cleanly below bottom tier
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.roundRect(-r * 0.15, r * 0.6, r * 0.3, r * 0.28, r * 0.04);
      ctx.fill();
      break;
    }
    case 'snowflake': {
      // 6 thin arms with crisp V-shaped side branches (not an asterisk)
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = Math.max(3.5, r * 0.075);
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        // Main thin arm
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r * 0.86);
        ctx.stroke();
        // Inner pair of branches
        ctx.beginPath();
        ctx.moveTo(-r * 0.19, -r * 0.52);
        ctx.lineTo(0, -r * 0.36);
        ctx.lineTo(r * 0.19, -r * 0.52);
        ctx.stroke();
        // Outer pair of branches
        ctx.beginPath();
        ctx.moveTo(-r * 0.14, -r * 0.74);
        ctx.lineTo(0, -r * 0.6);
        ctx.lineTo(r * 0.14, -r * 0.74);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.11, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'star':
    case 'sparkle': {
      const spikes = motif === 'star' ? 5 : 4;
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const sr = i % 2 === 0 ? r * 0.86 : r * 0.34;
        const ang = (i * Math.PI) / spikes - Math.PI / 2;
        const px = Math.cos(ang) * sr;
        const py = Math.sin(ang) * sr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'ribbon': {
      // Tails drawn cleanly below circle so zero overlap seam
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.moveTo(-r * 0.34, r * 0.12);
      ctx.lineTo(-r * 0.48, r * 0.88);
      ctx.lineTo(-r * 0.24, r * 0.7);
      ctx.lineTo(-r * 0.04, r * 0.88);
      ctx.lineTo(-r * 0.04, r * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(r * 0.04, r * 0.12);
      ctx.lineTo(r * 0.04, r * 0.88);
      ctx.lineTo(r * 0.24, r * 0.7);
      ctx.lineTo(r * 0.48, r * 0.88);
      ctx.lineTo(r * 0.34, r * 0.12);
      ctx.closePath();
      ctx.fill();
      // Rosette badge on top (opaque)
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.arc(0, -r * 0.22, r * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.arc(0, -r * 0.22, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'price_tag': {
      ctx.save();
      ctx.rotate(-0.35);
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, -r * 0.42);
      ctx.lineTo(r * 0.25, -r * 0.42);
      ctx.lineTo(r * 0.76, 0);
      ctx.lineTo(r * 0.25, r * 0.42);
      ctx.lineTo(-r * 0.72, r * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.arc(r * 0.36, 0, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }
    case 'dumbbell': {
      ctx.fillStyle = primaryColor;
      ctx.fillRect(-r * 0.46, -r * 0.1, r * 0.92, r * 0.2);
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.roundRect(-r * 0.82, -r * 0.44, r * 0.26, r * 0.88, r * 0.08);
      ctx.roundRect(r * 0.56, -r * 0.44, r * 0.26, r * 0.88, r * 0.08);
      ctx.fill();
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.roundRect(-r * 0.54, -r * 0.3, r * 0.18, r * 0.6, r * 0.06);
      ctx.roundRect(r * 0.36, -r * 0.3, r * 0.18, r * 0.6, r * 0.06);
      ctx.fill();
      break;
    }
    case 'smartphone': {
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.roundRect(-r * 0.48, -r * 0.84, r * 0.96, r * 1.68, r * 0.16);
      ctx.fill();
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.roundRect(-r * 0.36, -r * 0.62, r * 0.72, r * 1.18, r * 0.08);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, r * 0.68, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'scissors': {
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = Math.max(5, r * 0.13);
      ctx.beginPath();
      ctx.arc(-r * 0.42, r * 0.44, r * 0.24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.42, r * 0.44, r * 0.24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.3, r * 0.24);
      ctx.lineTo(r * 0.44, -r * 0.76);
      ctx.moveTo(r * 0.3, r * 0.24);
      ctx.lineTo(-r * 0.44, -r * 0.76);
      ctx.stroke();
      break;
    }
    case 'plate': {
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = Math.max(4, r * 0.1);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'hanger': {
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = Math.max(5, r * 0.12);
      ctx.beginPath();
      ctx.arc(0, -r * 0.48, r * 0.2, Math.PI, 0);
      ctx.lineTo(0, -r * 0.24);
      ctx.lineTo(r * 0.82, r * 0.36);
      ctx.lineTo(-r * 0.82, r * 0.36);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'rakhi': {
      ctx.fillStyle = secondaryColor;
      ctx.fillRect(-r * 0.9, -r * 0.09, r * 1.8, r * 0.18);
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'tricolour': {
      const bandW = r * 1.48;
      const bandH = r * 0.36;
      ctx.fillStyle = '#FF7A00';
      ctx.beginPath();
      ctx.roundRect(-bandW / 2, -bandH * 1.5, bandW, bandH, r * 0.08);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-bandW / 2, -bandH * 0.5, bandW, bandH);
      ctx.fillStyle = '#138808';
      ctx.beginPath();
      ctx.roundRect(-bandW / 2, bandH * 0.5, bandW, bandH, r * 0.08);
      ctx.fill();
      ctx.strokeStyle = '#0B2E8A';
      ctx.lineWidth = Math.max(3, r * 0.07);
      ctx.beginPath();
      ctx.arc(0, 0, bandH * 0.38, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

function drawRightZoneMotifs(
  ctx: CanvasRenderingContext2D,
  motifs: DesignMotif[],
  width: number,
  topY: number,
  bottomY: number,
  isRtl: boolean,
  primaryColor: string,
  secondaryColor: string
): void {
  if (motifs.length === 0) return;
  const zoneH = Math.max(120, bottomY - topY);
  const centerY = topY + zoneH / 2;

  // Enforce motif X strictly in 70%-94% of canvas width (mirrored to 6%-30% for Urdu RTL)
  // Draw opaque solid vectors (alpha = 1) to prevent any transparency overlap seams
  const primaryX = isRtl ? width * 0.17 : width * 0.83;
  const primarySize = Math.min(230, Math.round(width * 0.21));

  drawFlatVectorMotif(
    ctx,
    motifs[0],
    primaryX,
    motifs.length > 1 ? centerY - primarySize * 0.35 : centerY,
    primarySize,
    primaryColor,
    secondaryColor,
    1
  );

  if (motifs[1]) {
    const secondaryX = isRtl ? width * 0.23 : width * 0.77;
    const secondarySize = Math.round(primarySize * 0.6);
    drawFlatVectorMotif(
      ctx,
      motifs[1],
      secondaryX,
      centerY + primarySize * 0.48,
      secondarySize,
      secondaryColor,
      primaryColor,
      1
    );
  }
}

// ---------------------------------------------------------------------------
// Offer Block (Variant A Split) & Big Circular Offer Badge (Variant B Centered)
// ---------------------------------------------------------------------------

function drawSplitOfferBlock(
  ctx: CanvasRenderingContext2D,
  hook: MainHookInfo,
  opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    bgColor: string;
    textColor: string;
    subTextColor: string;
    fontFamily: string;
    dir: 'ltr' | 'rtl';
  }
): string[] {
  const { x, y, w, h, bgColor, textColor, subTextColor, fontFamily, dir } = opts;
  ctx.save();
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 28);
  ctx.fill();

  const padX = Math.min(40, Math.round(w * 0.08));
  const availW = w - padX * 2;
  let bigSize = Math.min(180, Math.round(h * 0.52));
  const minBig = 48;

  ctx.direction = 'ltr';
  while (bigSize > minBig) {
    ctx.font = `800 ${bigSize}px ${fontFamily}`;
    if (ctx.measureText(hook.bigValue).width <= availW) break;
    bigSize -= 4;
  }

  const labelLayout = hook.label
    ? fitTextBlock(ctx, hook.label, {
        maxWidth: availW,
        maxHeight: Math.round(h * 0.36),
        startSize: Math.max(22, Math.min(38, Math.round(h * 0.13))),
        minSize: 15,
        weight: 800,
        fontFamily,
        lineHeightRatio: dir === 'rtl' ? 1.45 : 1.15,
        maxLines: 3,
        neverTruncate: true,
      })
    : null;

  const gap = labelLayout ? Math.round(h * 0.04) : 0;
  const totalH = bigSize + (labelLayout ? gap + labelLayout.totalHeight : 0);
  const startY = y + Math.max(14, Math.round((h - totalH) / 2));

  ctx.font = `800 ${bigSize}px ${fontFamily}`;
  ctx.fillStyle = textColor;
  ctx.textBaseline = 'top';
  ctx.direction = 'ltr';
  ctx.textAlign = dir === 'rtl' ? 'right' : 'left';
  ctx.fillText(hook.bigValue, dir === 'rtl' ? x + w - padX : x + padX, startY, availW);

  if (labelLayout) {
    drawTextBlock(ctx, labelLayout, {
      x: dir === 'rtl' ? x + w - padX : x + padX,
      y: startY + bigSize + gap,
      color: subTextColor,
      weight: 800,
      fontFamily,
      align: dir === 'rtl' ? 'right' : 'left',
      dir,
    });
  }
  ctx.restore();
  return labelLayout ? labelLayout.lines : [];
}

function drawCircularOfferBadge(
  ctx: CanvasRenderingContext2D,
  hook: MainHookInfo,
  opts: {
    cx: number;
    cy: number;
    diameter: number;
    bgColor: string;
    ringColor: string;
    textColor: string;
    subTextColor: string;
    fontFamily: string;
    dir: 'ltr' | 'rtl';
  }
): string[] {
  const { cx, cy, diameter, bgColor, ringColor, textColor, subTextColor, fontFamily, dir } =
    opts;
  const radius = diameter / 2;

  ctx.save();
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 10, 0, Math.PI * 2);
  ctx.stroke();

  const innerW = diameter * 0.78;
  let bigSize = Math.min(148, Math.round(diameter * 0.35));
  const minBig = 36;

  ctx.direction = 'ltr';
  while (bigSize > minBig) {
    ctx.font = `800 ${bigSize}px ${fontFamily}`;
    if (ctx.measureText(hook.bigValue).width <= innerW) break;
    bigSize -= 4;
  }

  const labelLayout = hook.label
    ? fitTextBlock(ctx, hook.label, {
        maxWidth: innerW * 0.92,
        maxHeight: Math.round(diameter * 0.32),
        startSize: Math.max(20, Math.round(diameter * 0.105)),
        minSize: 15,
        weight: 800,
        fontFamily,
        lineHeightRatio: dir === 'rtl' ? 1.4 : 1.15,
        maxLines: 3,
        neverTruncate: true,
      })
    : null;

  const gap = labelLayout ? Math.round(diameter * 0.035) : 0;
  const totalH = bigSize + (labelLayout ? gap + labelLayout.totalHeight : 0);
  const startY = cy - totalH / 2;

  ctx.font = `800 ${bigSize}px ${fontFamily}`;
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.direction = 'ltr';
  ctx.fillText(hook.bigValue, cx, startY, innerW);

  if (labelLayout) {
    drawTextBlock(ctx, labelLayout, {
      x: cx,
      y: startY + bigSize + gap,
      color: subTextColor,
      weight: 800,
      fontFamily,
      align: 'center',
      dir,
    });
  }
  ctx.restore();
  return labelLayout ? labelLayout.lines : [];
}

// ---------------------------------------------------------------------------
// Subline Deduplication & Unsupported-Claim Guard
// ---------------------------------------------------------------------------

function getCleanSublineForBanner(
  rawSub: string,
  headline: string,
  hook: MainHookInfo | null,
  offerBadge: string,
  occasion: BannerDesign['occasion'],
  lang: AppLanguage,
  userRequirement: string
): string {
  const cleaned = (rawSub || '').trim();
  const norm = (s: string) =>
    (s || '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}%₹]+/gu, ' ')
      .trim();
  const headNorm = norm(headline);

  const pickGreetingOrHide = () => {
    const candidate = getOccasionGreetingLine(occasion, lang);
    if (candidate && !headNorm.includes(norm(candidate))) {
      return candidate;
    }
    return '';
  };

  if (!cleaned) {
    return pickGreetingOrHide();
  }

  if (containsUnsupportedClaim(cleaned, userRequirement)) {
    return pickGreetingOrHide();
  }

  const subNorm = norm(cleaned);
  const offerNorm = norm([hook?.bigValue, hook?.label, offerBadge].filter(Boolean).join(' '));

  let duplicates = false;
  if (headNorm && (subNorm === headNorm || headNorm.includes(subNorm) || subNorm.includes(headNorm))) {
    duplicates = true;
  }
  if (!duplicates && offerNorm) {
    const pctMatch = hook?.bigValue.match(/\d+\s*%/);
    const priceMatch = hook?.bigValue.match(/₹\s*\d[\d,]*/);
    if (pctMatch && subNorm.includes(pctMatch[0].replace(/\s+/g, ''))) duplicates = true;
    if (priceMatch && subNorm.includes(priceMatch[0].replace(/\s+/g, ''))) duplicates = true;
    const normBadge = norm(offerBadge);
    if (normBadge && subNorm.includes(normBadge)) duplicates = true;
  }
  if (!duplicates && headNorm) {
    const subWords = new Set(subNorm.split(/\s+/).filter((w) => w.length >= 3));
    const headWords = new Set(headNorm.split(/\s+/).filter((w) => w.length >= 3));
    if (subWords.size >= 2 && headWords.size >= 2) {
      let overlap = 0;
      for (const w of subWords) {
        if (headWords.has(w)) overlap += 1;
      }
      if (overlap / subWords.size >= 0.75) duplicates = true;
    }
  }

  if (!duplicates) return cleaned;

  return pickGreetingOrHide();
}

// ---------------------------------------------------------------------------
// Variant A: Split Layout (Left-aligned text, motif on right 70-94%, large offer, dark/accent bg)
// ---------------------------------------------------------------------------

function renderSplitVariantTemplate(
  ctx: CanvasRenderingContext2D,
  banner: BannerDesign,
  dims: { width: number; height: number },
  fontFamily: string,
  lang: AppLanguage,
  isRtl: boolean,
  logoImg: HTMLImageElement | null,
  productImg: HTMLImageElement | null,
  hook: MainHookInfo | null,
  deadlineLine: string | null,
  motifs: DesignMotif[],
  palette: { bg: string; accent: string; text: string },
  subheadlineOverride?: string
): string[] {
  const { width, height } = dims;
  const isStory = banner.size === 'story';
  const safeX = Math.ceil(width * 0.08);
  const safeY = Math.ceil(height * 0.08);
  const contentW = width - safeX * 2;
  const dir: 'ltr' | 'rtl' = isRtl ? 'rtl' : 'ltr';
  const lineRatio = isRtl ? 1.52 : 1.16;
  const drawnTexts: string[] = [];

  // Enforce 3-color dark or strong accent background for Variant A
  const bgLum = getRelativeLuminance(palette.bg);
  const bgColor =
    bgLum <= 0.25
      ? palette.bg
      : getRelativeLuminance(palette.accent) <= 0.35
      ? palette.accent
      : mixHex(palette.accent, '#0F172A', 0.45);
  const bgContrast = pickReadableText(bgColor);

  let accentColor = palette.accent;
  if (getContrastRatio(accentColor, bgColor) < 2.4) {
    accentColor = bgContrast.isDarkBg ? '#F8FAFC' : '#111827';
  }
  const accentContrast = pickReadableText(accentColor);

  // Max 2-stop subtle gradient background + at most 1 subtle hairline frame (no meaningless circle)
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, bgColor);
  bgGrad.addColorStop(1, mixHex(bgColor, '#090D16', 0.28));
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Single subtle border accent frame inside margin
  ctx.save();
  ctx.strokeStyle = hexToRgba(accentColor, 0.22);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(Math.round(safeX * 0.5), Math.round(safeY * 0.5), width - safeX, height - safeY, 24);
  ctx.stroke();
  ctx.restore();

  // Top Header (inside 8% safe margin)
  const logoSize = Math.round(height * 0.064);
  const headerY = safeY;
  const logoX = isRtl ? width - safeX - logoSize : safeX;
  drawShopLogoTile(
    ctx,
    logoImg,
    banner.shopName,
    logoX,
    headerY,
    logoSize,
    accentColor,
    accentContrast.primary,
    hexToRgba(bgContrast.primary, 0.4),
    fontFamily
  );

  const shopTextX = isRtl ? logoX - 20 : logoX + logoSize + 20;
  const shopTextMaxW = contentW - logoSize - 24;
  const shopNameLayout = fitTextBlock(ctx, banner.shopName || 'Phalak', {
    maxWidth: shopTextMaxW,
    maxHeight: Math.round(logoSize * 0.62),
    startSize: Math.round(height * 0.032),
    minSize: 22,
    weight: 800,
    fontFamily,
    lineHeightRatio: isRtl ? 1.4 : 1.15,
    maxLines: 1,
  });
  drawTextBlock(ctx, shopNameLayout, {
    x: shopTextX,
    y: headerY + (banner.tagline?.trim() ? 2 : Math.round((logoSize - shopNameLayout.totalHeight) / 2)),
    color: bgContrast.primary,
    weight: 800,
    fontFamily,
    align: isRtl ? 'right' : 'left',
    dir,
  });
  drawnTexts.push(...shopNameLayout.lines);

  if (banner.tagline?.trim()) {
    const tagLayout = fitTextBlock(ctx, banner.tagline.trim(), {
      maxWidth: shopTextMaxW,
      maxHeight: Math.round(logoSize * 0.42),
      startSize: Math.max(18, Math.round(height * 0.02)),
      minSize: 16,
      weight: 500,
      fontFamily,
      lineHeightRatio: isRtl ? 1.38 : 1.15,
      maxLines: 1,
    });
    drawTextBlock(ctx, tagLayout, {
      x: shopTextX,
      y: headerY + shopNameLayout.totalHeight + 4,
      color: bgContrast.secondary,
      weight: 500,
      fontFamily,
      align: isRtl ? 'right' : 'left',
      dir,
    });
    drawnTexts.push(...tagLayout.lines);
  }

  // Footer & CTA reservations (inside 8% safe margin)
  const footerH = Math.round(height * 0.088);
  const footerY = height - safeY - footerH;
  const ctaH = Math.max(66, Math.ceil(height * 0.062));
  const ctaY = footerY - ctaH - Math.round(height * 0.022);

  const heroTop = headerY + logoSize + Math.round(height * 0.026);
  const heroBottom = ctaY - Math.round(height * 0.024);
  const heroH = Math.max(240, heroBottom - heroTop);

  // Split columns: Left text column [safeX .. 66%], Right visual/motif column [70% .. 94%]
  const leftColW = Math.round(width * 0.58);
  const leftColX = isRtl ? width - safeX - leftColW : safeX;

  // Draw right-side visual focus (Product photo if provided + 1..2 allowed motifs in 70%-94%)
  if (productImg) {
    const photoW = Math.round(width * 0.25);
    const photoX = isRtl ? width * 0.07 : width * 0.67;
    const photoH = Math.min(Math.round(heroH * 0.56), Math.round(photoW * 1.15));
    const photoY = heroTop + Math.round((heroH - photoH) / 2);
    drawCoverImage(
      ctx,
      productImg,
      photoX,
      photoY,
      photoW,
      photoH,
      26,
      hexToRgba(bgContrast.primary, 0.45),
      4
    );
    if (motifs[0]) {
      const mX = isRtl ? width * 0.17 : width * 0.84;
      const mSize = Math.round(width * 0.13);
      drawFlatVectorMotif(
        ctx,
        motifs[0],
        mX,
        Math.max(heroTop + mSize * 0.5, photoY - mSize * 0.65),
        mSize,
        accentColor,
        bgContrast.primary,
        1
      );
    }
  } else {
    drawRightZoneMotifs(
      ctx,
      motifs,
      width,
      heroTop,
      heroBottom,
      isRtl,
      accentColor,
      bgContrast.primary
    );
  }

  // Left-aligned hero stack: Offer (>= 25% height if exists) + Headline (>= 6% height) + Subline (~3.2% height) + Deadline
  const hookH = hook ? Math.ceil(height * 0.255) : 0;
  const hookGap = hook ? Math.round(height * 0.024) : 0;
  const subText =
    subheadlineOverride !== undefined
      ? subheadlineOverride.trim()
      : getCleanSublineForBanner(
          banner.subheadline,
          banner.headline,
          hook,
          banner.offerBadge,
          banner.occasion,
          lang,
          banner.requirement
        );
  const hasFactsPatch = Boolean(subheadlineOverride);
  const deadlineSpace = deadlineLine ? Math.round(height * 0.055) : 0;

  const remainingTextBudget = Math.max(
    140,
    heroH - hookH - hookGap - deadlineSpace
  );
  const headBudget = subText
    ? Math.round(remainingTextBudget * 0.58)
    : remainingTextBudget;

  const headLayout = fitTextBlock(ctx, banner.headline, {
    maxWidth: leftColW,
    maxHeight: headBudget,
    startSize: Math.max(Math.ceil(height * 0.062), isStory ? 118 : 68),
    minSize: 32,
    weight: 800,
    fontFamily,
    lineHeightRatio: lineRatio,
    maxLines: 4,
    balancedHeadline: true,
  });

  const subBudget = Math.max(54, remainingTextBudget - headLayout.totalHeight - 16);
  const subLayout = subText
    ? fitTextBlock(ctx, subText, {
        maxWidth: leftColW,
        maxHeight: subBudget,
        startSize: Math.round(height * 0.032),
        minSize: 18,
        weight: 500,
        fontFamily,
        lineHeightRatio: isRtl ? 1.5 : 1.26,
        maxLines: hasFactsPatch ? 6 : 4,
        neverTruncate: hasFactsPatch,
      })
    : null;

  const deadlineLayout = deadlineLine
    ? fitTextBlock(ctx, deadlineLine, {
        maxWidth: leftColW - 24,
        maxHeight: 50,
        startSize: Math.max(22, Math.round(height * 0.026)),
        minSize: 18,
        weight: 800,
        fontFamily,
        lineHeightRatio: isRtl ? 1.38 : 1.15,
        maxLines: 1,
      })
    : null;

  const stackH =
    hookH +
    hookGap +
    headLayout.totalHeight +
    (subLayout ? 18 + subLayout.totalHeight : 0) +
    (deadlineLayout ? 18 + deadlineLayout.lineHeight + 18 : 0);

  let drawY = heroTop + Math.max(0, Math.round((heroH - stackH) / 2));

  if (hook) {
    drawnTexts.push(hook.bigValue);
    const labelLines = drawSplitOfferBlock(ctx, hook, {
      x: leftColX,
      y: drawY,
      w: leftColW,
      h: hookH,
      bgColor: accentColor,
      textColor: accentContrast.primary,
      subTextColor: accentContrast.secondary,
      fontFamily,
      dir,
    });
    drawnTexts.push(...labelLines);
    drawY += hookH + hookGap;
  }

  drawTextBlock(ctx, headLayout, {
    x: isRtl ? leftColX + leftColW : leftColX,
    y: drawY,
    color: bgContrast.primary,
    weight: 800,
    fontFamily,
    align: isRtl ? 'right' : 'left',
    dir,
  });
  drawnTexts.push(...headLayout.lines);
  drawY += headLayout.totalHeight + 18;

  if (subLayout) {
    drawTextBlock(ctx, subLayout, {
      x: isRtl ? leftColX + leftColW : leftColX,
      y: drawY,
      color: bgContrast.secondary,
      weight: 500,
      fontFamily,
      align: isRtl ? 'right' : 'left',
      dir,
    });
    drawnTexts.push(...subLayout.lines);
    drawY += subLayout.totalHeight + 18;
  }

  if (deadlineLayout && deadlineLine) {
    const dlText = deadlineLayout.lines.join(' ');
    ctx.save();
    ctx.font = `800 ${deadlineLayout.fontSize}px ${fontFamily}`;
    ctx.direction = dir;
    const pillW = Math.min(leftColW, ctx.measureText(dlText).width + 40);
    const pillH = deadlineLayout.lineHeight + 18;
    const pillX = isRtl ? leftColX + leftColW - pillW : leftColX;
    ctx.fillStyle = hexToRgba(accentColor, 0.22);
    ctx.beginPath();
    ctx.roundRect(pillX, drawY, pillW, pillH, 14);
    ctx.fill();
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = bgContrast.primary;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(dlText, pillX + pillW / 2, drawY + pillH / 2 + 1, pillW - 20);
    ctx.restore();
    drawnTexts.push(dlText);
  }

  // Left-aligned CTA Button (min 6% canvas height)
  const ctaText = (banner.ctaText || 'Visit us').trim();
  drawnTexts.push(ctaText);
  const ctaTextSize = Math.max(24, Math.round(height * 0.028));
  ctx.save();
  ctx.font = `800 ${ctaTextSize}px ${fontFamily}`;
  ctx.direction = dir;
  const ctaMeasured = ctx.measureText(ctaText).width;
  const ctaW = Math.min(leftColW, Math.max(300, ctaMeasured + 80));
  const ctaX = isRtl ? width - safeX - ctaW : safeX;
  ctx.fillStyle = bgContrast.primary;
  ctx.beginPath();
  ctx.roundRect(ctaX, ctaY, ctaW, ctaH, 18);
  ctx.fill();
  ctx.fillStyle = ensureAccessibleOnBg(bgColor, bgContrast.primary);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ctaText, ctaX + ctaW / 2, ctaY + ctaH / 2 + 1, ctaW - 28);
  ctx.restore();

  // Footer: Phone + 2-line Normalized Address (no "...")
  drawBannerFooter(ctx, banner, {
    safeX,
    footerY,
    footerH,
    width,
    fontFamily,
    dir,
    textColor: bgContrast.primary,
    subTextColor: bgContrast.secondary,
    dividerColor: hexToRgba(bgContrast.primary, 0.22),
    baseFontSize: Math.max(20, Math.round(height * 0.021)),
  });

  return drawnTexts;
}

// ---------------------------------------------------------------------------
// Variant B: Centered Stack (Light bg + brand band, top-corner motifs, big circular offer badge, CTA bottom center)
// ---------------------------------------------------------------------------

function renderCenteredStackTemplate(
  ctx: CanvasRenderingContext2D,
  banner: BannerDesign,
  dims: { width: number; height: number },
  fontFamily: string,
  lang: AppLanguage,
  isRtl: boolean,
  logoImg: HTMLImageElement | null,
  productImg: HTMLImageElement | null,
  hook: MainHookInfo | null,
  deadlineLine: string | null,
  motifs: DesignMotif[],
  subheadlineOverride?: string
): string[] {
  const { width, height } = dims;
  const isStory = banner.size === 'story';
  const safeX = Math.ceil(width * 0.08);
  const safeY = Math.ceil(height * 0.08);
  const contentW = width - safeX * 2;
  const dir: 'ltr' | 'rtl' = isRtl ? 'rtl' : 'ltr';
  const lineRatio = isRtl ? 1.52 : 1.16;
  const drawnTexts: string[] = [];

  // 3-color palette: light neutral canvas + brand band + accessible dark ink
  const lightBg = '#FAF9F6';
  const brand = banner.primaryColor || '#1E4FD8';
  const brandAccessible = ensureAccessibleOnBg(brand, lightBg);
  const brandContrast = pickReadableText(brand);
  const inkPrimary = '#111827';
  const inkSecondary = '#374151';

  ctx.fillStyle = lightBg;
  ctx.fillRect(0, 0, width, height);

  // Single background shape: solid brand-color top band
  const logoSize = Math.round(height * 0.06);
  const topBandH = safeY + logoSize + Math.round(height * 0.022);
  ctx.fillStyle = brand;
  ctx.fillRect(0, 0, width, topBandH);

  // Brand header inside 8% safe horizontal margin
  const headerY = safeY;
  const logoX = isRtl ? width - safeX - logoSize : safeX;
  drawShopLogoTile(
    ctx,
    logoImg,
    banner.shopName,
    logoX,
    headerY,
    logoSize,
    brandContrast.isDarkBg ? 'rgba(255,255,255,0.2)' : 'rgba(17,24,39,0.12)',
    brandContrast.primary,
    brandContrast.isDarkBg ? 'rgba(255,255,255,0.5)' : 'rgba(17,24,39,0.28)',
    fontFamily
  );

  const shopTextX = isRtl ? logoX - 20 : logoX + logoSize + 20;
  const shopTextMaxW = contentW - logoSize - 24;
  const shopNameLayout = fitTextBlock(ctx, banner.shopName || 'Phalak', {
    maxWidth: shopTextMaxW,
    maxHeight: Math.round(logoSize * 0.62),
    startSize: Math.round(height * 0.032),
    minSize: 22,
    weight: 800,
    fontFamily,
    lineHeightRatio: isRtl ? 1.4 : 1.15,
    maxLines: 1,
  });
  drawTextBlock(ctx, shopNameLayout, {
    x: shopTextX,
    y: headerY + (banner.tagline?.trim() ? 2 : Math.round((logoSize - shopNameLayout.totalHeight) / 2)),
    color: brandContrast.primary,
    weight: 800,
    fontFamily,
    align: isRtl ? 'right' : 'left',
    dir,
  });
  drawnTexts.push(...shopNameLayout.lines);

  if (banner.tagline?.trim()) {
    const tagLayout = fitTextBlock(ctx, banner.tagline.trim(), {
      maxWidth: shopTextMaxW,
      maxHeight: Math.round(logoSize * 0.42),
      startSize: Math.max(18, Math.round(height * 0.02)),
      minSize: 16,
      weight: 500,
      fontFamily,
      lineHeightRatio: isRtl ? 1.38 : 1.15,
      maxLines: 1,
    });
    drawTextBlock(ctx, tagLayout, {
      x: shopTextX,
      y: headerY + shopNameLayout.totalHeight + 4,
      color: brandContrast.secondary,
      weight: 500,
      fontFamily,
      align: isRtl ? 'right' : 'left',
      dir,
    });
    drawnTexts.push(...tagLayout.lines);
  }

  // Reserve Footer + CTA bottom center
  const footerH = Math.round(height * 0.088);
  const footerY = height - safeY - footerH;
  const ctaH = Math.max(66, Math.ceil(height * 0.062));
  const ctaY = footerY - ctaH - Math.round(height * 0.022);

  const heroTop = topBandH + Math.round(height * 0.022);
  const heroBottom = ctaY - Math.round(height * 0.022);
  const heroH = Math.max(240, heroBottom - heroTop);

  // Clear solid flat motifs at top corners of body area (at least 12% of canvas width, max 2)
  const cornerSize = Math.ceil(width * 0.125);
  const cornerY = heroTop + cornerSize * 0.5;
  if (motifs[0]) {
    drawFlatVectorMotif(
      ctx,
      motifs[0],
      safeX + cornerSize * 0.5,
      cornerY,
      cornerSize,
      brandAccessible,
      brand,
      1
    );
  }
  if (motifs[1] || motifs[0]) {
    const rightMotif = motifs[1] || motifs[0];
    drawFlatVectorMotif(
      ctx,
      rightMotif,
      width - safeX - cornerSize * 0.5,
      cornerY,
      cornerSize,
      brandAccessible,
      brand,
      1
    );
  }

  // Centered headline budget narrower between top corner motifs so they never collide
  const headMaxW = Math.max(360, contentW - cornerSize * 2 - 40);
  const subText =
    subheadlineOverride !== undefined
      ? subheadlineOverride.trim()
      : getCleanSublineForBanner(
          banner.subheadline,
          banner.headline,
          hook,
          banner.offerBadge,
          banner.occasion,
          lang,
          banner.requirement
        );
  const hasFactsPatch = Boolean(subheadlineOverride);
  const circleDiameter = hook ? Math.ceil(height * 0.255) : 0;
  const photoH = !hook && productImg ? Math.round(heroH * 0.38) : 0;
  const visualCenterH = circleDiameter || photoH;
  const visualGap = visualCenterH ? Math.round(height * 0.022) : 0;
  const deadlineSpace = deadlineLine ? Math.round(height * 0.055) : 0;

  const textBudget = Math.max(130, heroH - visualCenterH - visualGap - deadlineSpace);
  const headBudget = subText ? Math.round(textBudget * 0.58) : textBudget;

  const headLayout = fitTextBlock(ctx, banner.headline, {
    maxWidth: headMaxW,
    maxHeight: headBudget,
    startSize: Math.max(Math.ceil(height * 0.062), isStory ? 116 : 68),
    minSize: 32,
    weight: 800,
    fontFamily,
    lineHeightRatio: lineRatio,
    maxLines: 4,
    balancedHeadline: true,
  });

  const subBudget = Math.max(54, textBudget - headLayout.totalHeight - 16);
  const subLayout = subText
    ? fitTextBlock(ctx, subText, {
        maxWidth: contentW - 24,
        maxHeight: subBudget,
        startSize: Math.round(height * 0.032),
        minSize: 18,
        weight: 500,
        fontFamily,
        lineHeightRatio: isRtl ? 1.5 : 1.26,
        maxLines: hasFactsPatch ? 6 : 4,
        neverTruncate: hasFactsPatch,
      })
    : null;

  const deadlineLayout = deadlineLine
    ? fitTextBlock(ctx, deadlineLine, {
        maxWidth: contentW - 32,
        maxHeight: 50,
        startSize: Math.max(22, Math.round(height * 0.026)),
        minSize: 18,
        weight: 800,
        fontFamily,
        lineHeightRatio: isRtl ? 1.38 : 1.15,
        maxLines: 1,
      })
    : null;

  const stackH =
    headLayout.totalHeight +
    visualGap +
    visualCenterH +
    (subLayout ? 18 + subLayout.totalHeight : 0) +
    (deadlineLayout ? 18 + deadlineLayout.lineHeight + 18 : 0);

  let drawY = heroTop + Math.max(0, Math.round((heroH - stackH) / 2));

  // Centered Headline
  drawTextBlock(ctx, headLayout, {
    x: width / 2,
    y: drawY,
    color: inkPrimary,
    weight: 800,
    fontFamily,
    align: 'center',
    dir,
  });
  drawnTexts.push(...headLayout.lines);
  drawY += headLayout.totalHeight + (visualCenterH ? visualGap : 18);

  // Big Circular Offer Badge (>= 25% canvas height diameter) OR centered product photo
  if (hook && circleDiameter > 0) {
    drawnTexts.push(hook.bigValue);
    const labelLines = drawCircularOfferBadge(ctx, hook, {
      cx: width / 2,
      cy: drawY + circleDiameter / 2,
      diameter: circleDiameter,
      bgColor: brand,
      ringColor: hexToRgba(brandContrast.primary, 0.35),
      textColor: brandContrast.primary,
      subTextColor: brandContrast.secondary,
      fontFamily,
      dir,
    });
    drawnTexts.push(...labelLines);
    drawY += circleDiameter + 20;
  } else if (productImg && photoH > 0) {
    const photoW = Math.min(contentW * 0.68, photoH * 1.45);
    drawCoverImage(
      ctx,
      productImg,
      (width - photoW) / 2,
      drawY,
      photoW,
      photoH,
      26,
      hexToRgba(brandAccessible, 0.35),
      4
    );
    drawY += photoH + 20;
  }

  if (subLayout) {
    drawTextBlock(ctx, subLayout, {
      x: width / 2,
      y: drawY,
      color: inkSecondary,
      weight: 500,
      fontFamily,
      align: 'center',
      dir,
    });
    drawnTexts.push(...subLayout.lines);
    drawY += subLayout.totalHeight + 18;
  }

  if (deadlineLayout && deadlineLine) {
    const dlText = deadlineLayout.lines.join(' ');
    ctx.save();
    ctx.font = `800 ${deadlineLayout.fontSize}px ${fontFamily}`;
    ctx.direction = dir;
    const pillW = Math.min(contentW, ctx.measureText(dlText).width + 44);
    const pillH = deadlineLayout.lineHeight + 18;
    const pillX = (width - pillW) / 2;
    ctx.fillStyle = hexToRgba(brandAccessible, 0.11);
    ctx.beginPath();
    ctx.roundRect(pillX, drawY, pillW, pillH, 14);
    ctx.fill();
    ctx.strokeStyle = brandAccessible;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = brandAccessible;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(dlText, width / 2, drawY + pillH / 2 + 1, pillW - 24);
    ctx.restore();
    drawnTexts.push(dlText);
  }

  // CTA Bottom Center (min 6% canvas height)
  const ctaText = (banner.ctaText || 'Visit us').trim();
  drawnTexts.push(ctaText);
  const ctaTextSize = Math.max(24, Math.round(height * 0.028));
  ctx.save();
  ctx.font = `800 ${ctaTextSize}px ${fontFamily}`;
  ctx.direction = dir;
  const ctaMeasured = ctx.measureText(ctaText).width;
  const ctaW = Math.min(contentW, Math.max(340, ctaMeasured + 88));
  const ctaX = (width - ctaW) / 2;

  ctx.fillStyle = brand;
  ctx.beginPath();
  ctx.roundRect(ctaX, ctaY, ctaW, ctaH, 20);
  ctx.fill();

  ctx.fillStyle = brandContrast.primary;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ctaText, width / 2, ctaY + ctaH / 2 + 1, ctaW - 32);
  ctx.restore();

  // Footer: Phone + 2-line Normalized Address (no "...")
  drawBannerFooter(ctx, banner, {
    safeX,
    footerY,
    footerH,
    width,
    fontFamily,
    dir,
    textColor: inkPrimary,
    subTextColor: inkSecondary,
    dividerColor: hexToRgba(brandAccessible, 0.25),
    baseFontSize: Math.max(20, Math.round(height * 0.021)),
  });

  return drawnTexts;
}

// ---------------------------------------------------------------------------
// Shared Footer (Phone LTR + 2-line Wrapped Normalized Address, NEVER "...")
// ---------------------------------------------------------------------------

function drawBannerFooter(
  ctx: CanvasRenderingContext2D,
  banner: BannerDesign,
  opts: {
    safeX: number;
    footerY: number;
    footerH: number;
    width: number;
    fontFamily: string;
    dir: 'ltr' | 'rtl';
    textColor: string;
    subTextColor: string;
    dividerColor: string;
    baseFontSize: number;
  }
): void {
  const {
    safeX,
    footerY,
    footerH,
    width,
    fontFamily,
    dir,
    textColor,
    subTextColor,
    dividerColor,
    baseFontSize,
  } = opts;
  const contentW = width - safeX * 2;

  ctx.save();
  ctx.strokeStyle = dividerColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(safeX, footerY);
  ctx.lineTo(width - safeX, footerY);
  ctx.stroke();

  const phoneFormatted = banner.contactNumber
    ? `+91 ${formatIndianPhone(banner.contactNumber)}`
    : '';
  const phoneFontSize = Math.max(20, Math.round(baseFontSize * 1.1));
  let leftWidthUsed = 0;

  if (phoneFormatted) {
    const centerFooterY = footerY + footerH / 2;
    const iconSize = Math.max(22, Math.round(baseFontSize * 1.05));
    drawPhoneIcon(ctx, safeX, centerFooterY - iconSize / 2, iconSize, textColor);
    ctx.fillStyle = textColor;
    ctx.font = `800 ${phoneFontSize}px ${fontFamily}`;
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(phoneFormatted, safeX + iconSize + 12, centerFooterY + 1);
    leftWidthUsed = iconSize + 12 + ctx.measureText(phoneFormatted).width + 24;
  }

  if (banner.address?.trim()) {
    const addrMaxW = Math.max(240, contentW - leftWidthUsed);
    const addrFit = fitAddressFooterLines(
      ctx,
      banner.address,
      addrMaxW,
      fontFamily,
      baseFontSize
    );
    const totalAddrH = addrFit.lines.length * addrFit.lineHeight;
    const addrStartY = footerY + Math.round((footerH - totalAddrH) / 2);

    ctx.fillStyle = subTextColor;
    ctx.font = `500 ${addrFit.fontSize}px ${fontFamily}`;
    ctx.direction = dir;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    addrFit.lines.forEach((line, i) => {
      ctx.fillText(line, width - safeX, addrStartY + i * addrFit.lineHeight);
    });
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Public Canvas PNG Renderer
// ---------------------------------------------------------------------------

export async function renderBannerToPng(
  banner: BannerDesign,
  fallbackLang: AppLanguage = 'en'
): Promise<RenderedBannerOutput> {
  const lang = resolveBannerLanguage(banner.language, fallbackLang);
  const cacheKey = getRenderCacheKey(banner, lang);
  const cached = RENDER_CACHE.get(cacheKey);
  if (cached) return cached;

  const dims = getBannerDimensions(banner.size);
  const isRtl = isRtlLanguage(lang);

  const visualMeta = selectBestVisualAsset(
    banner.shopCategory,
    banner.occasion,
    banner.productPhotoUrl,
    banner.requirement
  );

  const [fontFamily, logoAsset, productAsset] = await Promise.all([
    ensureLanguageFontLoaded(lang),
    loadImageForCanvas(banner.shopLogoUrl),
    loadImageForCanvas(visualMeta.imageUrl),
  ]);

  const rule = resolveDesignRule(
    banner.occasion,
    banner.shopCategory,
    banner.primaryColor
  );
  const motifs = selectBannerMotifs(rule, banner.mentions);
  const facts = extractCustomerFacts(banner.requirement, lang, banner.selectedProducts);
  const hook = extractMainHook(banner, facts, lang);
  const isCenteredStack = banner.variant === 'editorial' || banner.style === 'centered_stack';

  try {
    const canvas = document.createElement('canvas');
    canvas.width = dims.width;
    canvas.height = dims.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable');
    }

    const drawPass = (
      subOverride?: string,
      hookOverride: MainHookInfo | null = hook
    ): string[] => {
      ctx.clearRect(0, 0, dims.width, dims.height);
      if (isCenteredStack) {
        return renderCenteredStackTemplate(
          ctx,
          banner,
          dims,
          fontFamily,
          lang,
          isRtl,
          logoAsset?.img || null,
          productAsset?.img || null,
          hookOverride,
          facts.deadlineLine,
          motifs,
          subOverride
        );
      }
      return renderSplitVariantTemplate(
        ctx,
        banner,
        dims,
        fontFamily,
        lang,
        isRtl,
        logoAsset?.img || null,
        productAsset?.img || null,
        hookOverride,
        facts.deadlineLine,
        motifs,
        rule.palette,
        subOverride
      );
    };

    // Pass 1: Render banner
    let finalDrawnTexts = drawPass();

    // Post-render check: ensure every selected value (offer, product, price, date, condition) appears
    const missingTokens = findMissingFactTokens(
      facts,
      finalDrawnTexts.join(' '),
      lang
    );
    if (missingTokens.length > 0) {
      const productNormSet = new Set(facts.products.map((p) => normalizeForCheck(p)));
      const missingProductTokens = missingTokens.filter((tok) =>
        productNormSet.has(normalizeForCheck(tok))
      );
      const remainingMissing = missingTokens.filter(
        (tok) => !productNormSet.has(normalizeForCheck(tok))
      );

      let patchedHook: MainHookInfo | null = hook;
      let fallbackSubTokens = [...remainingMissing];

      if (missingProductTokens.length > 0 && hook) {
        const joinedProds = missingProductTokens
          .map((p) => getLibraryProductForm(p, lang).formatted)
          .join(', ');
        patchedHook = {
          ...hook,
          label: hook.label ? `${hook.label} · ${joinedProds}` : joinedProds,
        };
      } else if (missingProductTokens.length > 0) {
        fallbackSubTokens = [
          ...missingProductTokens.map((p) => getLibraryProductForm(p, lang).formatted),
          ...remainingMissing,
        ];
      }

      const cleanBaseSub = getCleanSublineForBanner(
        banner.subheadline,
        banner.headline,
        patchedHook,
        banner.offerBadge,
        banner.occasion,
        lang,
        banner.requirement
      );

      const patchedSub =
        fallbackSubTokens.length > 0
          ? cleanBaseSub
            ? `${cleanBaseSub} · ${fallbackSubTokens.join(' · ')}`
            : fallbackSubTokens.join(' · ')
          : undefined;

      finalDrawnTexts = drawPass(patchedSub, patchedHook);
      const stillMissing = findMissingFactTokens(
        facts,
        finalDrawnTexts.join(' '),
        lang
      );
      if (stillMissing.length > 0) {
        const finalSub = cleanBaseSub
          ? `${cleanBaseSub} · ${stillMissing.join(' · ')}`
          : stillMissing.join(' · ');
        finalDrawnTexts = drawPass(finalSub, patchedHook);
      }
    }

    const dataUrl = canvas.toDataURL('image/png');
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => {
        if (b) resolve(b);
        else reject(new Error('PNG export failed'));
      }, 'image/png');
    });

    const output: RenderedBannerOutput = {
      blob,
      dataUrl,
      width: dims.width,
      height: dims.height,
      renderedAllText: finalDrawnTexts.join(' '),
    };
    setCachedRenderedBanner(cacheKey, output);
    return output;
  } finally {
    logoAsset?.cleanup?.();
    productAsset?.cleanup?.();
  }
}
