import { AppLanguage, BannerCategory, OccasionKey } from '../types';

export type LibraryLang = 'en' | 'hi' | 'mr';

export type LibraryOccasionKey =
  | OccasionKey
  | BannerCategory
  | 'discount'
  | 'special_offer';

/**
 * Resolves any app language to mr, hi, or en (all other languages fall back to en).
 */
export function toLibraryLang(lang: AppLanguage | string): LibraryLang {
  if (lang === 'mr' || lang === 'hi' || lang === 'en') {
    return lang;
  }
  return 'en';
}

export const OCCASION_TITLE: Record<string, Record<LibraryLang, string>> = {
  christmas: {
    en: 'Christmas Sale',
    mr: 'ख्रिसमस सेल',
    hi: 'क्रिसमस सेल',
  },
  diwali: {
    en: 'Diwali Sale',
    mr: 'दिवाळी सेल',
    hi: 'दिवाली सेल',
  },
  birthday: {
    en: 'Birthday Special',
    mr: 'वाढदिवस विशेष',
    hi: 'जन्मदिन विशेष',
  },
  holi: {
    en: 'Holi Sale',
    mr: 'होळी सेल',
    hi: 'होली सेल',
  },
  eid: {
    en: 'Eid Sale',
    mr: 'ईद सेल',
    hi: 'ईद सेल',
  },
  newyear: {
    en: 'New Year Sale',
    mr: 'नवीन वर्ष सेल',
    hi: 'नया साल सेल',
  },
  wedding: {
    en: 'Wedding Season',
    mr: 'लग्नसराई विशेष',
    hi: 'शुभ विवाह विशेष',
  },
  grandopening: {
    en: 'Grand Opening',
    mr: 'भव्य उद्घाटन',
    hi: 'भव्य शुभारंभ',
  },
  grand_opening: {
    en: 'Grand Opening',
    mr: 'भव्य उद्घाटन',
    hi: 'भव्य शुभारंभ',
  },
  clearance: {
    en: 'Clearance Sale',
    mr: 'क्लियरन्स सेल',
    hi: 'क्लियरेंस सेल',
  },
  clearance_sale: {
    en: 'Clearance Sale',
    mr: 'क्लियरन्स सेल',
    hi: 'क्लियरेंस सेल',
  },
  newarrivals: {
    en: 'New Arrivals',
    mr: 'नवीन कलेक्शन',
    hi: 'नया कलेक्शन',
  },
  new_arrivals: {
    en: 'New Arrivals',
    mr: 'नवीन कलेक्शन',
    hi: 'नया कलेक्शन',
  },
  independence: {
    en: 'Independence Day Sale',
    mr: 'स्वातंत्र्य दिन सेल',
    hi: 'स्वतंत्रता दिवस सेल',
  },
  rakhi: {
    en: 'Rakhi Sale',
    mr: 'राखी सेल',
    hi: 'राखी सेल',
  },
  discount: {
    en: 'Discount Sale',
    mr: 'डिस्काउंट सेल',
    hi: 'डिस्काउंट सेल',
  },
  discounts: {
    en: 'Discount Sale',
    mr: 'डिस्काउंट सेल',
    hi: 'डिस्काउंट सेल',
  },
  special_offer: {
    en: 'Special Offer',
    mr: 'खास ऑफर',
    hi: 'खास ऑफर',
  },
  special_offers: {
    en: 'Special Offer',
    mr: 'खास ऑफर',
    hi: 'खास ऑफर',
  },
  thank_you: {
    en: 'Thank You!',
    mr: 'मनःपूर्वक धन्यवाद!',
    hi: 'हार्दिक धन्यवाद!',
  },
  festivals: {
    en: 'Festive Sale',
    mr: 'सण विशेष सेल',
    hi: 'त्योहार सेल',
  },
  product_promotions: {
    en: 'Featured Collection',
    mr: 'खास कलेक्शन',
    hi: 'खास कलेक्शन',
  },
  combo_offer: {
    en: 'Combo Offer',
    mr: 'कॉम्बो ऑफर',
    hi: 'कॉम्बो ऑफर',
  },
  general_announcements: {
    en: 'Store Update',
    mr: 'दुकान सूचना',
    hi: 'दुकान सूचना',
  },
  closing_notice: {
    en: 'Store Schedule',
    mr: 'दुकान वेळेची सूचना',
    hi: 'समय सूचना',
  },
  other: {
    en: 'Special Offer',
    mr: 'खास ऑफर',
    hi: 'खास ऑफर',
  },
  none: {
    en: 'Special Offer',
    mr: 'खास ऑफर',
    hi: 'खास ऑफर',
  },
};

