import {
  AppLanguage,
  BannerCategory,
  BannerDesign,
  BannerDraft,
  BannerLanguageChoice,
  BannerMention,
  BannerVariantSpec,
  OccasionKey,
  ShopProfile,
} from '../types';
import { LANGUAGE_OPTIONS } from '../i18n';
import { BANNER_MENTION_KEYS, OCCASION_KEYS } from './designRules';
import { isSupabaseConfigured, supabase } from './supabase';
import {
  formatLibraryOfferBadge,
  getLibraryCta,
  getLibraryGreeting,
  getLibraryOccasionTitle,
  toLibraryLang,
} from './textLibrary';
import { findBannedWordMatches } from './validateBanner';

const GEMINI_TIMEOUT_MS = 15_000;

export interface GenerateBannerInput {
  requirement: string;
  category: string;
  language: string;
}

export interface GenerateBannerOptions {
  demoMode?: boolean;
  occasionHint?: OccasionKey;
  zeroInputGreeting?: boolean;
  selectedProducts?: string[];
  headlineHint?: string;
  hasMoreInfo?: boolean;
}

export interface GenerateBannerResult {
  variants: [BannerVariantSpec, BannerVariantSpec];
  source: 'gemini' | 'fallback';
  quotaExceeded?: boolean;
}

function resolveAppLanguage(choice: string): AppLanguage {
  if (LANGUAGE_OPTIONS.some((o) => o.code === choice)) {
    return choice as AppLanguage;
  }
  return 'en';
}

function extractOfferFromText(
  text: string,
  lang: AppLanguage
): string {
  const pctMatch = text.match(/(\d{1,3})\s*%/);
  if (pctMatch) {
    const pct = pctMatch[1];
    const map: Record<AppLanguage, string> = {
      en: `${pct}% OFF`,
      hi: `${pct}% छूट`,
      mr: `${pct}% सूट`,
      bn: `${pct}% ছাড়`,
      ta: `${pct}% தள்ளுபடி`,
      te: `${pct}% తగ్గింపు`,
      gu: `${pct}% છૂટ`,
      kn: `${pct}% ರಿಯಾಯಿತಿ`,
      ml: `${pct}% കിഴിവ്`,
      pa: `${pct}% ਛੋਟ`,
      ur: `${pct}% رعایت`,
    };
    return map[lang];
  }

  const bogoMatch = text.match(
    /(buy\s*\d+\s*get\s*\d+|बाय\s*\d+\s*गेट\s*\d+|\d+\s*वर\s*\d+\s*मोफत|\d+\s*पर\s*\d+\s*मुफ्त)/i
  );
  if (bogoMatch) {
    return bogoMatch[0].toUpperCase();
  }

  const rsMatch = text.match(/(?:₹|rs\.?|inr)\s*(\d[\d,]*)/i);
  if (rsMatch) {
    return `₹${rsMatch[1]}`;
  }

  return '';
}

