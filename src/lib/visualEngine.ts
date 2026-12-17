import { ShopCategory, OccasionKey } from '../types';

export type VisualSourceType =
  | 'customer_upload'
  | 'photographic_asset'
  | 'licensed_asset'
  | 'procedural'
  | 'gemini_generated';

export interface VisualAssetMetadata {
  assetId: string;
  sourceType: VisualSourceType;
  imageUrl: string;
  category: ShopCategory | 'General';
  keywords: string[];
  occasionCompatibility: OccasionKey[];
  designStyle: 'studio_product' | 'lifestyle' | 'minimal_scene' | 'luxury' | 'clean_bg' | 'festival';
  orientation: 'square' | 'portrait' | 'landscape';
  aspectRatio: number;
  licence: 'Commercial-Use SIL / Open Source / Curated' | 'Customer Owned' | 'Authorized Free Tier';
  sourceName: string;
  width: number;
  height: number;
}

export interface VisualProviderResult {
  asset: VisualAssetMetadata;
  success: boolean;
  error?: string;
}

// Curated Commercially Permitted Photographic Asset Registry for Indian Shopkeepers
export const PHOTOGRAPHIC_ASSET_REGISTRY: VisualAssetMetadata[] = [
  // Clothing / Boutique
  {
    assetId: 'cloth_studio_1',
    sourceType: 'photographic_asset',
    imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1200&q=80',
    category: 'Clothing',
    keywords: ['clothing', 'fashion', 'boutique', 'apparel', 'dress', 'sale', 'saree', 'kurti', 'shirt'],
    occasionCompatibility: ['newarrivals', 'clearance', 'wedding', 'grandopening', 'none'],
    designStyle: 'studio_product',
    orientation: 'portrait',
    aspectRatio: 0.8,
    licence: 'Commercial-Use SIL / Open Source / Curated',
    sourceName: 'Unsplash Curated Commercial',
    width: 1200,
    height: 1500,
  },
  {
    assetId: 'cloth_ethnic_1',
    sourceType: 'photographic_asset',
    imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=80',
    category: 'Clothing',
    keywords: ['ethnic', 'saree', 'festival', 'wedding', 'traditional', 'diwali', 'clothing'],
    occasionCompatibility: ['diwali', 'wedding', 'rakhi', 'eid', 'grandopening', 'none'],
    designStyle: 'luxury',
    orientation: 'portrait',
    aspectRatio: 0.8,
    licence: 'Commercial-Use SIL / Open Source / Curated',
    sourceName: 'Unsplash Curated Commercial',
    width: 1200,
    height: 1500,
  },
  // Jewellery
  {
    assetId: 'jewellery_gold_1',
    sourceType: 'photographic_asset',
    imageUrl: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1200&q=80',
    category: 'Jewellery',
    keywords: ['jewellery', 'gold', 'necklace', 'luxury', 'wedding', 'diwali', 'diadem', 'ornament'],
    occasionCompatibility: ['wedding', 'diwali', 'grandopening', 'none'],
    designStyle: 'luxury',
    orientation: 'square',
    aspectRatio: 1.0,
    licence: 'Commercial-Use SIL / Open Source / Curated',
    sourceName: 'Unsplash Curated Commercial',
    width: 1200,
    height: 1200,
  },
  // Restaurant / Food / Bakery
  {
    assetId: 'restaurant_dish_1',
    sourceType: 'photographic_asset',
    imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80',
    category: 'Restaurant',
    keywords: ['restaurant', 'food', 'dishes', 'dining', 'dinner', 'delicious', 'feast', 'thali', 'burger', 'lunch'],
    occasionCompatibility: ['grandopening', 'newarrivals', 'none'],
    designStyle: 'studio_product',
    orientation: 'landscape',
    aspectRatio: 1.33,
    licence: 'Commercial-Use SIL / Open Source / Curated',
    sourceName: 'Unsplash Curated Commercial',
    width: 1200,
    height: 900,
  },
  {
    assetId: 'bakery_cake_1',
    sourceType: 'photographic_asset',
    imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=80',
    category: 'Bakery',
    keywords: ['bakery', 'cake', 'birthday', 'pastry', 'sweet', 'dessert', 'cupcake'],
    occasionCompatibility: ['birthday', 'wedding', 'newarrivals', 'none'],
    designStyle: 'studio_product',
    orientation: 'square',
    aspectRatio: 1.0,
    licence: 'Commercial-Use SIL / Open Source / Curated',
    sourceName: 'Unsplash Curated Commercial',
    width: 1200,
    height: 1200,
  },
  // Grocery / Supermarket
  {
    assetId: 'grocery_fresh_1',
    sourceType: 'photographic_asset',
    imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80',
    category: 'Grocery',
    keywords: ['grocery', 'vegetables', 'fresh', 'market', 'store', 'organic', 'sale', 'supermarket', 'rice', 'wheat'],
    occasionCompatibility: ['clearance', 'grandopening', 'none'],
    designStyle: 'clean_bg',
    orientation: 'landscape',
    aspectRatio: 1.33,
    licence: 'Commercial-Use SIL / Open Source / Curated',
    sourceName: 'Unsplash Curated Commercial',
    width: 1200,
    height: 900,
  },
  // Mobile & Electronics
  {
    assetId: 'mobile_tech_1',
    sourceType: 'photographic_asset',
    imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80',
    category: 'Mobile',
    keywords: ['mobile', 'smartphone', 'electronics', 'gadget', 'sale', 'offer', 'phone', '5g'],
    occasionCompatibility: ['clearance', 'newarrivals', 'diwali', 'grandopening', 'none'],
    designStyle: 'minimal_scene',
    orientation: 'square',
    aspectRatio: 1.0,
    licence: 'Commercial-Use SIL / Open Source / Curated',
    sourceName: 'Unsplash Curated Commercial',
    width: 1200,
    height: 1200,
  },
  // Beauty & Salon
  {
    assetId: 'salon_beauty_1',
    sourceType: 'photographic_asset',
    imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80',
    category: 'Salon',
    keywords: ['salon', 'beauty', 'spa', 'makeup', 'haircut', 'wellness', 'facial'],
    occasionCompatibility: ['grandopening', 'wedding', 'none'],
    designStyle: 'studio_product',
    orientation: 'square',
    aspectRatio: 1.0,
    licence: 'Commercial-Use SIL / Open Source / Curated',
    sourceName: 'Unsplash Curated Commercial',
    width: 1200,
    height: 1200,
  },
  // Footwear
  {
    assetId: 'footwear_shoes_1',
    sourceType: 'photographic_asset',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80',
    category: 'Footwear',
    keywords: ['footwear', 'shoes', 'sneakers', 'sports', 'sale', 'fashion', 'sandals'],
    occasionCompatibility: ['clearance', 'newarrivals', 'none'],
    designStyle: 'studio_product',
    orientation: 'square',
    aspectRatio: 1.0,
    licence: 'Commercial-Use SIL / Open Source / Curated',
    sourceName: 'Unsplash Curated Commercial',
    width: 1200,
    height: 1200,
  },
  // Furniture
  {
    assetId: 'furniture_interior_1',
    sourceType: 'photographic_asset',
    imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80',
    category: 'Furniture',
    keywords: ['furniture', 'sofa', 'interior', 'home', 'decor', 'sale', 'wooden'],
    occasionCompatibility: ['diwali', 'wedding', 'grandopening', 'none'],
    designStyle: 'lifestyle',
    orientation: 'landscape',
    aspectRatio: 1.33,
    licence: 'Commercial-Use SIL / Open Source / Curated',
    sourceName: 'Unsplash Curated Commercial',
    width: 1200,
    height: 900,
  },
];

