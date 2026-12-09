import {
  AppLanguage,
  BannerCategory,
  BannerLanguageChoice,
  BannerSize,
  ShopCategory,
} from '../types';
import en from './en';
import hi from './hi';
import mr from './mr';
import bn from './bn';
import ta from './ta';
import te from './te';
import gu from './gu';
import kn from './kn';
import ml from './ml';
import pa from './pa';
import ur from './ur';

export interface LanguageOption {
  code: AppLanguage;
  label: string;
  native: string;
  locale: string;
  rtl?: boolean;
  fontFamily: string;
  fontUrl: string | null;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'en',
    label: 'English',
    native: 'English',
    locale: 'en-IN',
    fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontUrl: null,
  },
  {
    code: 'hi',
    label: 'Hindi',
    native: 'हिन्दी',
    locale: 'hi-IN',
    fontFamily: '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif',
    fontUrl: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap',
  },
  {
    code: 'mr',
    label: 'Marathi',
    native: 'मराठी',
    locale: 'mr-IN',
    fontFamily: '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif',
    fontUrl: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap',
  },
  {
    code: 'bn',
    label: 'Bengali',
    native: 'বাংলা',
    locale: 'bn-IN',
    fontFamily: '"Noto Sans Bengali", "Plus Jakarta Sans", sans-serif',
    fontUrl: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap',
  },
  {
    code: 'ta',
    label: 'Tamil',
    native: 'தமிழ்',
    locale: 'ta-IN',
    fontFamily: '"Noto Sans Tamil", "Plus Jakarta Sans", sans-serif',
    fontUrl: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Tamil:wght@400;500;600;700&display=swap',
  },
  {
    code: 'te',
    label: 'Telugu',
    native: 'తెలుగు',
    locale: 'te-IN',
    fontFamily: '"Noto Sans Telugu", "Plus Jakarta Sans", sans-serif',
    fontUrl: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@400;500;600;700&display=swap',
  },
  {
    code: 'gu',
    label: 'Gujarati',
    native: 'ગુજરાતી',
    locale: 'gu-IN',
    fontFamily: '"Noto Sans Gujarati", "Plus Jakarta Sans", sans-serif',
    fontUrl: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;500;600;700&display=swap',
  },
  {
    code: 'kn',
    label: 'Kannada',
    native: 'ಕನ್ನಡ',
    locale: 'kn-IN',
    fontFamily: '"Noto Sans Kannada", "Plus Jakarta Sans", sans-serif',
    fontUrl: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Kannada:wght@400;500;600;700&display=swap',
  },
  {
    code: 'ml',
    label: 'Malayalam',
    native: 'മലയാളം',
    locale: 'ml-IN',
    fontFamily: '"Noto Sans Malayalam", "Plus Jakarta Sans", sans-serif',
    fontUrl: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Malayalam:wght@400;500;600;700&display=swap',
  },
  {
    code: 'pa',
    label: 'Punjabi',
    native: 'ਪੰਜਾਬੀ',
    locale: 'pa-IN',
    fontFamily: '"Noto Sans Gurmukhi", "Plus Jakarta Sans", sans-serif',
    fontUrl: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Gurmukhi:wght@400;500;600;700&display=swap',
  },
  {
    code: 'ur',
    label: 'Urdu',
    native: 'اردو',
    locale: 'ur-IN',
    rtl: true,
    fontFamily: '"Noto Nastaliq Urdu", "Plus Jakarta Sans", sans-serif',
    fontUrl: 'https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;500;600;700&display=swap',
  },
];

type TranslationDict = Record<string, string>;

const DICTS: Record<AppLanguage, TranslationDict> = {
  en,
  hi,
  mr,
  bn,
  ta,
  te,
  gu,
  kn,
  ml,
  pa,
  ur,
};

export function getLanguageMeta(lang: AppLanguage): LanguageOption {
  return LANGUAGE_OPTIONS.find((o) => o.code === lang) || LANGUAGE_OPTIONS[0];
}

export function isRtlLanguage(lang: AppLanguage): boolean {
  return Boolean(getLanguageMeta(lang).rtl);
}

/**
 * Locale tag forcing Latin digits (-u-nu-latn) by default per spec.
 */
export function getLocaleWithLatinDigits(lang: AppLanguage): string {
  const base = getLanguageMeta(lang).locale;
  return `${base}-u-nu-latn`;
}

export function formatLocalizedDate(
  dateInput: Date | string,
  lang: AppLanguage,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }
): string {
  try {
    const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    return new Intl.DateTimeFormat(getLocaleWithLatinDigits(lang), options).format(d);
  } catch {
    return '';
  }
}

export function formatLocalizedNumber(value: number, lang: AppLanguage): string {
  try {
    return new Intl.NumberFormat(getLocaleWithLatinDigits(lang)).format(value);
  } catch {
    return String(value);
  }
}

export function translate(lang: AppLanguage, key: string): string {
  return DICTS[lang]?.[key] ?? en[key] ?? key;
}

export function getShopCategoryLabel(
  lang: AppLanguage,
  category: ShopCategory,
  customCategory?: string
): string {
  if (category === 'Other' && customCategory?.trim()) {
    return customCategory.trim();
  }
  return translate(lang, `shopCat.${category}`);
}

export function getBannerCategoryLabel(
  lang: AppLanguage,
  category: BannerCategory,
  customCategory?: string
): string {
  if (category === 'other' && customCategory?.trim()) {
    return customCategory.trim();
  }
  return translate(lang, `bannerCat.${category}`);
}

export function getBannerSizeLabel(
  lang: AppLanguage,
  size: BannerSize,
  customSize?: string
): string {
  if (size === 'other' && customSize?.trim()) {
    return customSize.trim();
  }
  return translate(lang, `size.${size}`);
}

export function getBannerLanguageLabel(
  uiLang: AppLanguage,
  choice: BannerLanguageChoice,
  customLanguage?: string
): string {
  if (choice === 'other') {
    return customLanguage?.trim() || translate(uiLang, 'langOther');
  }
  return getLanguageMeta(choice).native;
}
