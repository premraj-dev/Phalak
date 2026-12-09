import {
  AppLanguage,
  BannerCategory,
  BannerDesign,
  BannerDraft,
  ShopCategory,
  ShopProfile,
} from '../types';

export const SHOP_CATEGORIES: ShopCategory[] = [
  'Clothing',
  'Grocery',
  'Electronics',
  'Restaurant',
  'Salon',
  'Medical',
  'Jewellery',
  'Mobile',
  'Footwear',
  'Furniture',
  'Stationery',
  'Hardware',
  'Bakery',
  'Tailor',
  'Gym',
  'Education',
  'Other',
];

export const BANNER_CATEGORIES: BannerCategory[] = [
  'special_offers',
  'discounts',
  'new_arrivals',
  'festivals',
  'grand_opening',
  'combo_offer',
  'product_promotions',
  'general_announcements',
  'clearance_sale',
  'thank_you',
  'closing_notice',
  'other',
];

export const TOP_BANNER_CATEGORIES: BannerCategory[] = BANNER_CATEGORIES.slice(0, 6);

export const BRAND_COLOR_PRESETS = [
  { name: 'Royal Blue', value: '#1E4FD8' },
  { name: 'Maroon', value: '#881337' },
  { name: 'Saffron', value: '#C2410C' },
  { name: 'Emerald', value: '#047857' },
  { name: 'Cobalt', value: '#1740B0' },
  { name: 'Teal', value: '#0F766E' },
  { name: 'Plum', value: '#6B21A8' },
  { name: 'Charcoal', value: '#1F2937' },
];

export const DEFAULT_RETURNING_SHOP: ShopProfile = {
  shopName: 'Shree Laxmi Textiles',
  category: 'Clothing',
  logoUrl: null,
  productPhotos: [],
  brandColor: '#1E4FD8',
  contactNumber: '9822411089',
  address: 'Shop 14, Laxmi Road, Pune 411030',
  preferredLanguage: 'en',
  tagline: 'Pure silk & festive ethnic wear since 1998',
};

export const WELCOME_SAMPLE_BANNERS: BannerDesign[] = [
  {
    id: 'sample-1',
    batchId: 'sample-batch-1',
    variant: 'festive',
    variantLabel: 'Festive Gold',
    headline: 'Diwali Mega Saree Sale',
    subheadline: 'Handloom Kanjeevaram & Banarasi Silk Collection',
    offerBadge: 'FLAT 30% OFF',
    priceText: 'Starting ₹999',
    ctaText: 'Visit Store Today',
    category: 'festivals',
    size: 'whatsapp',
    language: 'en',
    primaryColor: '#4F46E5',
    accentColor: '#F59E0B',
    themeStyle: 'dark',
    productPhotoUrl: null,
    shopName: 'Shree Laxmi Textiles',
    shopLogoUrl: null,
    contactNumber: '98224 11089',
    address: 'Laxmi Road, Pune',
    tagline: 'Pure silk since 1998',
    requirement: 'Diwali Mega Sale 30% off on silk sarees starting 999',
    createdAt: new Date().toISOString(),
    downloaded: false,
    motif: 'diya',
  },
  {
    id: 'sample-2',
    batchId: 'sample-batch-2',
    variant: 'editorial',
    variantLabel: 'Fresh Mart',
    headline: 'ताज़ा मासिक किराना कॉम्बो',
    subheadline: 'आटा, दाल, चावल और शुद्ध घी पर सीधी बचत',
    offerBadge: '₹250 की बचत',
    priceText: 'केवल ₹1,499',
    ctaText: 'मुफ्त होम डिलीवरी',
    category: 'special_offers',
    size: 'whatsapp',
    language: 'hi',
    primaryColor: '#047857',
    accentColor: '#FBBF24',
    themeStyle: 'warm',
    productPhotoUrl: null,
    shopName: 'अन्नपूर्णा सुपर मार्ट',
    shopLogoUrl: null,
    contactNumber: '97654 22108',
    address: 'सदर बाज़ार, इंदौर',
    tagline: 'हर रोज़ ताज़ा, सही दाम',
    requirement: 'Monthly grocery combo offer',
    createdAt: new Date().toISOString(),
    downloaded: false,
    motif: 'tag',
  },
  {
    id: 'sample-3',
    batchId: 'sample-batch-3',
    variant: 'editorial',
    variantLabel: 'Bold Retail',
    headline: 'गुढीपाडवा खास मोबाईल ऑफर',
    subheadline: '5G स्मार्टफोनवर झिरो डाउन पेमेंट व एक्स्चेंज बोनस',
    offerBadge: '₹3,000 कॅशबॅक',
    priceText: 'EMI ₹1,299/महिना',
    ctaText: 'आजच भेट द्या',
    category: 'discounts',
    size: 'whatsapp',
    language: 'mr',
    primaryColor: '#1D4ED8',
    accentColor: '#38BDF8',
    themeStyle: 'vibrant',
    productPhotoUrl: null,
    shopName: 'सूर्या इलेक्ट्रॉनिक्स',
    shopLogoUrl: null,
    contactNumber: '98901 44560',
    address: 'एफ.सी. रोड, पुणे',
    tagline: 'विश्वासार्ह गॅजेट्सचे दालन',
    requirement: 'Gudi Padwa smartphone exchange cashback offer',
    createdAt: new Date().toISOString(),
    downloaded: false,
    motif: 'burst',
  },
];

