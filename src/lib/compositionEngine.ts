import { ShopCategory, OccasionKey, BannerSize } from '../types';

export type CompositionLayoutType =
  | 'full_bleed_hero'
  | 'product_hero_centered'
  | 'editorial_split'
  | 'premium_display'
  | 'lifestyle_ad'
  | 'minimal_photo'
  | 'festival_scene'
  | 'offer_focused'
  | 'asymmetric_pro';

export type ArtisticStyle =
  | 'luxury'
  | 'minimalist'
  | 'premium_editorial'
  | 'modern_commercial'
  | 'bold_promotional'
  | 'traditional_indian'
  | 'festival_elegance'
  | 'lifestyle'
  | 'product_showcase'
  | 'clean_retail';

export interface AdvancedCompositionSpec {
  layoutType: CompositionLayoutType;
  artisticStyle: ArtisticStyle;
  overlayOpacity: number;
  focalPoint: { x: number; y: number };
  lightingEffect: 'studio_spotlight' | 'soft_ambient' | 'dramatic_vignette' | 'clean_gradient';
  shadowStyle: 'soft_contact' | 'deep_drop' | 'floating_glow' | 'subtle';
  frameStyle: 'none' | 'gold_border' | 'clean_stroke' | 'rounded_card';
  textPlacementZone: 'top_heavy' | 'bottom_heavy' | 'split_vertical' | 'centered_card';
  palette: {
    bg: string;
    accent: string;
    text: string;
    cardBg: string;
    overlayGradient: [string, string];
  };
}

export function resolveAdvancedComposition(
  category: string,
  shopCategory: ShopCategory | undefined,
  occasion: OccasionKey | undefined,
  variantIndex: number,
  primaryColor: string
): AdvancedCompositionSpec {
  const isFestival = occasion && occasion !== 'none';
  const isVariantB = variantIndex === 1;

  // Artistic style assignment based on category / occasion / variant
  let artisticStyle: ArtisticStyle = 'modern_commercial';
  if (shopCategory === 'Jewellery' || shopCategory === 'Salon') {
    artisticStyle = isVariantB ? 'luxury' : 'premium_editorial';
  } else if (shopCategory === 'Restaurant' || shopCategory === 'Bakery') {
    artisticStyle = isVariantB ? 'lifestyle' : 'product_showcase';
  } else if (shopCategory === 'Clothing' || shopCategory === 'Tailor') {
    artisticStyle = isVariantB ? 'minimalist' : 'modern_commercial';
  } else if (isFestival) {
    artisticStyle = isVariantB ? 'festival_elegance' : 'traditional_indian';
  } else {
    artisticStyle = isVariantB ? 'bold_promotional' : 'clean_retail';
  }

  // Layout assignment ensuring meaningful diversity between Variant 1 and Variant 2
  let layoutType: CompositionLayoutType = 'editorial_split';
  if (isVariantB) {
    layoutType = isFestival ? 'festival_scene' : 'full_bleed_hero';
  } else {
    layoutType = shopCategory === 'Jewellery' || shopCategory === 'Clothing' ? 'premium_display' : 'product_hero_centered';
  }

  // Color palette & styling
  let accent = primaryColor || '#1E4FD8';
  let bg = '#0F172A';
  let text = '#F8FAFC';
  let cardBg = 'rgba(15, 23, 42, 0.85)';
  let overlayGradient: [string, string] = ['rgba(15, 23, 42, 0.2)', 'rgba(15, 23, 42, 0.85)'];

  if (artisticStyle === 'luxury') {
    bg = '#1C1917';
    accent = '#D4AF37';
    text = '#FAF7F2';
    cardBg = 'rgba(28, 25, 23, 0.9)';
    overlayGradient = ['rgba(28, 25, 23, 0.3)', 'rgba(28, 25, 23, 0.95)'];
  } else if (artisticStyle === 'minimalist') {
    bg = '#F8FAFC';
    accent = '#0F172A';
    text = '#0F172A';
    cardBg = 'rgba(255, 255, 255, 0.92)';
    overlayGradient = ['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.9)'];
  } else if (isFestival) {
    bg = '#1E1B4B';
    accent = '#F59E0B';
    text = '#FEF3C7';
    cardBg = 'rgba(30, 27, 75, 0.9)';
    overlayGradient = ['rgba(30, 27, 75, 0.3)', 'rgba(30, 27, 75, 0.9)'];
  }

  return {
    layoutType,
    artisticStyle,
    overlayOpacity: artisticStyle === 'minimalist' ? 0.3 : 0.65,
    focalPoint: { x: 540, y: 540 },
    lightingEffect: artisticStyle === 'luxury' ? 'studio_spotlight' : 'soft_ambient',
    shadowStyle: artisticStyle === 'luxury' ? 'deep_drop' : 'soft_contact',
    frameStyle: artisticStyle === 'luxury' ? 'gold_border' : artisticStyle === 'minimalist' ? 'clean_stroke' : 'none',
    textPlacementZone: isVariantB ? 'bottom_heavy' : 'top_heavy',
    palette: {
      bg,
      accent,
      text,
      cardBg,
      overlayGradient,
    },
  };
}

/**
 * Image-aware text positioning & contrast analyzer helper
 */
export function calculateTextPlacementBox(
  size: BannerSize,
  zone: 'top_heavy' | 'bottom_heavy' | 'split_vertical' | 'centered_card'
): { x: number; y: number; width: number; height: number } {
  const width = size === 'story' ? 1080 : size === 'whatsapp' ? 1080 : 1080;
  const height = size === 'story' ? 1920 : size === 'whatsapp' ? 1350 : 1080;

  if (zone === 'top_heavy') {
    return { x: 60, y: 60, width: width - 120, height: height * 0.45 };
  }
  if (zone === 'bottom_heavy') {
    return { x: 60, y: height * 0.52, width: width - 120, height: height * 0.42 };
  }
  if (zone === 'centered_card') {
    return { x: 80, y: height * 0.3, width: width - 160, height: height * 0.45 };
  }
  return { x: 60, y: 80, width: width - 120, height: height * 0.85 };
}
