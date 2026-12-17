import { BannerCategory, BannerMention, OccasionKey, ShopCategory } from '../types';

export type DesignMotif =
  | BannerMention
  | 'rangoli'
  | 'color_splash'
  | 'crescent'
  | 'lantern'
  | 'tree'
  | 'snowflake'
  | 'star'
  | 'ribbon'
  | 'price_tag'
  | 'sparkle';

export interface DesignPalette {
  bg: string;
  accent: string;
  text: string;
}

export interface OccasionDesignRule {
  palette: DesignPalette;
  allowedMotifs: DesignMotif[];
  layout: 'split' | 'centered_stack';
}

export const OCCASION_KEYS: readonly OccasionKey[] = [
  'birthday',
  'diwali',
  'holi',
  'eid',
  'christmas',
  'newyear',
  'wedding',
  'grandopening',
  'clearance',
  'newarrivals',
  'independence',
  'rakhi',
  'none',
] as const;

export const BANNER_MENTION_KEYS: readonly BannerMention[] = [
  'cake',
  'balloon',
  'gift',
  'flower',
  'ring',
  'diya',
  'dumbbell',
  'smartphone',
  'scissors',
  'plate',
  'hanger',
  'rakhi',
  'tricolour',
] as const;

export const OCCASION_RULES: Record<Exclude<OccasionKey, 'none'>, OccasionDesignRule> = {
  birthday: {
    palette: { bg: '#FFF7EF', accent: '#E66B55', text: '#292524' },
    allowedMotifs: ['cake', 'balloon'],
    layout: 'centered_stack',
  },
  diwali: {
    palette: { bg: '#19233D', accent: '#F2BE55', text: '#FFF8E8' },
    allowedMotifs: ['diya', 'rangoli'],
    layout: 'split',
  },
  holi: {
    palette: { bg: '#FFF5FA', accent: '#E11D74', text: '#1F122B' },
    allowedMotifs: ['color_splash'],
    layout: 'centered_stack',
  },
  eid: {
    palette: { bg: '#0D3B2E', accent: '#F6EEDF', text: '#FFFDF7' },
    allowedMotifs: ['crescent', 'lantern'],
    layout: 'split',
  },
  christmas: {
    palette: { bg: '#133A27', accent: '#D62828', text: '#F8FAF7' },
    allowedMotifs: ['tree', 'snowflake'],
    layout: 'split',
  },
  newyear: {
    palette: { bg: '#0F1B3D', accent: '#CBD5E1', text: '#F8FAFC' },
    allowedMotifs: ['star'],
    layout: 'split',
  },
  wedding: {
    palette: { bg: '#FDF5F3', accent: '#C6923A', text: '#2B1D1A' },
    allowedMotifs: ['flower', 'ring'],
    layout: 'centered_stack',
  },
  grandopening: {
    palette: { bg: '#10214B', accent: '#EAB308', text: '#FFFFFF' },
    allowedMotifs: ['ribbon'],
    layout: 'split',
  },
  clearance: {
    palette: { bg: '#1F242B', accent: '#DC2626', text: '#FFFFFF' },
    allowedMotifs: ['price_tag'],
    layout: 'split',
  },
  newarrivals: {
    palette: { bg: '#F5EFE6', accent: '#18181B', text: '#18181B' },
    allowedMotifs: ['hanger', 'sparkle'],
    layout: 'centered_stack',
  },
  independence: {
    palette: { bg: '#FFFDF9', accent: '#FF7A00', text: '#0B5D1E' },
    allowedMotifs: ['tricolour'],
    layout: 'centered_stack',
  },
  rakhi: {
    palette: { bg: '#8C1D18', accent: '#F3C65F', text: '#FFF8EE' },
    allowedMotifs: ['rakhi', 'gift'],
    layout: 'split',
  },
};

const SHOP_CATEGORY_RULES: Partial<
  Record<ShopCategory, { palette: DesignPalette; allowedMotifs: DesignMotif[] }>
