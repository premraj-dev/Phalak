import { BannerDesign, BannerLanguageChoice } from '../types';
import {
  formatLibraryOfferBadge,
  getLibraryCta,
  getLibraryGreeting,
  getLibraryOccasionTitle,
  getLibraryProductForm,
  toLibraryLang,
} from './textLibrary';

export interface BannerValidationResult {
  valid: boolean;
  failures: string[];
  failingElements: Array<
    'headline' | 'subheadline' | 'offerBadge' | 'ctaText' | 'shopName' | 'facts'
  >;
}

const BANNED_EN_WORDS = [
  'today',
  'now',
  'hurry',
  'limited',
  'best',
  'quality',
  'trusted',
  'guaranteed',
  'free delivery',
  'near you',
  'lowest price',
  'authentic',
];

const BANNED_INDIC_WORDS = [
  'आजच',
  'आज',
  'लगेच',
  'तातडीने',
  'अभी',
  'जल्दी',
  'सर्वोत्तम',
  'विश्वासार्ह',
];

const BANNED_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  ...BANNED_EN_WORDS.map((w) => ({
    label: w,
    regex: new RegExp(`\\b${w.replace(/\s+/g, '\\s+')}\\b`, 'i'),
  })),
  ...BANNED_INDIC_WORDS.map((w) => ({
    label: w,
    regex: new RegExp(`(?<![\\p{L}\\p{N}])${w}(?![\\p{L}\\p{N}])`, 'u'),
  })),
];

const MONTH_PATTERN =
  '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?|जाने(?:वारी)?|फेब्रु(?:वारी)?|मार्च|एप्रि(?:ल)?|मे|जून|जुलै|ऑग(?:स्ट)?|सप्टें(?:बर)?|ऑक्टो(?:बर)?|नोव्हें(?:बर)?|डिसें(?:बर)?|जन(?:वरी)?|फर(?:वरी)?|अप्रै(?:ल)?|मई|जुल(?:ाई)?|अग(?:स्त)?|सित(?:ंबर)?|अक्तू(?:बर)?|अक्टूबर|नवं(?:बर)?|दिसं?(?:बर)?|दिसम्बर)';

const DAY_PATTERN =
  '(?:Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|रविवार|सोमवार|मंगळवार|मंगलवार|बुधवार|गुरुवार|शुक्रवार|शनिवार)';

function normText(s: string): string {
  return (s || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}%₹]+/gu, ' ')
    .trim();
}

function normCompact(s: string): string {
  return (s || '').toLowerCase().replace(/[\s,]+/g, '');
}

export function extractRequiredFactTokens(
  requirement: string,
  selectedProducts?: string[]
): {
  percents: string[];
  prices: string[];
  dates: string[];
  numbers: string[];
  products: string[];
} {
  const text = (requirement || '').trim();
  const percents = Array.from(text.matchAll(/\d+(?:\.\d+)?\s*%/g)).map((m) =>
    m[0].replace(/\s+/g, '')
  );
  const prices = Array.from(
    text.matchAll(/(?:₹|rs\.?|inr)\s*\d[\d,]*(?:\.\d+)?(?:\s*\/-)?/gi)
  ).map((m) => m[0].trim());

  const dates: string[] = [];
  const fullDateRegex = new RegExp(
    `(?:(?:ऑफर|offer|valid\\s+(?:till|until|up\\s*to)|till|until|upto|before)\\s+)?\\d{1,2}(?:st|nd|rd|th)?\\s+${MONTH_PATTERN}(?:\\s+\\d{2,4})?(?:\\s*(?:पर्यंत|तक))?`,
    'gi'
  );
  const slashDateRegex = /\b\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?\b/g;
  const weekdayRegex = new RegExp(
    `(?:(?:ऑफर|offer|valid\\s+(?:till|until|up\\s*to)|till|until|upto)\\s+${DAY_PATTERN}(?:\\s*(?:पर्यंत|तक))?|${DAY_PATTERN}(?:पर्यंत|तक))`,
    'gi'
  );
  for (const m of text.matchAll(fullDateRegex)) dates.push(m[0].trim());
  for (const m of text.matchAll(slashDateRegex)) dates.push(m[0].trim());
  for (const m of text.matchAll(weekdayRegex)) dates.push(m[0].trim());

  const numbers = Array.from(
    new Set(Array.from(text.matchAll(/\d[\d,]*(?:\.\d+)?/g)).map((m) => m[0].trim()))
  );

  const products = Array.from(
    new Set((selectedProducts || []).map((p) => p.trim()).filter(Boolean))
  );

  return {
    percents: Array.from(new Set(percents)),
    prices: Array.from(new Set(prices)),
    dates: Array.from(new Set(dates)),
    numbers,
    products,
  };
}

