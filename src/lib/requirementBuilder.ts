import {
  AppLanguage,
  BannerCategory,
  OccasionKey,
  ShopCategory,
} from '../types';
import { formatLocalizedDate, getShopCategoryLabel } from '../i18n';
import { UpcomingFestivalItem } from '../data/festivals';
import { mapFestivalIdToOccasion } from './designRules';

export type BannerPurposeId =
  | 'festival'
  | 'discounts'
  | 'new_arrivals'
  | 'grand_opening'
  | 'special_offers'
  | 'thank_you'
  | 'other';

export type OfferChipId = '10' | '20' | '30' | '50' | 'bogo' | 'custom' | null;

export interface ProductChipItem {
  id: string;
  label: Record<AppLanguage, string>;
}

const P = (
  en: string,
  hi: string,
  mr: string,
  bn?: string,
  ta?: string,
  te?: string,
  gu?: string,
  kn?: string,
  ml?: string,
  pa?: string,
  ur?: string
): Record<AppLanguage, string> => ({
  en,
  hi,
  mr,
  bn: bn || en,
  ta: ta || en,
  te: te || en,
  gu: gu || en,
  kn: kn || en,
  ml: ml || en,
  pa: pa || en,
  ur: ur || en,
});

export const SHOP_PRODUCT_CHIPS: Partial<Record<ShopCategory, ProductChipItem[]>> = {
  Clothing: [
    { id: 'saree', label: P('Sarees', 'साड़ियाँ', 'साड्या', 'শাড়ি', 'சேலைகள்', 'చీరలు', 'સાડીઓ', 'ಸೀರೆಗಳು', 'സാരികൾ', 'ਸਾੜੀਆਂ', 'ساڑیاں') },
    { id: 'kurta', label: P('Kurtas', 'कुर्ता', 'कुर्ते', 'কুর্তা', 'குர்தா', 'కుర్తా', 'કુર્તા', 'ಕುರ್ತಾ', 'കുർത്ത', 'ਕੁੜਤਾ', 'کرتے') },
    { id: 'shirt', label: P('Shirts', 'शर्ट', 'शर्ट', 'শার্ট', 'சட்டைகள்', 'షర్టులు', 'શર્ટ', 'ಶರ್ಟ್', 'ഷർട്ടുകൾ', 'ਸ਼ਰਟ', 'شرٹس') },
  ],
  Bakery: [
    { id: 'cake', label: P('Cakes', 'केक', 'केक', 'কেক', 'கேக்', 'కేకులు', 'કેક', 'ಕೇಕ್', 'കേക്ക്', 'ਕੇਕ', 'کیک') },
    { id: 'pastry', label: P('Pastries', 'पेस्ट्री', 'पेस्ट्री', 'পেস্ট্রি', 'பேஸ்ட்ரி', 'పేస్ట్రీ', 'પેસ્ટ્રી', 'ಪೇಸ್ಟ್ರಿ', 'പേസ്ട്രി', 'ਪੇਸਟਰੀ', 'پیسٹری') },
    { id: 'sweets', label: P('Sweets', 'मिठाई', 'मिठाई', 'মিষ্টি', 'இனிப்புகள்', 'స్వీట్లు', 'મીઠાઈ', 'ಸಿಹಿತಿಂಡಿ', 'മധുരപലഹാരങ്ങൾ', 'ਮਠਿਆਈ', 'مٹھائیاں') },
  ],
  Gym: [
    { id: 'membership', label: P('Membership', 'मेंबरशिप', 'मेंबरशिप', 'মেম্বারশিপ', 'உறுப்பினர்', 'మెంబర్‌షిప్', 'મેમ્બરશિપ', 'ಸದಸ್ಯತ್ವ', 'മെമ്പർഷിപ്പ്', 'ਮੈਂਬਰਸ਼ਿਪ', 'ممبرشپ') },
    { id: 'training', label: P('Personal Training', 'पर्सनल ट्रेनिंग', 'पर्सनल ट्रेनिंग', 'পার্সোনাল ট্রেনিং', 'தனிப்பயிற்சி', 'పర్సనల్ ట్రైనింగ్', 'પર્સનલ ટ્રેનિંગ', 'ಪರ್ಸನಲ್ ಟ್ರೈನಿಂಗ್', 'പേഴ്സണൽ ട്രെയിനിംഗ്', 'ਪਰਸਨਲ ਟ੍ਰੇਨਿੰਗ', 'پرسنل ٹریننگ') },
  ],
  Grocery: [
    { id: 'atta', label: P('Grains & Atta', 'अनाज और आटा', 'धान्य व पीठ', 'চাল ও আটা', 'தானியம் & மாவு', 'ధాన్యం & పిండి', 'અનાજ અને લોટ', 'ಧಾನ್ಯ ಮತ್ತು ಹಿಟ್ಟು', 'ധാന്യങ്ങൾ', 'ਅਨਾਜ ਤੇ ਆਟਾ', 'اناج اور آٹا') },
    { id: 'dryfruits', label: P('Dry Fruits', 'ड्राई फ्रूट्स', 'सुकामेवा', 'ড্রাই ফ্রুটস', 'உலர் பழங்கள்', 'డ్రై ఫ్రూట్స్', 'ડ્રાય ફ્રુટ્સ', 'ಡ್ರೈ ಫ್ರೂಟ್ಸ್', 'ഡ്രൈ ഫ്രൂട്ട്സ്', 'ਡ੍ਰਾਈ ਫਰੂਟਸ', 'خشک میوہ جات') },
  ],
  Electronics: [
    { id: 'appliances', label: P('Home Appliances', 'होम अप्लायंसेज', 'घरगुती उपकरणे', 'হোম অ্যাপ্লায়েন্স', 'வீட்டு உபகரணங்கள்', 'గృహోపకరణాలు', 'હોમ એપ્લાયન્સિસ', 'ಗೃಹೋಪಯೋಗಿ', 'ഗൃഹോപകരണങ്ങൾ', 'ਘਰੇਲੂ ਉਪਕਰਣ', 'گھریلو آلات') },
    { id: 'tv', label: P('TV & Audio', 'टीवी और ऑडियो', 'टीव्ही व ऑडिओ', 'টিভি ও অডিও', 'டிவி & ஆடியோ', 'టీవీ & ఆడియో', 'ટીવી અને ઓડિયો', 'ಟಿವಿ ಮತ್ತು ಆಡಿಯೋ', 'ടിവി & ഓഡിയോ', 'ਟੀਵੀ ਤੇ ਆਡੀਓ', 'ٹی وی اور آڈیو') },
  ],
  Restaurant: [
    { id: 'thali', label: P('Special Thali', 'स्पेशल थाली', 'स्पेशल थाळी', 'স্পেশাল থালি', 'சிறப்பு தாலி', 'స్పెషల్ థాలీ', 'સ્પેશિયલ થાળી', 'ಸ್ಪೆಷಲ್ ಥಾಲಿ', 'സ്പെഷ്യൽ താലി', 'ਸਪੈਸ਼ਲ ਥਾਲੀ', 'اسپیشل تھالی') },
    { id: 'snacks', label: P('Snacks & Meals', 'नाश्ता और खाना', 'नाश्ता व जेवण', 'স্ন্যাকস ও খাবার', 'சிற்றுண்டி', 'స్నాక్స్ & భోజనం', 'નાસ્તો અને ભોજન', 'ತಿಂಡಿ ಮತ್ತು ಊಟ', 'ലഘുഭക്ഷണം', 'ਸਨੈਕਸ ਤੇ ਖਾਣਾ', 'ناشتہ اور کھانا') },
  ],
  Salon: [
    { id: 'haircut', label: P('Haircut & Styling', 'हेयरकट और स्टाइलिंग', 'हेअरकट व स्टाइलिंग', 'হেয়ারকাট', 'ஹேர்கட்', 'హెయిర్ కట్', 'હેરકટ', 'ಹೇರ್ ಕಟ್', 'ഹെയർകട്ട്', 'ਹੇਅਰਕੱਟ', 'ہیئر کٹ') },
    { id: 'facial', label: P('Facial & Bridal', 'फेशियल और ब्राइडल', 'फेशियल व ब्रायडल', 'ফেসিয়াল ও ব্রাইডাল', 'ஃபேஷியல்', 'ఫేషియల్', 'ફેશિયલ', 'ಫೇಶಿಯಲ್', 'ഫേഷ്യൽ', 'ਫੇਸ਼ੀਅਲ', 'فیشل اور برائیڈل') },
  ],
  Medical: [
    { id: 'medicines', label: P('Medicines', 'दवाइयाँ', 'औषधे', 'ওষুধ', 'மருந்துகள்', 'మందులు', 'દવાઓ', 'ಔಷಧಿಗಳು', 'മരുന്നുകൾ', 'ਦਵਾਈਆਂ', 'ادویات') },
    { id: 'checkup', label: P('Health Checkup', 'हेल्थ चेकअप', 'आरोग्य तपासणी', 'হেলথ চেকআপ', 'உடல் பரிசோதனை', 'హెల్త్ చెకప్', 'હેલ્થ ચેકઅપ', 'ಆರೋಗ್ಯ ತಪಾಸಣೆ', 'ഹെൽത്ത് ചെക്കപ്പ്', 'ਹੈਲਥ ਚੈੱਕਅਪ', 'ہیلتھ چیک اپ') },
  ],
  Jewellery: [
    { id: 'gold', label: P('Gold Jewellery', 'गोल्ड ज्वेलरी', 'सोन्याचे दागिने', 'সোনার গহনা', 'தங்க நகைகள்', 'బంగారు ఆభరణాలు', 'સોનાના દાગીના', 'ಚಿನ್ನದ ಆಭರಣ', 'സ്വർണ്ണാഭരണങ്ങൾ', 'ਸੋਨੇ ਦੇ ਗਹਿਣੇ', 'سونے کے زیورات') },
    { id: 'silver', label: P('Silver Items', 'चांदी के आइटम', 'चांदीच्या वस्तू', 'রুপোর জিনিস', 'வெள்ளி பொருட்கள்', 'వెండి వస్తువులు', 'ચાંદીની વસ્તુઓ', 'ಬೆಳ್ಳಿ ವಸ್ತುಗಳು', 'വെള്ളി സാധനങ്ങൾ', 'ਚਾਂਦੀ ਦੀਆਂ ਚੀਜ਼ਾਂ', 'چاندی کی اشیاء') },
  ],
  Mobile: [
    { id: 'smartphones', label: P('Smartphones', 'स्मार्टफोन', 'स्मार्टफोन', 'স্মার্টফোন', 'ஸ்மார்ட்போன்', 'స్మార్ట్‌ఫోన్లు', 'સ્માર્ટફોન', 'ಸ್ಮಾರ್ಟ್‌ಫೋನ್', 'സ്മാർട്ട്ഫോൺ', 'ਸਮਾਰਟਫੋਨ', 'اسمارٹ فونز') },
    { id: 'repair', label: P('Mobile Repair', 'मोबाइल रिपेयर', 'मोबाईल दुरुस्ती', 'মোবাইল মেরামত', 'மொபைல் பழுது', 'మొబైల్ రిపేర్', 'મોબાઇલ રિપેર', 'ಮೊಬೈಲ್ ರಿಪೇರಿ', 'മൊബൈൽ റിപ്പയർ', 'ਮੋਬਾਈਲ ਰਿਪੇਅਰ', 'موبائل مرمت') },
  ],
  Footwear: [
    { id: 'shoes', label: P('Shoes', 'जूते', 'बूट व शूज', 'জুতো', 'காலணிகள்', 'షూస్', 'બૂટ', 'ಶೂಗಳು', 'ഷൂസ്', 'ਜੁੱਤੇ', 'جوتے') },
    { id: 'sandals', label: P('Sandals', 'सैंडल', 'चप्पल व सँडल', 'স্যান্ডেল', 'செருப்பு', 'చెప్పులు', 'સેન્ડલ', 'ಸ್ಯಾಂಡಲ್', 'ചെരുപ്പ്', 'ਸੈਂਡਲ', 'سینڈل') },
  ],
  Furniture: [
    { id: 'sofa', label: P('Sofa & Beds', 'सोफा और बेड', 'सोफा व बेड', 'সোফা ও খাট', 'சோபா & கட்டில்', 'సోఫా & బెడ్', 'સોફા અને બેડ', 'ಸೋಫಾ ಮತ್ತು ಹಾಸಿಗೆ', 'സോഫ & കട്ടിൽ', 'ਸੋਫਾ ਤੇ ਬੈੱਡ', 'صوفہ اور بیڈ') },
  ],
  Stationery: [
    { id: 'books', label: P('Books & Bags', 'किताबें और बैग', 'पुस्तके व बॅग', 'বই ও ব্যাগ', 'புத்தகம் & பை', 'పుస్తకాలు & బ్యాగ్స్', 'પુસ્તકો અને બેગ', 'ಪುಸ್ತಕ ಮತ್ತು ಬ್ಯಾಗ್', 'പുസ്തകങ്ങൾ', 'ਕਿਤਾਬਾਂ ਤੇ ਬੈਗ', 'کتابیں اور بیگ') },
  ],
  Hardware: [
    { id: 'paint', label: P('Paints & Tools', 'पेंट और टूल्स', 'पेंट व साधने', 'রং ও সরঞ্জাম', 'பெயிண்ட் & கருவிகள்', 'పెయింట్ & టూల్స్', 'પેઇન્ટ અને ટૂલ્સ', 'ಪೇಂಟ್ ಮತ್ತು ಉಪಕರಣ', 'പെയിന്റ് & ടൂൾസ്', 'ਪੇਂਟ ਤੇ ਔਜ਼ਾਰ', 'پینٹ اور اوزار') },
  ],
  Tailor: [
    { id: 'stitching', label: P('Custom Stitching', 'कस्टम सिलाई', 'शिलाई काम', 'কাস্টম সেলাই', 'தையல் வேலை', 'టైలరింగ్', 'સિલાઈ કામ', 'ಹೊಲಿಗೆ ಕೆಲಸ', 'തയ്യൽ', 'ਸਿਲਾਈ', 'سلائی') },
  ],
  Education: [
    { id: 'batch', label: P('New Batches', 'नए बैच', 'नवीन बॅच', 'নতুন ব্যাচ', 'புதிய பேட்ச்', 'కొత్త బ్యాచ్‌లు', 'નવી બેચ', 'ಹೊಸ ಬ್ಯಾಚ್', 'പുതിയ ബാച്ച്', 'ਨਵੇਂ ਬੈਚ', 'نئے بیچز') },
  ],
};