> = {
  Gym: {
    palette: { bg: '#171A1F', accent: '#B7F34A', text: '#F8FAFC' },
    allowedMotifs: ['dumbbell'],
  },
  Salon: {
    palette: { bg: '#FDF2F4', accent: '#C08497', text: '#2E1F27' },
    allowedMotifs: ['scissors', 'flower'],
  },
  Restaurant: {
    palette: { bg: '#FFF8EE', accent: '#B91C1C', text: '#3E2723' },
    allowedMotifs: ['plate'],
  },
  Bakery: {
    palette: { bg: '#FFF8EE', accent: '#B91C1C', text: '#3E2723' },
    allowedMotifs: ['cake', 'plate'],
  },
  Mobile: {
    palette: { bg: '#0E1B36', accent: '#06B6D4', text: '#F8FAFC' },
    allowedMotifs: ['smartphone'],
  },
  Clothing: {
    palette: { bg: '#F5EFE6', accent: '#7F1D1D', text: '#1C1917' },
    allowedMotifs: ['hanger'],
  },
  Tailor: {
    palette: { bg: '#F5EFE6', accent: '#7F1D1D', text: '#1C1917' },
    allowedMotifs: ['hanger', 'scissors'],
  },
  Jewellery: {
    palette: { bg: '#FDF5F3', accent: '#C6923A', text: '#2B1D1A' },
    allowedMotifs: ['ring', 'sparkle'],
  },
};

export function resolveDesignRule(
  occasion: OccasionKey | undefined,
  shopCategory: ShopCategory | undefined,
  brandColor: string
): OccasionDesignRule {
  if (occasion && occasion !== 'none' && OCCASION_RULES[occasion]) {
    return OCCASION_RULES[occasion];
  }

  if (shopCategory && SHOP_CATEGORY_RULES[shopCategory]) {
    const catRule = SHOP_CATEGORY_RULES[shopCategory]!;
    return {
      palette: catRule.palette,
      allowedMotifs: catRule.allowedMotifs,
      layout: 'split',
    };
  }

  return {
    palette: {
      bg: '#F8FAFC',
      accent: brandColor || '#1E4FD8',
      text: '#111827',
    },
    allowedMotifs: ['sparkle'],
    layout: 'split',
  };
}

/**
 * Enforces: max 2 decorative motifs, ONLY if in the occasion's allowed list
 * OR in the variant's mentions array.
 */
export function selectBannerMotifs(
  rule: OccasionDesignRule,
  mentions?: BannerMention[]
): DesignMotif[] {
  const result: DesignMotif[] = [];
  const addUnique = (m: DesignMotif) => {
    if (!result.includes(m) && result.length < 2) {
      result.push(m);
    }
  };

  const validMentions = (mentions || []).filter((m) =>
    BANNER_MENTION_KEYS.includes(m)
  );

  // Prefer mentions that also belong to the occasion's allowed list, then other mentions
  for (const m of validMentions) {
    if (rule.allowedMotifs.includes(m)) addUnique(m);
  }
  for (const m of validMentions) {
    addUnique(m);
  }
  for (const m of rule.allowedMotifs) {
    addUnique(m);
  }

  return result.slice(0, 2);
}

export function mapFestivalIdToOccasion(festivalId?: string): OccasionKey {
  const id = (festivalId || '').toLowerCase();
  if (id.includes('diwali') || id.includes('dhanteras') || id.includes('gudipadwa') || id.includes('navratri') || id.includes('dussehra') || id.includes('ganesh')) {
    return 'diwali';
  }
  if (id.includes('holi')) return 'holi';
  if (id.includes('eid')) return 'eid';
  if (id.includes('christmas')) return 'christmas';
  if (id.includes('newyear') || id.includes('new-year')) return 'newyear';
  if (id.includes('independence') || id.includes('republic') || id.includes('maharashtra')) {
    return 'independence';
  }
  if (id.includes('rakhi')) return 'rakhi';
  return 'diwali';
}

export function mapCategoryToFallbackOccasion(
  category: BannerCategory | string,
  requirementText?: string
): OccasionKey {
  const text = (requirementText || '').toLowerCase();
  if (/birthday|जन्मदिन|वाढदिवस/.test(text)) return 'birthday';
  if (/diwali|दिवाली|दिवाळी|deepavali/.test(text)) return 'diwali';
  if (/holi|होली|होळी/.test(text)) return 'holi';
  if (/eid|ईद|عید/.test(text)) return 'eid';
  if (/christmas|xmas|क्रिसमस|नाताळ/.test(text)) return 'christmas';
  if (/new\s*year|नया\s*साल|नवीन\s*वर्ष/.test(text)) return 'newyear';
  if (/wedding|शादी|लग्न|bridal/.test(text)) return 'wedding';
  if (/rakhi|raksha|राखी|रक्षाबंधन/.test(text)) return 'rakhi';
  if (/independence|republic|15\s*aug|26\s*jan|स्वातंत्र्य|स्वतंत्रता|प्रजासत्ताक|गणतंत्र/.test(text)) {
    return 'independence';
  }

  switch (category) {
    case 'grand_opening':
      return 'grandopening';
    case 'clearance_sale':
    case 'discounts':
      return 'clearance';
    case 'new_arrivals':
      return 'newarrivals';
    default:
      return 'none';
  }
}