const now = Date.now();
const dayMs = 86400000;

export const SEEDED_CREATIONS: BannerDesign[] = [
  {
    id: 'seed-1',
    batchId: 'seed-batch-1',
    variant: 'festive',
    variantLabel: 'Festive Classic',
    headline: 'Makar Sankranti Silk Fair',
    subheadline: 'Exclusive black & gold Paithani sarees in stock',
    offerBadge: 'FLAT 25% OFF',
    priceText: 'From ₹1,299',
    ctaText: 'Shop This Weekend',
    category: 'festivals',
    size: 'square',
    language: 'en',
    primaryColor: '#4F46E5',
    accentColor: '#F59E0B',
    themeStyle: 'dark',
    productPhotoUrl: null,
    shopName: 'Shree Laxmi Textiles',
    shopLogoUrl: null,
    contactNumber: '9822411089',
    address: 'Shop 14, Laxmi Road, Pune 411030',
    tagline: 'Pure silk & festive ethnic wear since 1998',
    requirement: 'Makar Sankranti Paithani saree sale 25% off starting ₹1299',
    createdAt: new Date(now - 2 * 3600 * 1000).toISOString(),
    downloaded: true,
    motif: 'lotus',
  },
  {
    id: 'seed-2',
    batchId: 'seed-batch-2',
    variant: 'editorial',
    variantLabel: 'Clean Editorial',
    headline: 'Wedding Season New Arrivals',
    subheadline: 'Designer lehengas, kurtas & embroidered dupattas',
    offerBadge: 'JUST LANDED',
    priceText: 'Starts ₹1,799',
    ctaText: 'Call to Reserve',
    category: 'new_arrivals',
    size: 'story',
    language: 'en',
    primaryColor: '#881337',
    accentColor: '#FDE68A',
    themeStyle: 'light',
    productPhotoUrl: null,
    shopName: 'Shree Laxmi Textiles',
    shopLogoUrl: null,
    contactNumber: '9822411089',
    address: 'Shop 14, Laxmi Road, Pune 411030',
    tagline: 'Pure silk & festive ethnic wear since 1998',
    requirement: 'New wedding lehenga and kurta arrivals starting ₹1799',
    createdAt: new Date(now - 3 * dayMs).toISOString(),
    downloaded: true,
    motif: 'arch',
  },
  {
    id: 'seed-3',
    batchId: 'seed-batch-3',
    variant: 'editorial',
    variantLabel: 'Bold Offer',
    headline: 'रविवार महा बचत सेल',
    subheadline: 'कॉटन कुर्ती और ड्रेस मटेरियल पर बाय 2 गेट 1 फ्री',
    offerBadge: 'BUY 2 GET 1',
    priceText: '₹499 से शुरू',
    ctaText: 'सीमित स्टॉक',
    category: 'special_offers',
    size: 'whatsapp',
    language: 'hi',
    primaryColor: '#C2410C',
    accentColor: '#FEF08A',
    themeStyle: 'warm',
    productPhotoUrl: null,
    shopName: 'Shree Laxmi Textiles',
    shopLogoUrl: null,
    contactNumber: '9822411089',
    address: 'Shop 14, Laxmi Road, Pune 411030',
    tagline: 'Pure silk & festive ethnic wear since 1998',
    requirement: 'Sunday special buy 2 get 1 free on cotton kurtis from ₹499',
    createdAt: new Date(now - 11 * dayMs).toISOString(),
    downloaded: true,
    motif: 'tag',
  },
  {
    id: 'seed-4',
    batchId: 'seed-batch-4',
    variant: 'festive',
    variantLabel: 'Festive Classic',
    headline: 'सणासुदीची खास सूट',
    subheadline: 'नवीन बनारसी आणि काठापदराच्या साड्या उपलब्ध',
    offerBadge: '20% सूट',
    priceText: '₹1,150 पासून',
    ctaText: 'लगेच भेट द्या',
    category: 'discounts',
    size: 'square',
    language: 'mr',
    primaryColor: '#4F46E5',
    accentColor: '#F59E0B',
    themeStyle: 'vibrant',
    productPhotoUrl: null,
    shopName: 'Shree Laxmi Textiles',
    shopLogoUrl: null,
    contactNumber: '9822411089',
    address: 'Shop 14, Laxmi Road, Pune 411030',
    tagline: 'Pure silk & festive ethnic wear since 1998',
    requirement: '20% discount on Banarasi sarees starting ₹1150',
    createdAt: new Date(now - 19 * dayMs).toISOString(),
    downloaded: true,
    motif: 'sparkles',
  },
];