export function getOccasionGreetingLine(
  occasion: OccasionKey | undefined,
  lang: AppLanguage
): string {
  if (!occasion || occasion === 'none' || occasion === 'clearance' || occasion === 'newarrivals') {
    return '';
  }

  const mapByOccasion: Partial<Record<OccasionKey, Record<AppLanguage, string>>> = {
    diwali: {
      en: 'Happy Diwali!',
      hi: 'शुभ दीपावली!',
      mr: 'शुभ दीपावली!',
      bn: 'শুভ দীপাবলি!',
      ta: 'இனிய தீபாவளி!',
      te: 'శుభ దీపావళి!',
      gu: 'શુભ દિવાળી!',
      kn: 'ಶುಭ ದೀಪಾವಳಿ!',
      ml: 'ദീപാവലി ആശംസകൾ!',
      pa: 'ਸ਼ੁਭ ਦੀਵਾਲੀ!',
      ur: 'دیوالی مبارک!',
    },
    christmas: {
      en: 'Merry Christmas',
      hi: 'मेरी क्रिसमस',
      mr: 'नाताळच्या शुभेच्छा',
      bn: 'শুভ বড়দিন',
      ta: 'இனிய கிறிஸ்துமஸ்',
      te: 'మెర్రీ క్రిస్మస్',
      gu: 'મેરી ક્રિસમસ',
      kn: 'ಮೆರ್ರಿ ಕ್ರಿಸ್ಮಸ್',
      ml: 'മെറി ക്രിസ്മസ്',
      pa: 'ਮੈਰੀ ਕ੍ਰਿਸਮਸ',
      ur: 'کرسمس مبارک',
    },
    holi: {
      en: 'Happy Holi!',
      hi: 'शुभ होली!',
      mr: 'होळीच्या शुभेच्छा!',
      bn: 'শুভ হোলি!',
      ta: 'இனிய ஹோலி!',
      te: 'హోలీ శుభాకాంక్షలు!',
      gu: 'શુભ હોળી!',
      kn: 'ಹೋಳಿ ಶುಭಾಶಯಗಳು!',
      ml: 'ഹോളി ആശംസകൾ!',
      pa: 'ਸ਼ੁਭ ਹੋਲੀ!',
      ur: 'ہولی مبارک!',
    },
    eid: {
      en: 'Eid Mubarak!',
      hi: 'ईद मुबारक!',
      mr: 'ईद मुबारक!',
      bn: 'ঈদ মোবারক!',
      ta: 'ஈத் முபாரக்!',
      te: 'ఈద్ ముబారక్!',
      gu: 'ઈદ મુબારક!',
      kn: 'ಈದ್ ಮುಬಾರಕ್!',
      ml: 'ഈദ് മുബാറക്!',
      pa: 'ਈਦ ਮੁਬਾਰਕ!',
      ur: 'عید مبارک!',
    },
    newyear: {
      en: 'Happy New Year!',
      hi: 'नव वर्ष की शुभकामनाएं!',
      mr: 'नवीन वर्षाच्या शुभेच्छा!',
      bn: 'শুভ নববর্ষ!',
      ta: 'இனிய புத்தாண்டு!',
      te: 'నూతన సంవత్సర శుభాకాంక్షలు!',
      gu: 'નૂતન વર્ષાભિનંદન!',
      kn: 'ಹೊಸ ವರ್ಷದ ಶುಭಾಶಯಗಳು!',
      ml: 'പുതുവത്സരാശംസകൾ!',
      pa: 'ਨਵੇਂ ਸਾਲ ਦੀਆਂ ਵਧਾਈਆਂ!',
      ur: 'نیا سال مبارک!',
    },
    birthday: {
      en: 'Happy Birthday!',
      hi: 'जन्मदिन की शुभकामनाएं!',
      mr: 'वाढदिवसाच्या शुभेच्छा!',
      bn: 'শুভ জন্মদিন!',
      ta: 'இனிய பிறந்தநாள்!',
      te: 'పుట్టినరోజు శుభాకాంక్షలు!',
      gu: 'જન્મદિવસની શુભેચ્છા!',
      kn: 'ಹುಟ್ಟುಹಬ್ಬದ ಶುಭಾಶಯಗಳು!',
      ml: 'ജന്മദിനാശംസകൾ!',
      pa: 'ਜਨਮਦਿਨ ਮੁਬਾਰਕ!',
      ur: 'سالگرہ مبارک!',
    },
    wedding: {
      en: 'Warm Wedding Wishes',
      hi: 'शादी की हार्दिक शुभकामनाएं',
      mr: 'लग्नाच्या हार्दिक शुभेच्छा',
      bn: 'শুভ বিবাহের শুভেচ্ছা',
      ta: 'இனிய திருமண நல்வாழ்த்துக்கள்',
      te: 'వివాహ శుభాకాంక్షలు',
      gu: 'લગ્નની શુભેચ્છાઓ',
      kn: 'ಮದುವೆಯ ಶುಭಾಶಯಗಳು',
      ml: 'വിവാഹാശംസകൾ',
      pa: 'ਵਿਆਹ ਦੀਆਂ ਵਧਾਈਆਂ',
      ur: 'شادی کی مبارکباد',
    },
    grandopening: {
      en: 'Grand Opening',
      hi: 'भव्य शुभारंभ',
      mr: 'भव्य उद्घाटन',
      bn: 'শুভ উদ্বোধন',
      ta: 'திறப்பு விழா',
      te: 'గ్రాండ్ ఓపెనింగ్',
      gu: 'ભવ્ય શુભારંભ',
      kn: 'ಭವ್ಯ ಉದ್ಘಾಟನೆ',
      ml: 'ഗ്രാൻഡ് ഓപ്പണിംഗ്',
      pa: 'ਸ਼ਾਨਦਾਰ ਉਦਘਾਟਨ',
      ur: 'شاندار افتتاح',
    },
    independence: {
      en: 'Happy Independence Day',
      hi: 'स्वतंत्रता दिवस की शुभकामनाएं',
      mr: 'स्वातंत्र्य दिनाच्या शुभेच्छा',
      bn: 'শুভ স্বাধীনতা দিবস',
      ta: 'சுதந்திர தின நல்வாழ்த்துக்கள்',
      te: 'స్వాతంత్ర్య దినోత్సవ శుభాకాంక్షలు',
      gu: 'સ્વતંત્રતા દિવસની શુભેચ્છા',
      kn: 'ಸ್ವಾತಂತ್ರ್ಯ ದಿನಾಚರಣೆಯ ಶುಭಾಶಯಗಳು',
      ml: 'സ്വാതന്ത്ര്യദിനാശംസകൾ',
      pa: 'ਆਜ਼ਾਦੀ ਦਿਵਸ ਦੀਆਂ ਵਧਾਈਆਂ',
      ur: 'یوم آزادی مبارک',
    },
    rakhi: {
      en: 'Happy Raksha Bandhan',
      hi: 'रक्षाबंधन की शुभकामनाएं',
      mr: 'रक्षाबंधनाच्या शुभेच्छा',
      bn: 'শুভ রাখী পূর্ণিমা',
      ta: 'ரக்ஷா பந்தன் வாழ்த்துக்கள்',
      te: 'రక్షా బంధన్ శుభాకాంక్షలు',
      gu: 'રક્ષાબંધનની શુભેચ્છા',
      kn: 'ರಕ್ಷಾ ಬಂಧನ ಶುಭಾಶಯಗಳು',
      ml: 'രക്ഷാബന്ധൻ ആശംസകൾ',
      pa: 'ਰੱਖੜੀ ਦੀਆਂ ਵਧਾਈਆਂ',
      ur: 'رکشا بندھن مبارک',
    },
  };

  return mapByOccasion[occasion]?.[lang] || '';
}