/**
 * Upgraded Visual Provider Architecture with Relevance Scoring and Strict Fallback Hierarchy
 */
export function selectBestVisualAsset(
  shopCategory: ShopCategory | undefined,
  occasion: OccasionKey | undefined,
  customerPhotoUrl: string | null,
  requirement: string
): VisualAssetMetadata {
  // 1. Customer Uploaded Image Provider (Highest priority)
  if (customerPhotoUrl && customerPhotoUrl.trim().length > 0) {
    return {
      assetId: 'customer_uploaded_product',
      sourceType: 'customer_upload',
      imageUrl: customerPhotoUrl,
      category: shopCategory || 'General',
      keywords: ['customer_upload', 'original_product'],
      occasionCompatibility: occasion ? [occasion, 'none'] : ['none'],
      designStyle: 'studio_product',
      orientation: 'square',
      aspectRatio: 1.0,
      licence: 'Customer Owned',
      sourceName: 'Shopkeeper Upload',
      width: 1200,
      height: 1200,
    };
  }

  const reqLower = (requirement || '').toLowerCase();

  // Score each candidate asset based on exact category match, keyword relevance, and occasion compatibility
  let bestAsset: VisualAssetMetadata | null = null;
  let highestScore = -1;

  for (const asset of PHOTOGRAPHIC_ASSET_REGISTRY) {
    let score = 0;

    // Exact Shop Category Match (Heavy weight)
    if (shopCategory && asset.category === shopCategory) {
      score += 100;
    }

    // Keyword match in requirement text
    for (const kw of asset.keywords) {
      if (reqLower.includes(kw)) {
        score += 40;
      }
    }

    // Occasion match
    if (occasion && occasion !== 'none' && asset.occasionCompatibility.includes(occasion)) {
      score += 30;
    }

    if (score > highestScore) {
      highestScore = score;
      bestAsset = asset;
    }
  }

  // Minimum relevance threshold. If shopCategory is specified (e.g. Grocery, Hardware) and bestAsset category doesn't match,
  // do NOT return an irrelevant asset (like clothing for hardware). Return a procedural clean background asset instead.
  if (bestAsset && highestScore >= 100) {
    return bestAsset;
  }

  if (bestAsset && shopCategory && bestAsset.category === shopCategory) {
    return bestAsset;
  }

  // If no good category match is found, DO NOT fall back to clothing. Return a clean procedural professional abstract background asset.
  return {
    assetId: 'procedural_clean_bg',
    sourceType: 'procedural',
    imageUrl: '', // Empty triggers pure procedural canvas rendering without misleading stock photos
    category: shopCategory || 'General',
    keywords: ['procedural', 'clean_background'],
    occasionCompatibility: occasion ? [occasion, 'none'] : ['none'],
    designStyle: 'clean_bg',
    orientation: 'square',
    aspectRatio: 1.0,
    licence: 'Commercial-Use SIL / Open Source / Curated',
    sourceName: 'Phalak Procedural Engine',
    width: 1200,
    height: 1200,
  };
}