export interface SuggestionTemplate {
  id: string;
  category: BannerCategory;
  title: Record<AppLanguage, string>;
  subtitle: Record<AppLanguage, string>;
  prompt: Record<AppLanguage, string>;
  accent: string;
  surface: string;
  tag: Record<AppLanguage, string>;
}

export const MARKETING_SUGGESTIONS: SuggestionTemplate[] = [
  {
    id: 'sug-special',
    category: 'special_offers',
    title: {
      en: 'Weekend Special Offer',
      hi: 'वीकेंड स्पेशल ऑफर',
      mr: 'वीकेंड खास ऑफर',
      bn: 'উইকেন্ড বিশেষ অফার',
      ta: 'வார இறுதி சிறப்பு சலுகை',
      te: 'వీకెండ్ ప్రత్యేక ఆఫర్',
      gu: 'વીકએન્ડ ખાસ ઓફર',
      kn: 'ವೀಕೆಂಡ್ ವಿಶೇಷ ಆಫರ್',
      ml: 'വാരാന്ത്യ പ്രത്യേക ഓഫർ',
      pa: 'ਵੀਕਐਂਡ ਖ਼ਾਸ ਆਫਰ',
      ur: 'ویک اینڈ خاص آفر',
    },
    subtitle: {
      en: 'Drive Saturday & Sunday walk-ins',
      hi: 'शनिवार-रविवार ग्राहक बढ़ाएं',
      mr: 'शनिवार-रविवार गर्दी वाढवा',
      bn: 'শনি ও রবিবারে ক্রেতা বাড়ান',
      ta: 'சனி & ஞாயிறு வாடிக்கையாளர் வரத்து',
      te: 'శని, ఆదివారాల్లో కస్టమర్లను పెంచండి',
      gu: 'શનિ-રવિ ગ્રાહકો વધારો',
      kn: 'ಶನಿ-ಭಾನುವಾರ ಗ್ರಾಹಕರನ್ನು ಹೆಚ್ಚಿಸಿ',
      ml: 'ശനി, ഞായർ ദിവസങ്ങളിൽ തിരക്ക് കൂട്ടൂ',
      pa: 'ਸ਼ਨੀ-ਐਤਵਾਰ ਗਾਹਕ ਵਧਾਓ',
      ur: 'ہفتہ اور اتوار گاہک بڑھائیں',
    },
    prompt: {
      en: 'Weekend Special Offer! Flat 25% off on bestselling items starting ₹499. Valid Saturday & Sunday only.',
      hi: 'वीकेंड स्पेशल ऑफर! पसंदीदा आइटम पर 25% छूट, ₹499 से शुरू। केवल शनिवार और रविवार मान्य।',
      mr: 'वीकेंड खास ऑफर! लोकप्रिय वस्तूंवर 25% सूट, ₹499 पासून सुरू. फक्त शनिवार व रविवार.',
      bn: 'উইকেন্ড বিশেষ অফার! জনপ্রিয় পণ্যে 25% ছাড়, ₹499 থেকে শুরু। শুধু শনি ও রবিবার।',
      ta: 'வார இறுதி சிறப்பு சலுகை! சிறந்த பொருட்களில் 25% தள்ளுபடி, ₹499 முதல். சனி & ஞாயிறு மட்டும்.',
      te: 'వీకెండ్ ప్రత్యేక ఆఫర్! బెస్ట్ సెల్లర్లపై 25% తగ్గింపు, ₹499 నుండి. శని, ఆదివారాలు మాత్రమే.',
      gu: 'વીકએન્ડ ખાસ ઓફર! લોકપ્રિય વસ્તુઓ પર 25% છૂટ, ₹499 થી શરૂ. ફક્ત શનિ-રવિ.',
      kn: 'ವೀಕೆಂಡ್ ವಿಶೇಷ ಆಫರ್! ಜನಪ್ರಿಯ ವಸ್ತುಗಳ ಮೇಲೆ 25% ರಿಯಾಯಿತಿ, ₹499 ರಿಂದ.',
      ml: 'വാരാന്ത്യ പ്രത്യേക ഓഫർ! 25% കിഴിവ്, ₹499 മുതൽ. ശനി, ഞായർ ദിവസങ്ങളിൽ മാത്രം.',
      pa: 'ਵੀਕਐਂਡ ਖ਼ਾਸ ਆਫਰ! 25% ਛੋਟ, ₹499 ਤੋਂ ਸ਼ੁਰੂ। ਸਿਰਫ਼ ਸ਼ਨੀਵਾਰ ਅਤੇ ਐਤਵਾਰ।',
      ur: 'ویک اینڈ خاص آفر! مقبول اشیاء پر 25% رعایت، ₹499 سے شروع۔ صرف ہفتہ اور اتوار۔',
    },
    accent: '#1E4FD8',
    surface: 'bg-primary text-primary-fg',
    tag: {
      en: 'Special Offer',
      hi: 'स्पेशल ऑफर',
      mr: 'खास ऑफर',
      bn: 'বিশেষ অফার',
      ta: 'சிறப்பு சலுகை',
      te: 'ప్రత్యేక ఆఫర్',
      gu: 'ખાસ ઓફર',
      kn: 'ವಿಶೇಷ ಆಫರ್',
      ml: 'പ്രത്യേക ഓഫർ',
      pa: 'ਖ਼ਾਸ ਆਫਰ',
      ur: 'خاص آفر',
    },
  },
  {
    id: 'sug-new',
    category: 'new_arrivals',
    title: {
      en: 'Fresh New Arrivals',
      hi: 'नया स्टॉक आ गया है',
      mr: 'नवीन स्टॉक आला आहे',
      bn: 'নতুন স্টক এসেছে',
      ta: 'புதிய வரவுகள்',
      te: 'కొత్త స్టాక్ వచ్చింది',
      gu: 'નવો સ્ટોક આવી ગયો છે',
      kn: 'ಹೊಸ ಸ್ಟಾಕ್ ಬಂದಿದೆ',
      ml: 'പുതിയ സ്റ്റോക്ക് എത്തി',
      pa: 'ਨਵਾਂ ਸਟਾਕ ਆ ਗਿਆ ਹੈ',
      ur: 'نیا اسٹاک آ گیا ہے',
    },
    subtitle: {
      en: 'Showcase latest collection on Status',
      hi: 'स्टेटस पर नया कलेक्शन दिखाएं',
      mr: 'स्टेटसवर नवीन कलेक्शन दाखवा',
      bn: 'স্ট্যাটাসে নতুন কালেকশন দেখান',
      ta: 'ஸ்டேட்டஸில் புதிய கலெக்ஷன் காட்டுங்கள்',
      te: 'స్టేటస్‌లో కొత్త కలెక్షన్ చూపించండి',
      gu: 'સ્ટેટસ પર નવું કલેક્શન બતાવો',
      kn: 'ಸ್ಟೇಟಸ್‌ನಲ್ಲಿ ಹೊಸ ಕಲೆಕ್ಷನ್ ತೋರಿಸಿ',
      ml: 'സ്റ്റാറ്റസിൽ പുതിയ ശേഖരം കാണിക്കൂ',
      pa: 'ਸਟੇਟਸ ਤੇ ਨਵਾਂ ਕਲੈਕਸ਼ਨ ਦਿਖਾਓ',
      ur: 'اسٹیٹس پر نیا کلیکشن دکھائیں',
    },
    prompt: {
      en: 'Fresh New Arrivals in store today! Explore our latest collection starting ₹799. Limited pieces available.',
      hi: 'दुकान में नया कलेक्शन आ गया है! ₹799 से शुरू। सीमित स्टॉक उपलब्ध, आज ही आएं।',
      mr: 'आजच नवीन कलेक्शन दुकानात आले आहे! ₹799 पासून सुरू. मर्यादित स्टॉक उपलब्ध.',
      bn: 'দোকানে নতুন কালেকশন এসেছে! ₹799 থেকে শুরু। সীমিত স্টক, আজই আসুন।',
      ta: 'இன்று புதிய கலெக்ஷன் வந்துள்ளது! ₹799 முதல். குறைந்த இருப்பே உள்ளது.',
      te: 'షాపులో కొత్త కలెక్షన్ వచ్చింది! ₹799 నుండి ప్రారంభం. పరిమిత స్టాక్ మాత్రమే.',
      gu: 'દુકાનમાં નવું કલેક્શન આવી ગયું છે! ₹799 થી શરૂ. મર્યાદિત સ્ટોક.',
      kn: 'ಅಂಗಡಿಯಲ್ಲಿ ಹೊಸ ಕಲೆಕ್ಷನ್ ಬಂದಿದೆ! ₹799 ರಿಂದ ಆರಂಭ. ಸೀಮಿತ ಸ್ಟಾಕ್.',
      ml: 'കടയിൽ പുതിയ ശേഖരം എത്തി! ₹799 മുതൽ. പരിമിതമായ സ്റ്റോക്ക് മാത്രം.',
      pa: 'ਦੁਕਾਨ ਵਿੱਚ ਨਵਾਂ ਕਲੈਕਸ਼ਨ ਆ ਗਿਆ ਹੈ! ₹799 ਤੋਂ ਸ਼ੁਰੂ। ਸੀਮਤ ਸਟਾਕ।',
      ur: 'دکان میں نیا کلیکشن آ گیا ہے! ₹799 سے شروع۔ محدود اسٹاک دستیاب ہے۔',
    },
    accent: '#0F766E',
    surface: 'from-teal-600 to-emerald-700',
    tag: {
      en: 'New Arrivals',
      hi: 'नया स्टॉक',
      mr: 'नवीन स्टॉक',
      bn: 'নতুন স্টক',
      ta: 'புதிய வரவு',
      te: 'కొత్త స్టాక్',
      gu: 'નવો સ્ટોક',
      kn: 'ಹೊಸ ಸ್ಟಾಕ್',
      ml: 'പുതിയ സ്റ്റോക്ക്',
      pa: 'ਨਵਾਂ ਸਟਾਕ',
      ur: 'نیا اسٹاک',
    },
  },
  {
    id: 'sug-festival',
    category: 'festivals',
    title: {
      en: 'Festival Mega Sale',
      hi: 'त्योहार महा सेल',
      mr: 'सण महा सेल',
      bn: 'উৎসব মেগা সেল',
      ta: 'பண்டிகை மெகா சேல்',
      te: 'పండుగ మెగా సేల్',
      gu: 'તહેવાર મેગા સેલ',
      kn: 'ಹಬ್ಬದ ಮೆಗಾ ಸೇಲ್',
      ml: 'ഉത്സവ മെഗാ സെയിൽ',
      pa: 'ਤਿਉਹਾਰ ਮੇਗਾ ਸੇਲ',
      ur: 'تہوار میگا سیل',
    },
    subtitle: {
      en: 'Warm wishes + irresistible combo',
      hi: 'शुभकामनाएं और आकर्षक कॉम्बो',
      mr: 'शुभेच्छा आणि खास कॉम्बो',
      bn: 'শুভেচ্ছা ও দারুণ কম্বো অফার',
      ta: 'வாழ்த்துகள் + சிறந்த காம்போ சலுகை',
      te: 'శుభాకాంక్షలు + ఆకర్షణీయమైన కాంబో',
      gu: 'શુભેચ્છાઓ અને ખાસ કોમ્બો',
      kn: 'ಶುಭಾಶಯಗಳು + ಆಕರ್ಷಕ ಕಾಂಬೊ',
      ml: 'ആശംസകളും മികച്ച കോംബോ ഓഫറും',
      pa: 'ਸ਼ੁਭਕਾਮਨਾਵਾਂ ਅਤੇ ਖ਼ਾਸ ਕੰਬੋ',
      ur: 'مبارکباد اور شاندار کومبو آفر',
    },
    prompt: {
      en: 'Festive Mega Celebration! Flat 30% off + free gift on orders above ₹1,999. Visit with family today.',
      hi: 'त्योहार महा सेल! फ्लैट 30% छूट + ₹1,999 से ऊपर की खरीद पर मुफ्त उपहार।',
      mr: 'सण महा सेल! थेट 30% सूट + ₹1,999 वरील खरेदीवर मोफत भेटवस्तू.',
      bn: 'উৎসব মেগা সেল! 30% ছাড় + ₹1,999 কেনাকাটায় ফ্রি উপহার।',
      ta: 'பண்டிகை மெகா சேல்! 30% தள்ளுபடி + ₹1,999 மேல் இலவச பரிசு.',
      te: 'పండుగ మెగా సేల్! 30% తగ్గింపు + ₹1,999 పైన కొనుగోలుపై ఉచిత బహుమతి.',
      gu: 'તહેવાર મેગા સેલ! 30% છૂટ + ₹1,999 ની ખરીદી પર મફત ભેટ.',
      kn: 'ಹಬ್ಬದ ಮೆಗಾ ಸೇಲ್! 30% ರಿಯಾಯಿತಿ + ₹1,999 ಮೇಲ್ಪಟ್ಟ ಖರೀದಿಗೆ ಉಚಿತ ಉಡುಗೊರೆ.',
      ml: 'ഉത്സവ മെഗാ സെയിൽ! 30% കിഴിവ് + ₹1,999-ന് മുകളിൽ സൗജന്യ സമ്മാനം.',
      pa: 'ਤਿਉਹਾਰ ਮੇਗਾ ਸੇਲ! 30% ਛੋਟ + ₹1,999 ਦੀ ਖਰੀਦ ਤੇ ਮੁਫ਼ਤ ਤੋਹਫ਼ਾ।',
      ur: 'تہوار میگا سیل! 30% رعایت + ₹1,999 کی خریداری پر مفت تحفہ۔',
    },
    accent: '#C2410C',
    surface: 'from-orange-600 to-amber-700',
    tag: {
      en: 'Festival',
      hi: 'त्योहार',
      mr: 'सण-उत्सव',
      bn: 'উৎসব',
      ta: 'பண்டிகை',
      te: 'పండుగ',
      gu: 'તહેવાર',
      kn: 'ಹಬ್ಬ',
      ml: 'ഉത്സവം',
      pa: 'ਤਿਉਹਾਰ',
      ur: 'تہوار',
    },
  },
];