export const GREETING_TEXT: Record<string, Record<LibraryLang, string>> = {
  christmas: {
    en: 'Merry Christmas',
    mr: 'नाताळच्या शुभेच्छा',
    hi: 'मेरी क्रिसमस',
  },
  diwali: {
    en: 'Happy Diwali',
    mr: 'शुभ दिवाळी',
    hi: 'शुभ दीपावली',
  },
  birthday: {
    en: 'Happy Birthday',
    mr: 'जन्मदिनाच्या शुभेच्छा',
    hi: 'जन्मदिन की शुभकामनाएं',
  },
  holi: {
    en: 'Happy Holi',
    mr: 'होळीच्या शुभेच्छा',
    hi: 'होली की शुभकामनाएं',
  },
  eid: {
    en: 'Eid Mubarak',
    mr: 'ईद मुबारक',
    hi: 'ईद मुबारक',
  },
  newyear: {
    en: 'Happy New Year',
    mr: 'नवीन वर्षाच्या शुभेच्छा',
    hi: 'नव वर्ष की शुभकामनाएं',
  },
  wedding: {
    en: 'Wedding Collection',
    mr: 'लग्नसराई कलेक्शन',
    hi: 'वेडिंग कलेक्शन',
  },
  grandopening: {
    en: 'Welcome to Our Store',
    mr: 'आमच्या दुकानात स्वागत',
    hi: 'हमारी दुकान में स्वागत है',
  },
  grand_opening: {
    en: 'Welcome to Our Store',
    mr: 'आमच्या दुकानात स्वागत',
    hi: 'हमारी दुकान में स्वागत है',
  },
  clearance: {
    en: 'Storewide Savings',
    mr: 'दुकानातील खास बचत',
    hi: 'स्टोर की खास बचत',
  },
  clearance_sale: {
    en: 'Storewide Savings',
    mr: 'दुकानातील खास बचत',
    hi: 'स्टोर की खास बचत',
  },
  newarrivals: {
    en: 'Fresh Stock',
    mr: 'ताजे कलेक्शन',
    hi: 'ताज़ा स्टॉक',
  },
  new_arrivals: {
    en: 'Fresh Stock',
    mr: 'ताजे कलेक्शन',
    hi: 'ताज़ा स्टॉक',
  },
  independence: {
    en: 'Happy Independence Day',
    mr: 'स्वातंत्र्य दिनाच्या शुभेच्छा',
    hi: 'स्वतंत्रता दिवस की शुभकामनाएं',
  },
  rakhi: {
    en: 'Happy Raksha Bandhan',
    mr: 'रक्षाबंधनाच्या शुभेच्छा',
    hi: 'रक्षाबंधन की शुभकामनाएं',
  },
  discount: {
    en: 'Savings Across Store',
    mr: 'खास सवलत',
    hi: 'खास छूट',
  },
  discounts: {
    en: 'Savings Across Store',
    mr: 'खास सवलत',
    hi: 'खास छूट',
  },
  special_offer: {
    en: 'From Our Store',
    mr: 'आमच्या दुकानात',
    hi: 'हमारे स्टोर पर',
  },
  special_offers: {
    en: 'From Our Store',
    mr: 'आमच्या दुकानात',
    hi: 'हमारे स्टोर पर',
  },
  thank_you: {
    en: 'With Warm Regards',
    mr: 'आपला आभारी',
    hi: 'सप्रेम आभार',
  },
  festivals: {
    en: 'Festive Wishes',
    mr: 'सणासुदीच्या शुभेच्छा',
    hi: 'त्योहार की शुभकामनाएं',
  },
  product_promotions: {
    en: 'Store Showcase',
    mr: 'स्टोअर विशेष',
    hi: 'स्टोर विशेष',
  },
  combo_offer: {
    en: 'Value Together',
    mr: 'एकत्र खरेदीत फायदा',
    hi: 'साथ में बचत',
  },
  general_announcements: {
    en: 'Customer Notice',
    mr: 'महत्त्वाची सूचना',
    hi: 'महत्वपूर्ण सूचना',
  },
  closing_notice: {
    en: 'Updated Timings',
    mr: 'बदललेल्या वेळा',
    hi: 'बदला हुआ समय',
  },
  other: {
    en: 'From Our Store',
    mr: 'आमच्या दुकानात',
    hi: 'हमारे स्टोर पर',
  },
  none: {
    en: 'From Our Store',
    mr: 'आमच्या दुकानात',
    hi: 'हमारे स्टोर पर',
  },
};

export const CTA_TEXT: Record<LibraryLang, readonly [string, string]> = {
  en: ['Visit us', 'Shop now'],
  mr: ['भेट द्या', 'खरेदी करा'],
  hi: ['पधारें', 'खरीदें'],
};