function isTokenPresentInHaystack(
  token: string,
  haystackCompact: string,
  lang: BannerLanguageChoice | string,
  isProduct = false
): boolean {
  const needle = normCompact(token);
  if (!needle) return true;
  if (haystackCompact.includes(needle)) return true;

  if (isProduct) {
    const form = getLibraryProductForm(token, lang).formatted;
    if (form && haystackCompact.includes(normCompact(form))) {
      return true;
    }
  }

  const digitsOnly = needle.replace(/\D/g, '');
  const significantWords = token
    .split(/\s+/)
    .filter(
      (w) =>
        w.length >= 3 &&
        !/^(till|until|valid|offer|upto|ऑफर|only|for|on)$/i.test(w)
    );
  const wordsMatch =
    significantWords.length > 0 &&
    significantWords.every((w) => haystackCompact.includes(normCompact(w)));

  if (digitsOnly && wordsMatch && haystackCompact.includes(digitsOnly)) return true;
  if (!digitsOnly && wordsMatch) return true;

  return false;
}

export function findBannedWordMatches(text: string): string[] {
  const hits: string[] = [];
  for (const p of BANNED_PATTERNS) {
    if (p.regex.test(text || '')) {
      hits.push(p.label);
    }
  }
  return hits;
}

function hasRepeatedAdjacentWord(text: string): boolean {
  const cleaned = (text || '').trim();
  if (!cleaned) return false;
  return (
    /\b(sale|offer|off|discount)\s+\1\b/i.test(cleaned) ||
    /(सेल|सूट|छूट|ऑफर)\s+\1/u.test(cleaned)
  );
}

/**
 * Validates final banner texts against all Phalak copy & fact rules.
 */