export interface BuildRequirementInput {
  purpose: BannerPurposeId | null;
  customPurpose?: string;
  nearestFestival: UpcomingFestivalItem | null;
  offerChip: OfferChipId;
  customOfferNum?: string;
  price?: string;
  lastDate?: string; // ISO YYYY-MM-DD
  selectedProductLabels: string[];
  sayMore?: string;
  lang: AppLanguage;
  shopCategory: ShopCategory;
  customShopCategory?: string;
}

export interface BuiltRequirementResult {
  requirement: string;
  category: BannerCategory;
  occasion: OccasionKey;
  zeroInputGreeting: boolean;
  headlineHint?: string;
}

function formatOfferPhrase(
  offerChip: OfferChipId,
  customOfferNum: string | undefined,
  lang: AppLanguage
): string {
  if (!offerChip) return '';
  if (offerChip === 'bogo') {
    const bogo: Record<AppLanguage, string> = {
      en: 'Buy 1 Get 1 Free',
      hi: '1 खरीदें 1 मुफ्त',
      mr: '1 खरेदीवर 1 मोफत',
      bn: '১টি কিনলে ১টি ফ্রি',
      ta: '1 வாங்கினால் 1 இலவசம்',
      te: '1 కొంటే 1 ఉచితం',
      gu: '1 ખરીદો 1 ફ્રી',
      kn: '1 ಕೊಂಡರೆ 1 ಉಚಿತ',
      ml: '1 വാങ്ങിയാൽ 1 സൗജന്യം',
      pa: '1 ਖਰੀਦੋ 1 ਮੁਫ਼ਤ',
      ur: '1 خریدیں 1 مفت',
    };
    return bogo[lang];
  }

  const pctDigits =
    offerChip === 'custom'
      ? (customOfferNum || '').replace(/\D/g, '').slice(0, 2)
      : offerChip;

  if (!pctDigits) return '';

  const offTemplates: Record<AppLanguage, string> = {
    en: `${pctDigits}% off`,
    hi: `${pctDigits}% छूट`,
    mr: `${pctDigits}% सूट`,
    bn: `${pctDigits}% ছাড়`,
    ta: `${pctDigits}% தள்ளுபடி`,
    te: `${pctDigits}% తగ్గింపు`,
    gu: `${pctDigits}% છૂટ`,
    kn: `${pctDigits}% ರಿಯಾಯಿತಿ`,
    ml: `${pctDigits}% കിഴിവ്`,
    pa: `${pctDigits}% ਛੋਟ`,
    ur: `${pctDigits}% رعایت`,
  };
  return offTemplates[lang];
}