export const SIMULATED_VOICE_SAMPLES: Record<AppLanguage, string[]> = {
  en: [
    'Diwali Mega Sale! Flat 30% off on silk sarees starting ₹999. Valid till Sunday evening.',
    'Weekend Flash Offer: Buy 2 Get 1 Free on all new stock. Free home delivery within 3 km.',
    'Grand Winter Clearance Sale! Up to 40% discount, prices starting ₹499 only.',
  ],
  hi: [
    'त्योहार महा सेल! सभी नए कलेक्शन पर 30% छूट, कीमत ₹999 से शुरू। रविवार तक मान्य।',
    'स्पेशल ऑफर: 2 खरीदें 1 मुफ्त पाएं। ₹1,500 की खरीद पर आकर्षक उपहार।',
  ],
  mr: [
    'सण महा सेल! नवीन सिल्क साड्यांवर थेट 30% सूट, ₹999 पासून सुरू. रविवारपर्यंत ऑफर.',
    'खास वीकेंड ऑफर: 2 घ्या 1 मोफत. आजच आमच्या दुकानाला भेट द्या.',
  ],
  bn: [
    'উৎসব মেগা সেল! নতুন কালেকশনে 30% ছাড়, ₹999 থেকে শুরু। রবিবার পর্যন্ত চলবে।',
  ],
  ta: [
    'பண்டிகை மெகா சேல்! பட்டுப் புடவைகளில் 30% தள்ளுபடி, ₹999 முதல். ஞாயிறு வரை.',
  ],
  te: [
    'పండుగ మెగా సేల్! కొత్త కలెక్షన్‌పై 30% తగ్గింపు, ₹999 నుండి ప్రారంభం.',
  ],
  gu: [
    'તહેવાર મેગા સેલ! નવા કલેક્શન પર 30% છૂટ, ₹999 થી શરૂ. રવિવાર સુધી માન્ય.',
  ],
  kn: [
    'ಹಬ್ಬದ ಮೆಗಾ ಸೇಲ್! ಹೊಸ ಕಲೆಕ್ಷನ್ ಮೇಲೆ 30% ರಿಯಾಯಿತಿ, ₹999 ರಿಂದ ಆರಂಭ.',
  ],
  ml: [
    'ഉത്സവ മെഗാ സെയിൽ! പുതിയ ശേഖരത്തിൽ 30% കിഴിവ്, ₹999 മുതൽ. ഞായർ വരെ.',
  ],
  pa: [
    'ਤਿਉਹਾਰ ਮੇਗਾ ਸੇਲ! ਨਵੇਂ ਕਲੈਕਸ਼ਨ ਤੇ 30% ਛੋਟ, ₹999 ਤੋਂ ਸ਼ੁਰੂ। ਐਤਵਾਰ ਤੱਕ।',
  ],
  ur: [
    'تہوار میگا سیل! نئے کلیکشن پر 30% رعایت، ₹999 سے شروع۔ اتوار تک۔',
  ],
};