export function validateBanner(
  banner: BannerDesign,
  renderedAllText?: string
): BannerValidationResult {
  const failures: string[] = [];
  const failingSet = new Set<
    'headline' | 'subheadline' | 'offerBadge' | 'ctaText' | 'shopName' | 'facts'
  >();

  const headline = (banner.headline || '').trim();
  const subheadline = (banner.subheadline || '').trim();
  const offerBadge = (banner.offerBadge || '').trim();
  const priceText = (banner.priceText || '').trim();
  const ctaText = (banner.ctaText || '').trim();
  const shopName = (banner.shopName || '').trim();

  // 1. Headline non-empty
  if (!headline) {
    failures.push('empty_headline');
    failingSet.add('headline');
  }

  // 2. Banned words in any banner copy block
  const blocksToCheck: Array<{
    key: 'headline' | 'subheadline' | 'offerBadge' | 'ctaText';
    val: string;
  }> = [
    { key: 'headline', val: headline },
    { key: 'subheadline', val: subheadline },
    { key: 'offerBadge', val: offerBadge },
    { key: 'ctaText', val: ctaText },
  ];

  for (const blk of blocksToCheck) {
    const banned = findBannedWordMatches(blk.val);
    if (banned.length > 0) {
      failures.push(`banned_word(${blk.key}:${banned.join(',')})`);
      failingSet.add(blk.key);
    }
    if (hasRepeatedAdjacentWord(blk.val)) {
      failures.push(`repeated_word(${blk.key})`);
      failingSet.add(blk.key);
    }
  }

  // 3. Headline must not equal or be contained in offer/badge text
  const normHead = normText(headline);
  const normOffer = normText(offerBadge);
  const normSub = normText(subheadline);
  const normCta = normText(ctaText);

  if (
    normHead &&
    normOffer &&
    normHead.length >= 2 &&
    (normHead === normOffer || normOffer.includes(normHead))
  ) {
    failures.push('headline_in_offer');
    failingSet.add('headline');
  }

  // 4. Selected products must not be alone as headline
  const selectedProducts = (banner.selectedProducts || [])
    .map((p) => p.trim())
    .filter(Boolean);
  if (selectedProducts.length > 0 && normHead) {
    const prodNorms = selectedProducts.map(normText).filter(Boolean);
    if (
      prodNorms.some((pn) => normHead === pn) ||
      normHead === normText(selectedProducts.join(' '))
    ) {
      failures.push('headline_only_product');
      failingSet.add('headline');
    }
  }

  // 5. No text block may repeat another
  const distinctPairs: Array<
    [
      'headline' | 'subheadline' | 'offerBadge' | 'ctaText',
      string,
      'headline' | 'subheadline' | 'offerBadge' | 'ctaText',
      string,
    ]
  > = [
    ['subheadline', normSub, 'headline', normHead],
    ['subheadline', normSub, 'offerBadge', normOffer],
    ['ctaText', normCta, 'headline', normHead],
    ['ctaText', normCta, 'subheadline', normSub],
    ['ctaText', normCta, 'offerBadge', normOffer],
  ];

  for (const [kA, vA, kB, vB] of distinctPairs) {
    if (!vA || !vB) continue;
    if (vA === vB || (vA.length >= 3 && (vA.includes(vB) || vB.includes(vA)))) {
      failures.push(`duplicate_block(${kA},${kB})`);
      failingSet.add(kA);
    }
  }

  // 6. Shop name appears only once (never duplicated in headline/subline/badge/cta)
  if (shopName && shopName.length >= 3) {
    const shopLower = shopName.toLowerCase();
    for (const blk of blocksToCheck) {
      if (blk.val.toLowerCase().includes(shopLower)) {
        failures.push(`duplicate_shop_name(${blk.key})`);
        failingSet.add(blk.key);
        failingSet.add('shopName');
      }
    }
    if (renderedAllText) {
      const escaped = shopName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const count = (renderedAllText.match(new RegExp(escaped, 'gi')) || []).length;
      if (count > 1) {
        failures.push(`duplicate_shop_name(rendered_count=${count})`);
        failingSet.add('shopName');
      }
    }
  }

  // 7. Every number, percent, price, date, and selected product appears in the banner text
  const factSources = [banner.requirement, banner.priceText].filter(Boolean).join(' ');
  const facts = extractRequiredFactTokens(factSources, selectedProducts);
  const fullTextForFacts =
    renderedAllText ||
    [headline, subheadline, offerBadge, priceText, ctaText].filter(Boolean).join(' ');
  const haystackCompact = normCompact(fullTextForFacts);

  for (const pct of facts.percents) {
    if (!isTokenPresentInHaystack(pct, haystackCompact, banner.language)) {
      failures.push(`missing_percent(${pct})`);
      failingSet.add('facts');
    }
  }
  for (const pr of facts.prices) {
    if (!isTokenPresentInHaystack(pr, haystackCompact, banner.language)) {
      failures.push(`missing_price(${pr})`);
      failingSet.add('facts');
    }
  }
  for (const dt of facts.dates) {
    if (!isTokenPresentInHaystack(dt, haystackCompact, banner.language)) {
      failures.push(`missing_date(${dt})`);
      failingSet.add('facts');
    }
  }
  for (const num of facts.numbers) {
    if (!isTokenPresentInHaystack(num, haystackCompact, banner.language)) {
      failures.push(`missing_number(${num})`);
      failingSet.add('facts');
    }
  }
  for (const prod of facts.products) {
    if (!isTokenPresentInHaystack(prod, haystackCompact, banner.language, true)) {
      failures.push(`missing_product(${prod})`);
      failingSet.add('offerBadge');
      failingSet.add('facts');
    }
  }

  return {
    valid: failures.length === 0,
    failures,
    failingElements: Array.from(failingSet),
  };
}

function extractPrimaryOfferOnly(
  requirement: string,
  lang: BannerLanguageChoice | string
): string {
  const libLang = toLibraryLang(lang);
  const pctMatch = (requirement || '').match(/(\d{1,3})\s*%/);
  if (pctMatch) {
    const pct = pctMatch[1];
    if (libLang === 'mr') return `${pct}% सूट`;
    if (libLang === 'hi') return `${pct}% छूट`;
    return `${pct}% OFF`;
  }
  const bogoMatch = (requirement || '').match(
    /(buy\s*\d+\s*get\s*\d+|बाय\s*\d+\s*गेट\s*\d+|\d+\s*वर\s*\d+\s*मोफत|\d+\s*पर\s*\d+\s*मुफ्त)/i
  );
  if (bogoMatch) return bogoMatch[0].toUpperCase();

  const rsMatch = (requirement || '').match(/(?:₹|rs\.?|inr)\s*(\d[\d,]*)/i);
  if (rsMatch) return `₹${rsMatch[1]}`;

  return '';
}