function formatLastDatePhrase(isoDate: string, lang: AppLanguage): string {
  const clean = (isoDate || '').trim();
  if (!clean) return '';
  const parts = clean.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return '';
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
  const formatted = formatLocalizedDate(dateObj, lang, {
    day: 'numeric',
    month: 'short',
  });
  if (!formatted) return '';

  const templates: Record<AppLanguage, string> = {
    en: `till ${formatted}`,
    hi: `${formatted} तक`,
    mr: `${formatted}पर्यंत`,
    bn: `${formatted} পর্যন্ত`,
    ta: `${formatted} வரை`,
    te: `${formatted} వరకు`,
    gu: `${formatted} સુધી`,
    kn: `${formatted} ವರೆಗೆ`,
    ml: `${formatted} വരെ`,
    pa: `${formatted} ਤੱਕ`,
    ur: `${formatted} تک`,
  };
  return templates[lang];
}

function formatPricePhrase(rawPrice: string): string {
  const digits = (rawPrice || '').replace(/[^\d.]/g, '').trim();
  return digits ? `₹${digits}` : '';
}

function formatOfferWithProducts(
  offerPhrase: string,
  products: string[],
  lang: AppLanguage
): string {
  const prodText = products.join(', ');
  if (offerPhrase && prodText) {
    const joiner: Record<AppLanguage, string> = {
      en: `${offerPhrase} on ${prodText}`,
      hi: `${prodText} पर ${offerPhrase}`,
      mr: `${prodText} वर ${offerPhrase}`,
      bn: `${prodText}-এ ${offerPhrase}`,
      ta: `${prodText} மீது ${offerPhrase}`,
      te: `${prodText} పై ${offerPhrase}`,
      gu: `${prodText} પર ${offerPhrase}`,
      kn: `${prodText} ಮೇಲೆ ${offerPhrase}`,
      ml: `${prodText} എന്നിവയ്ക്ക് ${offerPhrase}`,
      pa: `${prodText} ਤੇ ${offerPhrase}`,
      ur: `${prodText} پر ${offerPhrase}`,
    };
    return joiner[lang];
  }
  if (offerPhrase) return offerPhrase;
  if (prodText) return prodText;
  return '';
}