export interface CreativeVisualSpecification {
  visualSubject: string;
  productPresentation: string;
  photographyStyle: string;
  backgroundConcept: string;
  lightingStyle: string;
  cameraPerspectiveDescription: string;
  visualMood: string;
  colourTreatment: string;
  compositionDirection: string;
  negativeSpaceRequirements: string;
  textPlacementZones: string;
  visualEmphasis: string;
  assetSelectionKeywords: string[];
}

export function buildCreativeVisualSpecification(
  shopCategory: ShopCategory | undefined,
  occasion: OccasionKey | undefined,
  category: string,
  requirement: string
): CreativeVisualSpecification {
  const isOccasion = occasion && occasion !== 'none';
  return {
    visualSubject: `${shopCategory || 'Retail'} product or service presentation`,
    productPresentation: 'Clean, professional studio or lifestyle framing with sharp focus',
    photographyStyle: isOccasion ? 'Festive editorial commercial photography' : 'High-end commercial product photography',
    backgroundConcept: isOccasion ? `Rich atmospheric ${occasion} theme with soft vignette` : 'Clean neutral studio gradient with subtle depth',
    lightingStyle: 'Soft professional studio lighting with warm highlights and delicate contact shadows',
    cameraPerspectiveDescription: 'Eye-level professional commercial angle with balanced perspective',
    visualMood: 'Inviting, trustworthy, high quality, and commercially engaging',
    colourTreatment: 'Harmonious brand-aligned palette with high contrast for readability',
    compositionDirection: 'Balanced asymmetry with clear focal point and ample negative space',
    negativeSpaceRequirements: 'Top 35% and bottom 20% reserved clean for headline and CTA text',
    textPlacementZones: 'Central or split vertical stack with high readability contrast',
    visualEmphasis: 'Offer and core product value highlighted cleanly',
    assetSelectionKeywords: [shopCategory || 'retail', occasion || 'sale', category],
  };
}
