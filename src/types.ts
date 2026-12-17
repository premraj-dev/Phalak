export type AppLanguage =
  | 'en'
  | 'hi'
  | 'mr'
  | 'bn'
  | 'ta'
  | 'te'
  | 'gu'
  | 'kn'
  | 'ml'
  | 'pa'
  | 'ur';

export type BannerLanguageChoice = AppLanguage | 'other';

export type ThemeMode = 'light' | 'dark';

export type ShopCategory =
  | 'Clothing'
  | 'Grocery'
  | 'Electronics'
  | 'Restaurant'
  | 'Salon'
  | 'Medical'
  | 'Jewellery'
  | 'Mobile'
  | 'Footwear'
  | 'Furniture'
  | 'Stationery'
  | 'Hardware'
  | 'Bakery'
  | 'Tailor'
  | 'Gym'
  | 'Education'
  | 'Other';

export type BannerCategory =
  | 'special_offers'
  | 'discounts'
  | 'new_arrivals'
  | 'festivals'
  | 'product_promotions'
  | 'general_announcements'
  | 'grand_opening'
  | 'combo_offer'
  | 'clearance_sale'
  | 'thank_you'
  | 'closing_notice'
  | 'other';

export type BannerSize = 'square' | 'story' | 'whatsapp' | 'other';

export type BannerVariant = 'editorial' | 'festive';

export type OccasionKey =
  | 'birthday'
  | 'diwali'
  | 'holi'
  | 'eid'
  | 'christmas'
  | 'newyear'
  | 'wedding'
  | 'grandopening'
  | 'clearance'
  | 'newarrivals'
  | 'independence'
  | 'rakhi'
  | 'none';

export type BannerMention =
  | 'cake'
  | 'balloon'
  | 'gift'
  | 'flower'
  | 'ring'
  | 'diya'
  | 'dumbbell'
  | 'smartphone'
  | 'scissors'
  | 'plate'
  | 'hanger'
  | 'rakhi'
  | 'tricolour';

export interface ShopProfile {
  shopName: string;
  category: ShopCategory;
  customCategory?: string;
  logoUrl: string | null;
  productPhotos: string[];
  brandColor: string;
  contactNumber: string;
  address: string;
  preferredLanguage: BannerLanguageChoice;
  customLanguage?: string;
  tagline: string;
}

export interface BannerDraft {
  requirement: string;
  productPhotoUrl: string | null;
  category: BannerCategory;
  customCategory?: string;
  language: BannerLanguageChoice;
  customLanguage?: string;
  size: BannerSize;
  customSize?: string;
  festivalName?: string;
  occasion?: OccasionKey;
  zeroInputGreeting?: boolean;
  selectedProducts?: string[];
  headlineHint?: string;
  hasMoreInfo?: boolean;
}

export interface BannerVariantSpec {
  headline: string;
  subline: string;
  offer: string;
  cta: string;
  occasion: OccasionKey;
  mentions: BannerMention[];
  style?: string;
  tone?: string;
}

export interface BannerDesign {
  id: string;
  batchId: string;
  variant: BannerVariant;
  variantLabel: string;
  occasion?: OccasionKey;
  mentions?: BannerMention[];
  shopCategory?: ShopCategory;
  style?: string;
  tone?: string;
  headline: string;
  subheadline: string;
  offerBadge: string;
  priceText: string;
  ctaText: string;
  category: BannerCategory;
  customCategory?: string;
  size: BannerSize;
  customSize?: string;
  language: BannerLanguageChoice;
  customLanguage?: string;
  primaryColor: string;
  accentColor: string;
  themeStyle: 'dark' | 'light' | 'warm' | 'vibrant';
  productPhotoUrl: string | null;
  shopName: string;
  shopLogoUrl: string | null;
  contactNumber: string;
  address: string;
  tagline: string;
  requirement: string;
  selectedProducts?: string[];
  createdAt: string; // ISO date string
  downloaded: boolean;
  motif: 'diya' | 'tag' | 'sparkles' | 'lotus' | 'burst' | 'arch';
  renderedPngUrl?: string;
  pngStorageUrl?: string;
  usedFallback?: boolean;
}

export type ProcessingOverride =
  | 'auto'
  | 'generating'
  | 'validating'
  | 'correcting'
  | 'failure'
  | 'quota_exceeded';

export type DevPresetId =
  | 'new_customer'
  | 'returning_customer'
  | 'empty_gallery'
  | 'generating'
  | 'validating'
  | 'correcting'
  | 'success'
  | 'generation_failure'
  | 'daily_limit_reached'
  | 'api_quota_exceeded'
  | 'free_trial_active'
  | 'free_trial_expired';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

export interface SubscriptionState {
  trialActive: boolean;
  trialDaysLeft: number;
  dailyLimit: number;
  downloadsUsedToday: number;
  lastDownloadDate: string; // YYYY-MM-DD
  downloadedBatchIds: Record<string, string>; // batchId -> downloaded bannerId
  apiQuotaExceeded: boolean;
}