function hasSaleWord(text: string): boolean {
  return /\b(?:sale|sales|offer|offers)\b|सेल|सैल|সেল|সেইল|சேல்|సేల్|સેલ|ಸೇಲ್|സെയിൽ|ਸੇਲ|سیل/i.test(
    text
  );
}

function getPurposeTitle(
  purpose: BannerPurposeId | null,
  customPurpose: string | undefined,
  nearestFestival: UpcomingFestivalItem | null,
  lang: AppLanguage
): { label: string; category: BannerCategory; occasion: OccasionKey } {
  if (purpose === 'festival' && nearestFestival) {
    const festName = nearestFestival.name[lang].trim();
    if (hasSaleWord(festName)) {
      return {
        label: festName,
        category: nearestFestival.category,
        occasion: mapFestivalIdToOccasion(nearestFestival.id),
      };
    }
    const saleWord: Record<AppLanguage, string> = {
      en: `${festName} Sale`,
      hi: `${festName} सेल`,
      mr: `${festName} सेल`,
      bn: `${festName} সেল`,
      ta: `${festName} சேல்`,
      te: `${festName} సేల్`,
      gu: `${festName} સેલ`,
      kn: `${festName} ಸೇಲ್`,
      ml: `${festName} സെയിൽ`,
      pa: `${festName} ਸੇਲ`,
      ur: `${festName} سیل`,
    };
    return {
      label: saleWord[lang],
      category: nearestFestival.category,
      occasion: mapFestivalIdToOccasion(nearestFestival.id),
    };
  }

  switch (purpose) {
    case 'discounts':
      return {
        label: P('Discount sale', 'डिस्काउंट सेल', 'डिस्काउंट सेल', 'ডিসকাউন্ট সেল', 'தள்ளுபடி விற்பனை', 'డిస్కౌంట్ సేల్', 'ડિસ્કાઉન્ટ સેલ', 'ಡಿಸ್ಕೌಂಟ್ ಸೇಲ್', 'ഡിസ്കൗണ്ട് സെയിൽ', 'ਡਿਸਕਾਊਂਟ ਸੇਲ', 'ڈسکاؤنٹ سیل')[lang],
        category: 'discounts',
        occasion: 'clearance',
      };
    case 'new_arrivals':
      return {
        label: P('New arrivals', 'नया स्टॉक आया है', 'नवीन स्टॉक आला आहे', 'নতুন কালেকশন', 'புதிய வரவு', 'కొత్త స్టాక్', 'નવો સ્ટોક', 'ಹೊಸ ಸ್ಟಾಕ್', 'പുതിയ സ്റ്റോക്ക്', 'ਨਵਾਂ ਸਟਾਕ', 'نیا اسٹاک')[lang],
        category: 'new_arrivals',
        occasion: 'newarrivals',
      };
    case 'grand_opening':
      return {
        label: P('Grand opening', 'भव्य शुभारंभ', 'भव्य उद्घाटन', 'শুভ উদ্বোধন', 'பிரம்மாண்ட திறப்பு விழா', 'గ్రాండ్ ఓపెనింగ్', 'ભવ્ય શુભારંભ', 'ಭವ್ಯ ಉದ್ಘಾಟನೆ', 'ഗ്രാൻഡ് ഓപ്പണിംഗ്', 'ਸ਼ਾਨਦਾਰ ਉਦਘਾਟਨ', 'شاندار افتتاح')[lang],
        category: 'grand_opening',
        occasion: 'grandopening',
      };
    case 'special_offers':
      return {
        label: P('Special offer', 'खास ऑफर', 'खास ऑफर', 'বিশেষ অফার', 'சிறப்பு சலுகை', 'ప్రత్యేక ఆఫర్', 'ખાસ ઓફર', 'ವಿಶೇಷ ಆಫರ್', 'പ്രത്യേക ഓഫർ', 'ਖ਼ਾਸ ਆਫਰ', 'خاص آفر')[lang],
        category: 'special_offers',
        occasion: 'none',
      };
    case 'thank_you':
      return {
        label: P('Thank you & store update', 'धन्यवाद व सूचना', 'धन्यवाद व सूचना', 'ধন্যবাদ ও ঘোষণা', 'நன்றி மற்றும் அறிவிப்பு', 'ధన్యవాదాలు', 'આભાર અને સૂચના', 'ಧನ್ಯವಾದಗಳು', 'നന്ദിയും അറിയിപ്പും', 'ਧੰਨਵਾਦ', 'شکریہ اور اعلان')[lang],
        category: 'thank_you',
        occasion: 'none',
      };
    case 'other': {
      const cleaned = (customPurpose || '').trim();
      return {
        label: cleaned,
        category: 'other',
        occasion: 'none',
      };
    }
    default:
      return {
        label: '',
        category: 'general_announcements',
        occasion: 'none',
      };
  }
}