/**
 * Builds clean pure-library copy for a banner using textLibrary.ts only.
 */
export function buildPureLibraryCopyForBanner(
  banner: BannerDesign,
  variantIndex: 0 | 1
): BannerDesign {
  const occasion = banner.occasion || 'none';
  const category = banner.category;
  const lang = banner.language;
  const title = getLibraryOccasionTitle(occasion, category, lang, banner.customCategory);
  const greeting = getLibraryGreeting(occasion, category, lang);

  const headline = variantIndex === 0 ? title : greeting;
  let subheadline = variantIndex === 0 ? greeting : title;
  if (normText(subheadline) === normText(headline)) {
    subheadline = '';
  }

  const baseOffer =
    extractPrimaryOfferOnly(banner.requirement, lang) ||
    (banner.offerBadge || '').trim();
  const safeBaseOffer =
    findBannedWordMatches(baseOffer).length === 0 ? baseOffer : extractPrimaryOfferOnly(banner.requirement, lang);

  const offerBadge = formatLibraryOfferBadge(
    safeBaseOffer,
    banner.selectedProducts,
    lang
  );
  const ctaText = getLibraryCta(lang, variantIndex);

  return {
    ...banner,
    headline,
    subheadline,
    offerBadge,
    ctaText,
  };
}

/**
 * Validates final banner texts and repairs failures up to 2 attempts,
 * falling back to the pure library version if still failing.
 */
export function validateAndRepairBanner(
  banner: BannerDesign,
  variantIndex: 0 | 1,
  renderedAllText?: string
): {
  banner: BannerDesign;
  validation: BannerValidationResult;
  repaired: boolean;
} {
  let current = banner;
  let checkText = renderedAllText;

  for (let attempt = 1; attempt <= 2; attempt++) {
    const res = validateBanner(current, checkText);
    if (res.valid) {
      return {
        banner: current,
        validation: res,
        repaired: attempt > 1,
      };
    }

    console.warn(
      `[validateBanner] Attempt ${attempt} failed for ${current.id}:`,
      res.failures
    );

    const pure = buildPureLibraryCopyForBanner(current, variantIndex);
    const next: BannerDesign = { ...current };

    if (res.failingElements.includes('headline') || res.failingElements.includes('shopName')) {
      next.headline = pure.headline;
    }
    if (res.failingElements.includes('subheadline') || res.failingElements.includes('shopName')) {
      next.subheadline = pure.subheadline;
    }
    if (res.failingElements.includes('offerBadge') || res.failingElements.includes('shopName')) {
      next.offerBadge = pure.offerBadge;
    }
    if (res.failingElements.includes('ctaText') || res.failingElements.includes('shopName')) {
      next.ctaText = pure.ctaText;
    }
    if (res.failingElements.includes('facts')) {
      // Ensure offer badge carries product/offer cleanly
      next.offerBadge = pure.offerBadge || next.offerBadge;
      // Add any missing price/date facts into subheadline if needed
      const factCheck = extractRequiredFactTokens(
        [next.requirement, next.priceText].filter(Boolean).join(' '),
        next.selectedProducts
      );
      const combinedNow = normCompact(
        [
          next.headline,
          next.subheadline,
          next.offerBadge,
          next.priceText,
          next.ctaText,
        ]
          .filter(Boolean)
          .join(' ')
      );
      const missingTokens: string[] = [];
      for (const p of [...factCheck.percents, ...factCheck.prices, ...factCheck.dates]) {
        if (!isTokenPresentInHaystack(p, combinedNow, next.language)) {
          missingTokens.push(p);
        }
      }
      if (missingTokens.length > 0) {
        next.subheadline = next.subheadline
          ? `${next.subheadline} · ${missingTokens.join(' · ')}`
          : missingTokens.join(' · ');
      }
    }

    current = next;
    // After modifying copy fields, validate against updated copy fields
    checkText = undefined;
  }

  const finalCheck = validateBanner(current);
  if (finalCheck.valid) {
    return { banner: current, validation: finalCheck, repaired: true };
  }

  console.warn(
    `[validateBanner] Reverting ${current.id} to pure library version after 2 failed repair attempts:`,
    finalCheck.failures
  );
  const pureLibrary = buildPureLibraryCopyForBanner(banner, variantIndex);
  const pureCheck = validateBanner(pureLibrary);
  return {
    banner: pureLibrary,
    validation: pureCheck,
    repaired: true,
  };
}