function resolveAppLang(lang: BannerDraft['language']): AppLanguage {
  return lang === 'other' ? 'en' : lang;
}

function extractPrice(text: string, lang: AppLanguage): string {
  const rupeeMatch = text.match(/(?:₹|Rs\.?\s?|INR\s?)([\d,]+)/i);
  if (rupeeMatch) {
    const val = rupeeMatch[1];
    const startMap: Record<AppLanguage, string> = {
      en: `Starting ₹${val}`,
      hi: `₹${val} से शुरू`,
      mr: `₹${val} पासून`,
      bn: `₹${val} থেকে শুরু`,
      ta: `₹${val} முதல்`,
      te: `₹${val} నుండి`,
      gu: `₹${val} થી શરૂ`,
      kn: `₹${val} ರಿಂದ`,
      ml: `₹${val} മുതൽ`,
      pa: `₹${val} ਤੋਂ ਸ਼ੁਰੂ`,
      ur: `₹${val} سے شروع`,
    };
    return startMap[lang];
  }
  const emiMatch = text.match(/EMI\s?₹?([\d,]+)/i);
  if (emiMatch) return `EMI ₹${emiMatch[1]}`;
  const fallback: Record<AppLanguage, string> = {
    en: 'Special Price',
    hi: 'बेस्ट दाम गारंटी',
    mr: 'सर्वोत्तम दर',
    bn: 'সেরা দাম',
    ta: 'சிறப்பு விலை',
    te: 'ప్రత్యేక ధర',
    gu: 'ખાસ કિંમત',
    kn: 'ವಿಶೇಷ ಬೆಲೆ',
    ml: 'പ്രത്യേക വില',
    pa: 'ਖ਼ਾਸ ਕੀਮਤ',
    ur: 'خاص قیمت',
  };
  return fallback[lang];
}