function buildZeroInputGreeting(
  nearestFestival: UpcomingFestivalItem | null,
  shopCategory: ShopCategory,
  customShopCategory: string | undefined,
  lang: AppLanguage
): BuiltRequirementResult {
  const shopCatLabel = getShopCategoryLabel(lang, shopCategory, customShopCategory);

  if (nearestFestival) {
    const festName = nearestFestival.name[lang];
    const greetingTemplates: Record<AppLanguage, string> = {
      en: `Warm ${festName} greetings from our ${shopCatLabel} store`,
      hi: `हमारे ${shopCatLabel} स्टोर की ओर से ${festName} की हार्दिक शुभकामनाएं`,
      mr: `आमच्या ${shopCatLabel} दुकानाकडून ${festName}च्या हार्दिक शुभेच्छा`,
      bn: `আমাদের ${shopCatLabel} দোকানের পক্ষ থেকে ${festName}-এর শুভেচ্ছা`,
      ta: `எங்கள் ${shopCatLabel} கடையின் ${festName} நல்வாழ்த்துக்கள்`,
      te: `మా ${shopCatLabel} దుకాణం తరపున ${festName} శుభాకాంక్షలు`,
      gu: `અમારા ${shopCatLabel} સ્ટોર તરફથી ${festName}ની શુભેચ્છાઓ`,
      kn: `ನಮ್ಮ ${shopCatLabel} ಅಂಗಡಿಯಿಂದ ${festName} ಶುಭಾಶಯಗಳು`,
      ml: `ഞങ്ങളുടെ ${shopCatLabel} കടയിൽ നിന്നും ${festName} ആശംസകൾ`,
      pa: `ਸਾਡੀ ${shopCatLabel} ਦੁਕਾਨ ਵੱਲੋਂ ${festName} ਦੀਆਂ ਸ਼ੁਭਕਾਮਨਾਵਾਂ`,
      ur: `ہماری ${shopCatLabel} دکان کی جانب سے ${festName} کی مبارکباد`,
    };
    return {
      requirement: greetingTemplates[lang],
      category: nearestFestival.category,
      occasion: mapFestivalIdToOccasion(nearestFestival.id),
      zeroInputGreeting: true,
      headlineHint: festName,
    };
  }

  const generalGreeting: Record<AppLanguage, string> = {
    en: `Warm greetings from our ${shopCatLabel} store`,
    hi: `हमारे ${shopCatLabel} स्टोर की ओर से हार्दिक शुभकामनाएं`,
    mr: `आमच्या ${shopCatLabel} दुकानाकडून हार्दिक शुभेच्छा`,
    bn: `আমাদের ${shopCatLabel} দোকানের পক্ষ থেকে আন্তরিক শুভেচ্ছা`,
    ta: `எங்கள் ${shopCatLabel} கடையின் அன்பான நல்வாழ்த்துக்கள்`,
    te: `మా ${shopCatLabel} దుకాణం నుండి హృదయపూర్వక శుభాకాంక్షలు`,
    gu: `અમારા ${shopCatLabel} સ્ટોર તરફથી હાર્દિક શુભેચ્છાઓ`,
    kn: `ನಮ್ಮ ${shopCatLabel} ಅಂಗಡಿಯಿಂದ ಹಾರ್ದಿಕ ಶುಭಾಶಯಗಳು`,
    ml: `ഞങ്ങളുടെ ${shopCatLabel} കടയിൽ നിന്നും ഹൃദയം നിറഞ്ഞ ആശംസകൾ`,
    pa: `ਸਾਡੀ ${shopCatLabel} ਦੁਕਾਨ ਵੱਲੋਂ ਨਿੱਘੀਆਂ ਸ਼ੁਭਕਾਮਨਾਵਾਂ`,
    ur: `ہماری ${shopCatLabel} دکان کی جانب سے دلی مبارکباد`,
  };

  return {
    requirement: generalGreeting[lang],
    category: 'general_announcements',
    occasion: 'none',
    zeroInputGreeting: true,
  };
}