export const PRODUCT_FORM: Record<LibraryLang, Record<string, string>> = {
  mr: {
    साड्या: 'साड्यांवर',
    साडी: 'साडीवर',
    sarees: 'साड्यांवर',
    कुर्ते: 'कुर्त्यांवर',
    कुर्ता: 'कुर्त्यांवर',
    kurtas: 'कुर्त्यांवर',
    शर्ट: 'शर्टवर',
    shirts: 'शर्टवर',
    केक: 'केकवर',
    पेस्ट्री: 'पेस्ट्रीवर',
    मिठाई: 'मिठाईवर',
    मेंबरशिप: 'मेंबरशिपवर',
    'पर्सनल ट्रेनिंग': 'पर्सनल ट्रेनिंगवर',
    'धान्य व पीठ': 'धान्य व पिठावर',
    सुकामेवा: 'सुकामेव्यावर',
    'घरगुती उपकरणे': 'घरगुती उपकरणांवर',
    'टीव्ही व ऑडिओ': 'टीव्ही व ऑडिओवर',
    'स्पेशल थाळी': 'स्पेशल थाळीवर',
    'नाश्ता व जेवण': 'नाश्ता व जेवणावर',
    'हेअरकट व स्टाइलिंग': 'हेअरकट व स्टाइलिंगवर',
    'फेशियल व ब्रायडल': 'फेशियल व ब्रायडलवर',
    औषधे: 'औषधांवर',
    'आरोग्य तपासणी': 'आरोग्य तपासणीवर',
    'सोन्याचे दागिने': 'सोन्याचे दागिन्यांवर',
    'चांदीच्या वस्तू': 'चांदीच्या वस्तूंवर',
    स्मार्टफोन: 'स्मार्टफोनवर',
    'मोबाईल दुरुस्ती': 'मोबाईल दुरुस्तीवर',
    'बूट व शूज': 'बूट व शूजवर',
    'चप्पल व सँडल': 'चप्पल व सँडलवर',
    'सोफा व बेड': 'सोफा व बेडवर',
    'पुस्तके व बॅग': 'पुस्तके व बॅगवर',
    'पेंट व साधने': 'पेंट व साधनांवर',
    'शिलाई काम': 'शिलाई कामावर',
    'नवीन बॅच': 'नवीन बॅचवर',
  },
  hi: {
    साड़ियाँ: 'साड़ियों पर',
    साड़ी: 'साड़ी पर',
    sarees: 'साड़ियों पर',
    कुर्ते: 'कुर्तों पर',
    कुर्ता: 'कुर्तों पर',
    kurtas: 'कुर्तों पर',
    शर्ट: 'शर्ट पर',
    shirts: 'शर्ट पर',
    केक: 'केक पर',
    पेस्ट्री: 'पेस्ट्री पर',
    मिठाई: 'मिठाई पर',
    मेंबरशिप: 'मेंबरशिप पर',
    'पर्सनल ट्रेनिंग': 'पर्सनल ट्रेनिंग पर',
    'अनाज और आटा': 'अनाज और आटे पर',
    'ड्राई फ्रूट्स': 'ड्राई फ्रूट्स पर',
    'होम अप्लायंसेज': 'होम अप्लायंसेज पर',
    'टीवी और ऑडियो': 'टीवी और ऑडियो पर',
    'स्पेशल थाली': 'स्पेशल थाली पर',
    'नाश्ता और खाना': 'नाश्ते और खाने पर',
    'हेयरकट और स्टाइलिंग': 'हेयरकट और स्टाइलिंग पर',
    'फेशियल और ब्राइडल': 'फेशियल और ब्राइडल पर',
    दवाइयाँ: 'दवाइयों पर',
    'हेल्थ चेकअप': 'हेल्थ चेकअप पर',
    'गोल्ड ज्वेलरी': 'गोल्ड ज्वेलरी पर',
    'चांदी के आइटम': 'चांदी के आइटम पर',
    स्मार्टफोन: 'स्मार्टफोन पर',
    'मोबाइल रिपेयर': 'मोबाइल रिपेयर पर',
    जूते: 'जूतों पर',
    सैंडल: 'सैंडल पर',
    'सोफा और बेड': 'सोफा और बेड पर',
    'किताबें और बैग': 'किताबों और बैग पर',
    'पेंट और टूल्स': 'पेंट और टूल्स पर',
    'कस्टम सिलाई': 'कस्टम सिलाई पर',
    'नए बैच': 'नए बैच पर',
  },
  en: {
    sarees: 'on Sarees',
    saree: 'on Saree',
    kurtas: 'on Kurtas',
    kurta: 'on Kurta',
    shirts: 'on Shirts',
    shirt: 'on Shirt',
    cakes: 'on Cakes',
    cake: 'on Cake',
    pastries: 'on Pastries',
    sweets: 'on Sweets',
    membership: 'on Membership',
    'personal training': 'on Personal Training',
    'grains & atta': 'on Grains & Atta',
    'dry fruits': 'on Dry Fruits',
    'home appliances': 'on Home Appliances',
    'tv & audio': 'on TV & Audio',
    'special thali': 'on Special Thali',
    'snacks & meals': 'on Snacks & Meals',
    'haircut & styling': 'on Haircut & Styling',
    'facial & bridal': 'on Facial & Bridal',
    medicines: 'on Medicines',
    'health checkup': 'on Health Checkup',
    'gold jewellery': 'on Gold Jewellery',
    'silver items': 'on Silver Items',
    smartphones: 'on Smartphones',
    'mobile repair': 'on Mobile Repair',
    shoes: 'on Shoes',
    sandals: 'on Sandals',
    'sofa & beds': 'on Sofa & Beds',
    'books & bags': 'on Books & Bags',
    'paints & tools': 'on Paints & Tools',
    'custom stitching': 'on Custom Stitching',
    'new batches': 'on New Batches',
  },
};