function extractOfferBadge(text: string, category: BannerCategory, lang: AppLanguage): string {
  const pctMatch = text.match(/(\d{1,2})\s*%/);
  if (pctMatch) {
    const pct = pctMatch[1];
    const pctMap: Record<AppLanguage, string> = {
      en: `FLAT ${pct}% OFF`,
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
    return pctMap[lang];
  }
  if (/buy\s*2\s*get\s*1|बाय\s*2|2\s*खरीदें|2\s*घ्या/i.test(text)) {
    return 'BUY 2 GET 1';
  }
  if (/free|मुफ्त|मोफत|ফ্রি|இலவச|ఉచిత|મફત|ಉಚಿತ|സൗജന്യ|ਮੁਫ਼ਤ|مفت/i.test(text)) {
    const giftMap: Record<AppLanguage, string> = {
      en: 'FREE GIFT',
      hi: 'मुफ्त उपहार',
      mr: 'मोफत भेट',
      bn: 'ফ্রি উপহার',
      ta: 'இலவச பரிசு',
      te: 'ఉచిత బహుమతి',
      gu: 'મફત ભેટ',
      kn: 'ಉಚಿತ ಉಡುಗೊರೆ',
      ml: 'സൗജന്യ സമ്മാനം',
      pa: 'ਮੁਫ਼ਤ ਤੋਹਫ਼ਾ',
      ur: 'مفت تحفہ',
    };
    return giftMap[lang];
  }
  const byCat: Partial<Record<BannerCategory, string>> = {
    special_offers: 'SPECIAL OFFER',
    discounts: 'MEGA SAVINGS',
    new_arrivals: 'NEW ARRIVAL',
    festivals: 'FESTIVE OFFER',
    product_promotions: 'TOP PICK',
    general_announcements: 'ANNOUNCEMENT',
    grand_opening: 'GRAND OPENING',
    combo_offer: 'COMBO OFFER',
    clearance_sale: 'CLEARANCE',
    thank_you: 'THANK YOU',
    closing_notice: 'NOTICE',
    other: 'SPECIAL',
  };
  return byCat[category] || 'SPECIAL OFFER';
}

function extractHeadlineAndSub(
  text: string,
  category: BannerCategory,
  lang: AppLanguage
): { headline: string; subheadline: string } {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  const parts = cleaned.split(/[!.\n।]+/).map((p) => p.trim()).filter(Boolean);

  if (parts.length >= 2) {
    const h = parts[0].length > 38 ? `${parts[0].slice(0, 35)}…` : parts[0];
    const s = parts[1].length > 74 ? `${parts[1].slice(0, 71)}…` : parts[1];
    return { headline: h, subheadline: s };
  }

  if (parts.length === 1 && parts[0].length > 0) {
    const words = parts[0].split(' ');
    if (words.length > 5) {
      return {
        headline: words.slice(0, 4).join(' '),
        subheadline: parts[0].length > 74 ? `${parts[0].slice(0, 71)}…` : parts[0],
      };
    }
    const subFallback: Record<AppLanguage, string> = {
      en: 'Visit our store today for exclusive deals & warm service',
      hi: 'आज ही हमारी दुकान पर पधारें — सीमित समय का ऑफर',
      mr: 'आजच आमच्या दुकानाला भेट द्या — मर्यादित कालावधीसाठी',
      bn: 'সেরা অফারের জন্য আজই আমাদের দোকানে আসুন',
      ta: 'சிறந்த சலுகைகளுக்கு இன்றே எங்கள் கடைக்கு வாருங்கள்',
      te: 'ప్రత్యేక ఆఫర్ల కోసం ఈరోజే మా దుకాణానికి రండి',
      gu: 'ખાસ ઓફર માટે આજે જ અમારી દુકાને પધારો',
      kn: 'ವಿಶೇಷ ಆಫರ್‌ಗಳಿಗಾಗಿ ಇಂದೇ ನಮ್ಮ ಅಂಗಡಿಗೆ ಭೇಟಿ ನೀಡಿ',
      ml: 'പ്രത്യേക ഓഫറുകൾക്കായി ഇന്നുതന്നെ ഞങ്ങളുടെ കട സന്ദർശിക്കൂ',
      pa: 'ਖ਼ਾਸ ਆਫਰਾਂ ਲਈ ਅੱਜ ਹੀ ਸਾਡੀ ਦੁਕਾਨ ਤੇ ਆਓ',
      ur: 'خاص آفرز کے لیے آج ہی ہماری دکان تشریف لائیں',
    };
    return { headline: parts[0], subheadline: subFallback[lang] };
  }

  const fallbackHeaders: Record<BannerCategory, { h: string; s: string }> = {
    special_offers: { h: 'Grand Special Offer', s: 'Handpicked deals waiting at our store' },
    discounts: { h: 'Super Saver Sale', s: 'Unbeatable prices across bestsellers' },
    new_arrivals: { h: 'Fresh Stock Arrived', s: 'Come explore the latest collection first' },
    festivals: { h: 'Festive Celebration Sale', s: 'Warm wishes & joyous offers for your family' },
    product_promotions: { h: 'Featured Bestseller', s: 'Quality trusted by our neighbourhood' },
    general_announcements: { h: 'Important Store Update', s: 'Thank you for supporting your local shop' },
    grand_opening: { h: 'Grand Opening Celebration', s: 'Join us for inaugural offers & gifts' },
    combo_offer: { h: 'Value Combo Offer', s: 'Save more when you buy together' },
    clearance_sale: { h: 'Mega Clearance Sale', s: 'Limited stock at lowest prices' },
    thank_you: { h: 'Thank You Customers!', s: 'Grateful for your trust & continued support' },
    closing_notice: { h: 'Store Timing Update', s: 'Please check our updated schedule' },
    other: { h: 'Special Store Update', s: 'Visit our shop today for best deals' },
  };
  return { headline: fallbackHeaders[category].h, subheadline: fallbackHeaders[category].s };
}

function getMotifForCategory(category: BannerCategory, isAlt: boolean): BannerDesign['motif'] {
  if (category === 'festivals' || category === 'grand_opening') return isAlt ? 'lotus' : 'diya';
  if (category === 'discounts' || category === 'special_offers' || category === 'combo_offer' || category === 'clearance_sale') {
    return isAlt ? 'burst' : 'tag';
  }
  if (category === 'new_arrivals') return isAlt ? 'sparkles' : 'arch';
  return isAlt ? 'arch' : 'sparkles';
}

export function generateMockBannerPair(
  draft: BannerDraft,
  profile: ShopProfile
): [BannerDesign, BannerDesign] {
  const batchId = `batch-${Date.now()}`;
  const createdAt = new Date().toISOString();
  const resolvedLang = resolveAppLang(draft.language);
  const { headline, subheadline } = extractHeadlineAndSub(
    draft.requirement,
    draft.category,
    resolvedLang
  );
  const offerBadge = extractOfferBadge(draft.requirement, draft.category, resolvedLang);
  const priceText = extractPrice(draft.requirement, resolvedLang);

  const ctaPrimary: Record<AppLanguage, string> = {
    en: 'Visit Store Today',
    hi: 'आज ही पधारें',
    mr: 'आजच भेट द्या',
    bn: 'আজই আসুন',
    ta: 'இன்றே வாருங்கள்',
    te: 'నేడే రండి',
    gu: 'આજે જ પધારો',
    kn: 'ಇಂದೇ ಭೇಟಿ ನೀಡಿ',
    ml: 'ഇന്നുതന്നെ വരൂ',
    pa: 'ਅੱਜ ਹੀ ਆਓ',
    ur: 'آج ہی تشریف لائیں',
  };
  const ctaAlt: Record<AppLanguage, string> = {
    en: 'Call or WhatsApp Now',
    hi: 'कॉल या व्हाट्सऐप करें',
    mr: 'कॉल किंवा व्हॉट्सॲप करा',
    bn: 'কল বা হোয়াটসঅ্যাপ করুন',
    ta: 'அழைக்கவும் அல்லது வாட்ஸ்அப்',
    te: 'కాల్ లేదా వాట్సాప్ చేయండి',
    gu: 'કોલ કે વોટ્સએપ કરો',
    kn: 'ಕರೆ ಅಥವಾ ವಾಟ್ಸಾಪ್ ಮಾಡಿ',
    ml: 'വിളിക്കൂ അല്ലെങ്കിൽ വാട്സാപ്പ് ചെയ്യൂ',
    pa: 'ਕਾਲ ਜਾਂ ਵਟਸਐਪ ਕਰੋ',
    ur: 'کال یا واٹس ایپ کریں',
  };

  const baseColor = profile.brandColor || '#1E4FD8';

  const option1: BannerDesign = {
    id: `${batchId}-a`,
    batchId,
    variant: 'festive',
    variantLabel: 'Bold Showcase',
    headline,
    subheadline,
    offerBadge,
    priceText,
    ctaText: ctaPrimary[resolvedLang],
    category: draft.category,
    customCategory: draft.category === 'other' ? draft.customCategory?.trim() : undefined,
    size: draft.size,
    customSize: draft.size === 'other' ? draft.customSize?.trim() : undefined,
    language: draft.language,
    customLanguage: draft.language === 'other' ? draft.customLanguage?.trim() : undefined,
    primaryColor: baseColor,
    accentColor: '#F59E0B',
    themeStyle: 'dark',
    productPhotoUrl: draft.productPhotoUrl,
    shopName: profile.shopName,
    shopLogoUrl: profile.logoUrl,
    contactNumber: profile.contactNumber,
    address: profile.address,
    tagline: profile.tagline,
    requirement: draft.requirement,
    createdAt,
    downloaded: false,
    motif: getMotifForCategory(draft.category, false),
  };

  const option2: BannerDesign = {
    id: `${batchId}-b`,
    batchId,
    variant: 'editorial',
    variantLabel: 'Clean Modern',
    headline,
    subheadline,
    offerBadge,
    priceText,
    ctaText: ctaAlt[resolvedLang],
    category: draft.category,
    customCategory: draft.category === 'other' ? draft.customCategory?.trim() : undefined,
    size: draft.size,
    customSize: draft.size === 'other' ? draft.customSize?.trim() : undefined,
    language: draft.language,
    customLanguage: draft.language === 'other' ? draft.customLanguage?.trim() : undefined,
    primaryColor: baseColor,
    accentColor: '#F97316',
    themeStyle: draft.category === 'festivals' ? 'warm' : 'light',
    productPhotoUrl: draft.productPhotoUrl,
    shopName: profile.shopName,
    shopLogoUrl: profile.logoUrl,
    contactNumber: profile.contactNumber,
    address: profile.address,
    tagline: profile.tagline,
    requirement: draft.requirement,
    createdAt,
    downloaded: false,
    motif: getMotifForCategory(draft.category, true),
  };

  return [option1, option2];
}