/**
 * Builds the requirement sentence ONLY from what the user selected or typed.
 * Never invents prices, percents, dates, or products not selected by the user.
 */
export function buildRequirementFromSelections(
  input: BuildRequirementInput
): BuiltRequirementResult {
  const offerPhrase = formatOfferPhrase(
    input.offerChip,
    input.customOfferNum,
    input.lang
  );
  const pricePhrase = formatPricePhrase(input.price || '');
  const datePhrase = formatLastDatePhrase(input.lastDate || '', input.lang);
  const sayMoreClean = (input.sayMore || '').trim();
  const customPurposeClean = (input.customPurpose || '').trim();

  const hasOptionalDetails = Boolean(
    offerPhrase ||
      pricePhrase ||
      datePhrase ||
      input.selectedProductLabels.length > 0 ||
      sayMoreClean ||
      (input.purpose === 'other' && customPurposeClean)
  );

  // Zero-input greeting path: when nothing is selected/entered (or only default festival / none)
  if (!hasOptionalDetails && (!input.purpose || input.purpose === 'festival')) {
    return buildZeroInputGreeting(
      input.nearestFestival,
      input.shopCategory,
      input.customShopCategory,
      input.lang
    );
  }

  const purposeMeta = getPurposeTitle(
    input.purpose,
    input.customPurpose,
    input.nearestFestival,
    input.lang
  );

  const offerAndProducts = formatOfferWithProducts(
    offerPhrase,
    input.selectedProductLabels,
    input.lang
  );

  const parts = [
    purposeMeta.label,
    offerAndProducts,
    pricePhrase,
    datePhrase,
    sayMoreClean,
  ]
    .map((p) => p.trim())
    .filter(Boolean);

  return {
    requirement: parts.join(', '),
    category: purposeMeta.category,
    occasion: purposeMeta.occasion,
    zeroInputGreeting: !offerPhrase && !pricePhrase && !datePhrase && !sayMoreClean && input.selectedProductLabels.length === 0 && input.purpose === 'thank_you',
    headlineHint: purposeMeta.label || undefined,
  };
}