function resolveLibraryKey(
  occasion: OccasionKey | undefined,
  category: BannerCategory | string | undefined
): string {
  if (occasion && occasion !== 'none' && OCCASION_TITLE[occasion]) {
    return occasion;
  }
  if (category && OCCASION_TITLE[category]) {
    return category;
  }
  return 'none';
}

export function getLibraryOccasionTitle(
  occasion: OccasionKey | undefined,
  category: BannerCategory | string | undefined,
  lang: AppLanguage | string,
  customHint?: string
): string {
  const libLang = toLibraryLang(lang);
  const key = resolveLibraryKey(occasion, category);
  if (key !== 'none') {
    return OCCASION_TITLE[key][libLang];
  }
  const cleanCustom = (customHint || '').trim();
  if (
    cleanCustom &&
    category === 'other' &&
    !/\d+%/.test(cleanCustom) &&
    !/(?:₹|rs\.?)\s*\d/i.test(cleanCustom)
  ) {
    return cleanCustom;
  }
  if (category && category !== 'other' && !OCCASION_TITLE[category]) {
    return cleanCustom || category;
  }
  return OCCASION_TITLE.none[libLang];
}

export function getLibraryGreeting(
  occasion: OccasionKey | undefined,
  category: BannerCategory | string | undefined,
  lang: AppLanguage | string
): string {
  const libLang = toLibraryLang(lang);
  const key = resolveLibraryKey(occasion, category);
  return GREETING_TEXT[key]?.[libLang] || GREETING_TEXT.none[libLang];
}

export function getLibraryCta(
  lang: AppLanguage | string,
  variantIndex: 0 | 1
): string {
  const libLang = toLibraryLang(lang);
  return CTA_TEXT[libLang][variantIndex];
}

/**
 * Looks up grammatical product form for the badge.
 * If not in table, returns the product word alone with no suffix.
 */
export function getLibraryProductForm(
  product: string,
  lang: AppLanguage | string
): { formatted: string; inTable: boolean } {
  const raw = (product || '').trim();
  if (!raw) return { formatted: '', inTable: false };

  const libLang = toLibraryLang(lang);
  const table = PRODUCT_FORM[libLang];
  const exact = table[raw] ?? table[raw.toLowerCase()];
  if (exact) {
    return { formatted: exact, inTable: true };
  }
  return { formatted: raw, inTable: false };
}

/**
 * Formats offer badge text using pure library product forms.
 * Example: offer "30% OFF" + ["Shirts"] (en) -> "30% OFF on Shirts"
 *          offer "50% सूट" + ["साड्या"] (mr) -> "50% सूट साड्यांवर"
 *          offer "10% सूट" + ["पैठणी"] (mr, not in table) -> "10% सूट · पैठणी"
 */
export function formatLibraryOfferBadge(
  offer: string,
  selectedProducts: string[] | undefined,
  lang: AppLanguage | string
): string {
  const cleanOffer = (offer || '').trim();
  const products = (selectedProducts || []).map((p) => p.trim()).filter(Boolean);

  if (products.length === 0) return cleanOffer;

  const forms = products.map((p) => getLibraryProductForm(p, lang));
  const combinedText = forms.map((f) => f.formatted).join(', ');

  if (!cleanOffer) {
    return combinedText;
  }

  const lowerOffer = cleanOffer.toLowerCase();
  const anyAlreadyIncluded = forms.some(
    (f, i) =>
      lowerOffer.includes(products[i].toLowerCase()) ||
      lowerOffer.includes(f.formatted.toLowerCase())
  );
  if (anyAlreadyIncluded) {
    return cleanOffer;
  }

  const hasCustomUninflected = forms.some((f) => !f.inTable);
  return hasCustomUninflected
    ? `${cleanOffer} · ${combinedText}`
    : `${cleanOffer} ${combinedText}`;
}