const UNSUPPORTED_CLAIM_PATTERNS: RegExp[] = [
  /\bquality\b/i,
  /\btrusted\b/i,
  /\btrustworthy\b/i,
  /\bbest\b/i,
  /\bbestsellers?\b/i,
  /\bnear\s+you\b/i,
  /\bnearby\b/i,
  /\bneighbourhood\b/i,
  /\bneighborhood\b/i,
  /\bguaranteed?\b/i,
  /\bfree\s+delivery\b/i,
  /\bfree\s+shipping\b/i,
  /\bfree\s+home\s+delivery\b/i,
  /\blowest\s+price(?:s)?\b/i,
  /\bcheapest\b/i,
  /\bunbeatable\b/i,
  /\b#1\b/i,
  /\bno\.?\s*1\b/i,
  /\bnumber\s+one\b/i,
  /गुणवत्ता/i,
  /उत्तम\s*दर्जा/i,
  /भरोसेमंद/i,
  /विश्वासार्ह/i,
  /बेहतरीन/i,
  /सर्वोत्तम/i,
  /गारंटी/i,
  /गॅरंटी/i,
  /फ्री\s*डिलीवरी/i,
  /मुफ्त\s*डिलीवरी/i,
  /मोफत\s*डिलिव्हरी/i,
  /सबसे\s*सस्ता/i,
  /सर्वात\s*स्वस्त/i,
  /সেরা\s*মান/i,
  /বিশ্বস্ত/i,
  /சிறந்த\s*தரம்/i,
  /நம்பகமான/i,
  /ఉత్తమ\s*నాణ్యత/i,
  /నమ్మకమైన/i,
  /શ્રેષ્ઠ\s*ગુણવત્તા/i,
  /વિશ્વસનીય/i,
  /ಉತ್ತಮ\s*ಗುಣಮಟ್ಟ/i,
  /ನಂಬಿಕಾರ್ಹ/i,
  /മികച്ച\s*ഗുണനിലവാരം/i,
  /വിശ്വസ്ത/i,
  /ਵਧੀਆ\s*ਕੁਆਲਿਟੀ/i,
  /ਭਰੋਸੇਯੋਗ/i,
  /بہترین\s*معیار/i,
  /قابل\s*اعتماد/i,
];

export function containsUnsupportedClaim(
  text: string,
  userRequirement: string
): boolean {
  const candidate = (text || '').trim();
  if (!candidate) return false;
  const req = (userRequirement || '').trim();
  for (const pattern of UNSUPPORTED_CLAIM_PATTERNS) {
    if (pattern.test(candidate) && !pattern.test(req)) {
      return true;
    }
  }
  return false;
}

function isInvalidOrProductHeadline(
  headline: string,
  offer: string,
  selectedProducts: string[] | undefined
): boolean {
  const norm = (s: string) =>
    (s || '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}%₹]+/gu, ' ')
      .trim();

  const headNorm = norm(headline);
  if (!headNorm) return true;

  const offerNorm = norm(offer);
  if (
    offerNorm &&
    headNorm.length >= 2 &&
    (headNorm === offerNorm || offerNorm.includes(headNorm))
  ) {
    return true;
  }

  const cleanProducts = (selectedProducts || [])
    .map((p) => p.trim())
    .filter(Boolean);
  if (cleanProducts.length > 0) {
    const productNorms = cleanProducts.map((p) => norm(p)).filter(Boolean);
    if (productNorms.some((pn) => headNorm === pn)) return true;
    if (headNorm === norm(cleanProducts.join(' '))) return true;

    const productWords = new Set(
      productNorms.flatMap((pn) => pn.split(/\s+/).filter(Boolean))
    );
    const stopWords = new Set([
      'on',
      'for',
      'only',
      'in',
      'at',
      'the',
      'all',
      'and',
      'with',
      'पर',
      'वर',
      'के',
    ]);
    const headWords = headNorm
      .split(/\s+/)
      .filter((w) => w && !stopWords.has(w));
    if (
      headWords.length > 0 &&
      headWords.every((w) => productWords.has(w))
    ) {
      return true;
    }
  }

  return false;
}

function isSublineDuplicating(
  subline: string,
  headline: string,
  offer: string
): boolean {
  const norm = (s: string) =>
    (s || '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}%₹]+/gu, ' ')
      .trim();

  const subNorm = norm(subline);
  if (!subNorm) return false;

  const headNorm = norm(headline);
  const offerNorm = norm(offer);

  if (headNorm && (subNorm === headNorm || headNorm.includes(subNorm) || subNorm.includes(headNorm))) {
    return true;
  }

  if (offerNorm) {
    if (subNorm.includes(offerNorm)) return true;
    const pctMatch = offerNorm.match(/\d+\s*%/);
    const priceMatch = offerNorm.match(/₹\s*\d+/);
    if (pctMatch && subNorm.includes(pctMatch[0].replace(/\s+/g, ''))) return true;
    if (priceMatch && subNorm.includes(priceMatch[0].replace(/\s+/g, ''))) return true;
  }

  const subWords = new Set(subNorm.split(/\s+/).filter((w) => w.length >= 3));
  const headWords = new Set(headNorm.split(/\s+/).filter((w) => w.length >= 3));
  if (subWords.size >= 2 && headWords.size >= 2) {
    let overlap = 0;
    for (const w of subWords) {
      if (headWords.has(w)) overlap += 1;
    }
    if (overlap / subWords.size >= 0.75) return true;
  }

  return false;
}

function collapseDuplicateSaleWords(text: string): string {
  return (text || '')
    .replace(/\b(sale)\s+\1\b/gi, '$1')
    .replace(/(सेल)\s+\1/g, '$1')
    .replace(/(सैल)\s+\1/g, '$1')
    .replace(/(সেল)\s+\1/g, '$1')
    .replace(/(சேல்)\s+\1/g, '$1')
    .replace(/(సేల్)\s+\1/g, '$1')
    .replace(/(સેલ)\s+\1/g, '$1')
    .replace(/(ಸೇಲ್)\s+\1/g, '$1')
    .replace(/(സെയിൽ)\s+\1/g, '$1')
    .replace(/(ਸੇਲ)\s+\1/g, '$1')
    .replace(/(سیل)\s+\1/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function inferOccasionFromText(rawText: string): OccasionKey {
  const t = (rawText || '').toLowerCase();
  if (/christmas|क्रिसमस|ख्रिसमस|नाताळ|বড়দিন|கிறிஸ்துமஸ்|క్రిస్మస్|નાતાલ|ક્રિસમસ|ಕ್ರಿಸ್|ക്രിസ്മസ്|ਕ੍ਰਿਸਮਸ|کرسمس/i.test(t)) return 'christmas';
  if (/diwali|deepavali|दिवाली|दिवाळी|दीपावली|দীপাবলি|தீபாவளி|దీపావళి|દિવાળી|ದೀಪಾವಳಿ|ദീപാവലി|ਦੀਵਾਲੀ|دیوالی/i.test(t)) return 'diwali';
  if (/holi|होली|होळी|দোল|হোলি|ஹோலி|హోలీ|હોળી|ಹೋಳಿ|ഹോളി|ਹੋਲੀ|ہولی/i.test(t)) return 'holi';
  if (/eid|ईद|ঈদ|ரம்ஜான்|ఈద్|ઈદ|ಈದ್|ഈദ്|ਈਦ|عید/i.test(t)) return 'eid';
  if (/new\s*year|नया\s*साल|नवीन\s*वर्ष|नव\s*वर्ष|নববর্ষ|புத்தாண்டு|నూతన\s*సంవత్సరం|નવું\s*વર્ષ|ಹೊಸ\s*ವರ್ಷ|പുതുവർഷം|ਨਵਾਂ\s*ਸਾਲ|نیا\s*سال/i.test(t)) return 'newyear';
  if (/rakhi|raksha\s*bandhan|रक्षाबंधन|राखी|রাখী|ரக்ஷா|రక్షా|રક્ષાબંધન|ರಕ್ಷಾ|രക്ഷാബന്ധൻ|ਰੱਖੜੀ|رکشا/i.test(t)) return 'rakhi';
  if (/independence\s*day|स्वतंत्रता\s*दिवस|स्वातंत्र्य\s*दिन|স্বাধীনতা|சுதந்திர|స్వాతంత్ర్య|સ્વાતંત્ર્ય|ಸ್ವಾತಂತ್ರ್ಯ|സ്വാതന്ത്ര്യ|ਆਜ਼ਾਦੀ|آزادی/i.test(t)) return 'independence';
  if (/grand\s*opening|शुभारंभ|उद्घाटन|উদ্বোধন|திறப்பு|ఓపెనింగ్|શુભારંભ|ಉದ್ಘಾಟನೆ|ഓപ്പണിംഗ്|ਉਦਘਾਟਨ|افتتاح/i.test(t)) return 'grandopening';
  if (/birthday|जन्मदिन|वाढदिवस|জন্মদিন|பிறந்தநாள்|పుట్టినరోజు|જન્મદિવસ|ಹುಟ್ಟುಹಬ್ಬ|ജന്മദിനം|ਜਨਮਦਿਨ|سالگرہ/i.test(t)) return 'birthday';
  if (/wedding|शादी|लग्न|विवाह|বিবাহ|திருமணம்|వివాహ|લગ્ન|ಮದುವೆ|വിവാഹം|ਵਿਆਹ|شادی/i.test(t)) return 'wedding';
  return 'none';
}

function buildFallbackHeadlines(
  input: GenerateBannerInput,
  occasion: OccasionKey,
  lang: AppLanguage,
  headlineHint?: string,
  zeroInputGreeting?: boolean
): [string, string] {
  const libLang = toLibraryLang(lang);
  const title = getLibraryOccasionTitle(
    occasion,
    input.category,
    libLang,
    headlineHint
  );
  const greeting = getLibraryGreeting(occasion, input.category, libLang);

  if (zeroInputGreeting && title.toLowerCase() === greeting.toLowerCase()) {
    return [greeting, greeting];
  }

  return [title, greeting];
}

export function buildLocalVariantsFallback(
  input: GenerateBannerInput,
  options?: Pick<
    GenerateBannerOptions,
    'occasionHint' | 'zeroInputGreeting' | 'selectedProducts' | 'headlineHint'
  >
): [BannerVariantSpec, BannerVariantSpec] {
  const lang = resolveAppLanguage(input.language);
  const libLang = toLibraryLang(lang);
  const rawText = input.requirement.trim().replace(/\s+/g, ' ');

  const explicitOccasion: OccasionKey =
    options?.occasionHint && OCCASION_KEYS.includes(options.occasionHint)
      ? options.occasionHint
      : 'none';
  const occasion: OccasionKey =
    explicitOccasion !== 'none' ? explicitOccasion : inferOccasionFromText(rawText);

  const [occTitle, greeting] = buildFallbackHeadlines(
    input,
    occasion,
    lang,
    options?.headlineHint,
    options?.zeroInputGreeting
  );

  const rawOffer = options?.zeroInputGreeting
    ? ''
    : extractOfferFromText(rawText, libLang);

  const products = options?.zeroInputGreeting ? [] : options?.selectedProducts;
  const offerText = formatLibraryOfferBadge(rawOffer, products, libLang);

  const sub0 =
    greeting.toLowerCase() !== occTitle.toLowerCase() ? greeting : '';
  const sub1 =
    occTitle.toLowerCase() !== greeting.toLowerCase() ? occTitle : '';

  const v1: BannerVariantSpec = {
    headline: occTitle,
    subline: sub0,
    offer: offerText,
    cta: getLibraryCta(libLang, 0),
    occasion,
    mentions: [],
    style: 'split',
    tone: 'bold',
  };

  const v2: BannerVariantSpec = {
    headline: greeting,
    subline: sub1,
    offer: offerText,
    cta: getLibraryCta(libLang, 1),
    occasion,
    mentions: [],
    style: 'centered_stack',
    tone: 'clean',
  };

  return [v1, v2];
}

function normalizeOccasion(raw: unknown, fallback: OccasionKey): OccasionKey {
  if (typeof raw === 'string') {
    const cleaned = raw.trim().toLowerCase() as OccasionKey;
    if (OCCASION_KEYS.includes(cleaned)) return cleaned;
  }
  return fallback;
}

function normalizeMentions(raw: unknown): BannerMention[] {
  if (!Array.isArray(raw)) return [];
  const out: BannerMention[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const cleaned = item.trim().toLowerCase() as BannerMention;
    if (BANNER_MENTION_KEYS.includes(cleaned) && !out.includes(cleaned)) {
      out.push(cleaned);
    }
  }
  return out;
}

function isAllowedGeminiExtraSubline(
  candidate: string,
  headline: string,
  offer: string,
  userRequirement: string
): boolean {
  const trimmed = (candidate || '').trim();
  if (!trimmed) return false;
  if (findBannedWordMatches(trimmed).length > 0) return false;
  if (containsUnsupportedClaim(trimmed, userRequirement)) return false;
  if (isSublineDuplicating(trimmed, headline, offer)) return false;
  return true;
}

function normalizeVariant(
  raw: unknown,
  input: GenerateBannerInput,
  variantIndex: 0 | 1,
  lang: AppLanguage,
  options?: Pick<
    GenerateBannerOptions,
    'occasionHint' | 'zeroInputGreeting' | 'selectedProducts' | 'headlineHint' | 'hasMoreInfo'
  >
): BannerVariantSpec | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const explicitOccasion =
    options?.occasionHint && options.occasionHint !== 'none'
      ? options.occasionHint
      : 'none';
  const occasion =
    explicitOccasion !== 'none'
      ? explicitOccasion
      : normalizeOccasion(obj.occasion, inferOccasionFromText(input.requirement));

  const libPair = buildLocalVariantsFallback(input, {
    occasionHint: occasion,
    zeroInputGreeting: options?.zeroInputGreeting,
    selectedProducts: options?.selectedProducts,
    headlineHint: options?.headlineHint,
  });
  const librarySpec = libPair[variantIndex];

  // Use Gemini output ONLY for optional extra subline when user typed "More info" (sayMore),
  // otherwise always use pure textLibrary headline, subline, offer, and CTA.
  let finalSubline = librarySpec.subline;
  if (
    options?.hasMoreInfo &&
    variantIndex === 0 &&
    typeof obj.subline === 'string' &&
    isAllowedGeminiExtraSubline(
      obj.subline,
      librarySpec.headline,
      librarySpec.offer,
      input.requirement
    )
  ) {
    finalSubline = obj.subline.trim();
  }

  return {
    headline: librarySpec.headline,
    subline: finalSubline,
    offer: librarySpec.offer,
    cta: librarySpec.cta,
    occasion,
    mentions: normalizeMentions(obj.mentions),
    style:
      typeof obj.style === 'string' && obj.style.trim()
        ? obj.style.trim()
        : librarySpec.style,
    tone:
      typeof obj.tone === 'string' && obj.tone.trim()
        ? obj.tone.trim()
        : librarySpec.tone,
  };
}

async function isQuotaExceededResponse(error: unknown, data: unknown): Promise<boolean> {
  if (data && typeof data === 'object') {
    const d = data as Record<string, unknown>;
    if (d.error === 'quota_exceeded' || d.code === 'quota_exceeded') {
      return true;
    }
  }
  if (!error || typeof error !== 'object') return false;
  const err = error as { message?: string; context?: unknown };
  if (typeof err.message === 'string' && err.message.toLowerCase().includes('quota_exceeded')) {
    return true;
  }
  const ctx = err.context as { clone?: () => Response; json?: () => Promise<unknown> } | undefined;
  if (ctx && typeof ctx.clone === 'function') {
    try {
      const json = (await ctx.clone().json()) as Record<string, unknown> | null;
      if (json?.error === 'quota_exceeded' || json?.code === 'quota_exceeded') {
        return true;
      }
    } catch {
      // ignore non-JSON body
    }
  } else if (ctx && typeof ctx.json === 'function') {
    try {
      const json = (await ctx.json()) as Record<string, unknown> | null;
      if (json?.error === 'quota_exceeded' || json?.code === 'quota_exceeded') {
        return true;
      }
    } catch {
      // ignore
    }
  }
  return false;
}

/**
 * Generates 2 banner copy variants using the Supabase Edge Function `generate-banner`.
 * Sends ONLY { requirement, category, language } (never shop PII or logo).
 * Edge Function returns per variant: headline, subline, offer, cta, occasion, mentions.
 * Falls back locally with occasion from the chosen chip (else "none") and mentions [].
 */
export async function generateBannerVariants(
  input: GenerateBannerInput,
  options?: GenerateBannerOptions
): Promise<GenerateBannerResult> {
  const payload: GenerateBannerInput = {
    requirement: input.requirement.trim(),
    category: input.category,
    language: input.language,
  };

  const localFallback = buildLocalVariantsFallback(payload, {
    occasionHint: options?.occasionHint,
    zeroInputGreeting: options?.zeroInputGreeting,
    selectedProducts: options?.selectedProducts,
    headlineHint: options?.headlineHint,
  });

  if (options?.demoMode || !isSupabaseConfigured || !supabase) {
    return { variants: localFallback, source: 'fallback' };
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { variants: localFallback, source: 'fallback' };
  }

  let timeoutId: number | undefined;

  try {
    const invokePromise = supabase.functions.invoke('generate-banner', {
      body: payload,
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = window.setTimeout(() => {
        reject(new Error('generate_banner_timeout'));
      }, GEMINI_TIMEOUT_MS);
    });

    const { data, error } = await Promise.race([invokePromise, timeoutPromise]);

    if (timeoutId !== undefined) window.clearTimeout(timeoutId);

    if (await isQuotaExceededResponse(error, data)) {
      return {
        variants: localFallback,
        source: 'fallback',
        quotaExceeded: true,
      };
    }

    if (error || !data || typeof data !== 'object') {
      return { variants: localFallback, source: 'fallback' };
    }

    const rawVariants = (data as { variants?: unknown }).variants;
    if (!Array.isArray(rawVariants) || rawVariants.length < 2) {
      return { variants: localFallback, source: 'fallback' };
    }

    const resolvedLang = resolveAppLanguage(input.language);
    const v0 = normalizeVariant(
      rawVariants[0],
      payload,
      0,
      resolvedLang,
      options
    );
    const v1 = normalizeVariant(
      rawVariants[1],
      payload,
      1,
      resolvedLang,
      options
    );

    if (!v0 || !v1) {
      return { variants: localFallback, source: 'fallback' };
    }

    return {
      variants: [v0, v1],
      source: 'gemini',
    };
  } catch {
    if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    return { variants: localFallback, source: 'fallback' };
  }
}

function getMotifForCategory(
  category: BannerCategory,
  isAlt: boolean
): BannerDesign['motif'] {
  if (category === 'festivals' || category === 'grand_opening') {
    return isAlt ? 'lotus' : 'diya';
  }
  if (
    category === 'discounts' ||
    category === 'special_offers' ||
    category === 'combo_offer' ||
    category === 'clearance_sale'
  ) {
    return isAlt ? 'burst' : 'tag';
  }
  if (category === 'new_arrivals') return isAlt ? 'sparkles' : 'arch';
  return isAlt ? 'arch' : 'sparkles';
}

/**
 * Combines Gemini/fallback copy variants with strictly trusted facts from ShopProfile & BannerDraft.
 * Produces 2 structurally distinct layouts: Variant A ("split") and Variant B ("centered stack").
 */
export function assembleBannerPair(
  variants: [BannerVariantSpec, BannerVariantSpec],
  draft: BannerDraft,
  profile: ShopProfile
): [BannerDesign, BannerDesign] {
  const batchId = `batch-${Date.now()}`;
  const createdAt = new Date().toISOString();
  const baseColor = profile.brandColor || '#1E4FD8';

  const resolvedLang = resolveBannerLanguage(draft.language, 'en');
  const activeProducts = draft.zeroInputGreeting ? [] : draft.selectedProducts || [];
  const fallbackSpecs = buildLocalVariantsFallback(
    {
      requirement: draft.requirement,
      category:
        draft.category === 'other' && draft.customCategory?.trim()
          ? draft.customCategory.trim()
          : draft.category,
      language: resolvedLang,
    },
    {
      occasionHint: draft.occasion,
      zeroInputGreeting: draft.zeroInputGreeting,
      selectedProducts: activeProducts,
      headlineHint: draft.headlineHint || draft.festivalName,
    }
  );

  const buildOne = (
    spec: BannerVariantSpec,
    idx: number
  ): BannerDesign => {
    const isSplit = idx === 0;
    const fb = fallbackSpecs[idx] || fallbackSpecs[0];
    const occasion = spec.occasion || draft.occasion || 'none';
    const rawOffer = draft.zeroInputGreeting ? '' : fb.offer || spec.offer;
    const formattedOffer = formatLibraryOfferBadge(
      rawOffer,
      activeProducts,
      resolvedLang
    );

    const candidateHeadline = collapseDuplicateSaleWords(spec.headline || fb.headline);
    const badHead = isInvalidOrProductHeadline(
      candidateHeadline,
      formattedOffer,
      activeProducts
    );
    const safeHeadline = badHead ? fb.headline : candidateHeadline;

    const cleanSub =
      badHead || !spec.subline
        ? fb.subline
        : containsUnsupportedClaim(spec.subline, draft.requirement) ||
          findBannedWordMatches(spec.subline).length > 0 ||
          isSublineDuplicating(spec.subline, safeHeadline, formattedOffer)
        ? fb.subline
        : spec.subline;

    return {
      id: `${batchId}-${idx === 0 ? 'a' : 'b'}`,
      batchId,
      variant: isSplit ? 'festive' : 'editorial',
      variantLabel: isSplit ? 'Split Focus' : 'Centered Stack',
      occasion,
      mentions: spec.mentions || [],
      shopCategory: profile.category,
      style: isSplit ? 'split' : 'centered_stack',
      tone: spec.tone || (isSplit ? 'bold' : 'clean'),
      headline: safeHeadline,
      subheadline: cleanSub,
      offerBadge: formattedOffer,
      priceText: '',
      ctaText: getLibraryCta(resolvedLang, idx === 0 ? 0 : 1),
      category: draft.category,
      customCategory:
        draft.category === 'other' ? draft.customCategory?.trim() : undefined,
      size: draft.size,
      customSize: draft.size === 'other' ? draft.customSize?.trim() : undefined,
      language: draft.language,
      customLanguage:
        draft.language === 'other' ? draft.customLanguage?.trim() : undefined,
      primaryColor: baseColor,
      accentColor: isSplit ? '#FF8A00' : baseColor,
      themeStyle: isSplit ? 'dark' : 'light',
      productPhotoUrl: draft.productPhotoUrl,
      shopName: profile.shopName,
      shopLogoUrl: profile.logoUrl,
      contactNumber: profile.contactNumber,
      address: profile.address,
      tagline: profile.tagline,
      requirement: draft.requirement,
      selectedProducts: activeProducts,
      createdAt,
      downloaded: false,
      motif: getMotifForCategory(draft.category, idx === 1),
    };
  };

  return [buildOne(variants[0], 0), buildOne(variants[1], 1)];
}

export function resolveBannerLanguage(
  choice: BannerLanguageChoice | string,
  fallbackLang: AppLanguage = 'en'
): AppLanguage {
  if (LANGUAGE_OPTIONS.some((o) => o.code === choice)) {
    return choice as AppLanguage;
  }
  return fallbackLang;
}
