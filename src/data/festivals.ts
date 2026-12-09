import { AppLanguage, BannerCategory } from '../types';
import { formatLocalizedDate } from '../i18n';

// verify dates with the official calendar
// Keep this module self-contained so it can be swapped with a backend festivals API later.

export interface FestivalEvent {
  id: string;
  name: Record<AppLanguage, string>;
  date: string; // ISO YYYY-MM-DD
  emoji: string;
  category: BannerCategory;
  suggestedText: Record<AppLanguage, string>;
}

export interface UpcomingFestivalItem extends FestivalEvent {
  daysUntil: number;
}

type FestivalSeed = {
  id: string;
  date: string;
  emoji: string;
  category: BannerCategory;
  name: Record<AppLanguage, string>;
  offerPct?: number;
  price?: number;
  wishes: Record<AppLanguage, string>;
};

const OFFER_TEMPLATES: Record<AppLanguage, (wish: string, pct: number, price: number) => string> = {
  en: (w, pct, p) => `${w} Flat ${pct}% off on festive picks starting ₹${p}. Visit today!`,
  hi: (w, pct, p) => `${w} खास त्योहार ऑफर — फ्लैट ${pct}% छूट, ₹${p} से शुरू। आज ही पधारें!`,
  mr: (w, pct, p) => `${w} सणासुदीची खास ऑफर — थेट ${pct}% सूट, ₹${p} पासून सुरू. आजच भेट द्या!`,
  bn: (w, pct, p) => `${w} উৎসবের বিশেষ অফার — ফ্ল্যাট ${pct}% ছাড়, ₹${p} থেকে শুরু। আজই আসুন!`,
  ta: (w, pct, p) => `${w} சிறப்பு பண்டிகை சலுகை — ${pct}% தள்ளுபடி, ₹${p} முதல். இன்றே வாருங்கள்!`,
  te: (w, pct, p) => `${w} పండుగ ప్రత్యేక ఆఫర్ — ${pct}% తగ్గింపు, ₹${p} నుండి ప్రారంభం. నేడే రండి!`,
  gu: (w, pct, p) => `${w} તહેવાર ખાસ ઓફર — સીધું ${pct}% ડિસ્કાઉન્ટ, ₹${p} થી શરૂ. આજે જ પધારો!`,
  kn: (w, pct, p) => `${w} ಹಬ್ಬದ ವಿಶೇಷ ಕೊಡುಗೆ — ${pct}% ರಿಯಾಯಿತಿ, ₹${p} ರಿಂದ ಆರಂಭ. ಇಂದೇ ಭೇಟಿ ನೀಡಿ!`,
  ml: (w, pct, p) => `${w} പ്രത്യേക ഉത്സവ ഓഫർ — ${pct}% കിഴിവ്, ₹${p} മുതൽ. ഇന്നുതന്നെ വരൂ!`,
  pa: (w, pct, p) => `${w} ਖ਼ਾਸ ਤਿਉਹਾਰ ਆਫਰ — ਫਲੈਟ ${pct}% ਛੋਟ, ₹${p} ਤੋਂ ਸ਼ੁਰੂ। ਅੱਜ ਹੀ ਆਓ!`,
  ur: (w, pct, p) => `${w} خاص تہوار آفر — فلیٹ ${pct}% رعایت، ₹${p} سے شروع۔ آج ہی تشریف لائیں!`,
};

function buildSuggestedTexts(seed: FestivalSeed): Record<AppLanguage, string> {
  const pct = seed.offerPct ?? 25;
  const price = seed.price ?? 499;
  return {
    en: OFFER_TEMPLATES.en(seed.wishes.en, pct, price),
    hi: OFFER_TEMPLATES.hi(seed.wishes.hi, pct, price),
    mr: OFFER_TEMPLATES.mr(seed.wishes.mr, pct, price),
    bn: OFFER_TEMPLATES.bn(seed.wishes.bn, pct, price),
    ta: OFFER_TEMPLATES.ta(seed.wishes.ta, pct, price),
    te: OFFER_TEMPLATES.te(seed.wishes.te, pct, price),
    gu: OFFER_TEMPLATES.gu(seed.wishes.gu, pct, price),
    kn: OFFER_TEMPLATES.kn(seed.wishes.kn, pct, price),
    ml: OFFER_TEMPLATES.ml(seed.wishes.ml, pct, price),
    pa: OFFER_TEMPLATES.pa(seed.wishes.pa, pct, price),
    ur: OFFER_TEMPLATES.ur(seed.wishes.ur, pct, price),
  };
}

const NAMES = {
  sankranti: {
    en: 'Makar Sankranti',
    hi: 'मकर संक्रांति',
    mr: 'मकर संक्रांत',
    bn: 'মকর সংক্রান্তি',
    ta: 'பொங்கல் / மகர சங்கராந்தி',
    te: 'మకర సంక్రాంతి',
    gu: 'મકર સંક્રાંતિ',
    kn: 'ಮಕರ ಸಂಕ್ರಾಂತಿ',
    ml: 'മകര സംക്രാന്തി',
    pa: 'ਮਾਘੀ / ਮਕਰ ਸੰਕ੍ਰਾਂਤੀ',
    ur: 'مکر سنکرانتی',
  },
  republic: {
    en: 'Republic Day',
    hi: 'गणतंत्र दिवस',
    mr: 'प्रजासत्ताक दिन',
    bn: 'প্রজাতন্ত্র দিবস',
    ta: 'குடியரசு தினம்',
    te: 'గణతంత్ర దినోత్సవం',
    gu: 'પ્રજાસત્તાક દિન',
    kn: 'ಗಣರಾಜ್ಯೋತ್ಸವ',
    ml: 'റിപ്പബ്ലിക് ദിനം',
    pa: 'ਗਣਤੰਤਰ ਦਿਵਸ',
    ur: 'یوم جمہوریہ',
  },
  shivratri: {
    en: 'Mahashivratri',
    hi: 'महाशिवरात्रि',
    mr: 'महाशिवरात्री',
    bn: 'মহাশিবরাত্রি',
    ta: 'மகாசிவராத்திரி',
    te: 'మహాశివరాత్రి',
    gu: 'મહાશિવરાત્રિ',
    kn: 'ಮಹಾಶಿವರಾತ್ರಿ',
    ml: 'മഹാശിവരാത്രി',
    pa: 'ਮਹਾਸ਼ਿਵਰਾਤਰੀ',
    ur: 'مہاشیوراتری',
  },
  holi: {
    en: 'Holi Festival',
    hi: 'होली महोत्सव',
    mr: 'होळी व धुलीवंदन',
    bn: 'দোলযাত্রা / হোলি',
    ta: 'ஹோலி பண்டிகை',
    te: 'హోలీ పండుగ',
    gu: 'હોળી મહોત્સવ',
    kn: 'ಹೋಳಿ ಹಬ್ಬ',
    ml: 'ഹോളി ആഘോഷം',
    pa: 'ਹੋਲੀ ਮਹੋਤਸਵ',
    ur: 'ہولی تہوار',
  },
  gudipadwa: {
    en: 'Gudi Padwa / Ugadi',
    hi: 'गुड़ी पड़वा',
    mr: 'गुढीपाडवा',
    bn: 'গুড়ি পড়ওয়া',
    ta: 'யுகாதி / புத்தாண்டு',
    te: 'ఉగాది / గుడి పడ్వా',
    gu: 'ગુડી પડવો',
    kn: 'ಯುಗಾದಿ / ಗುಡಿ ಪಾಡ್ವ',
    ml: 'ഉഗാദി / ഗുഡി പദ്‌വ',
    pa: 'ਗੁੜੀ ਪੜਵਾ',
    ur: 'گڑی پڑوا',
  },
  eidFitr: {
    en: 'Eid-ul-Fitr',
    hi: 'ईद-उल-फ़ितर',
    mr: 'ईद-उल-फित्र',
    bn: 'ঈদ-উল-ফিতর',
    ta: 'ரம்ஜான் / ஈத்',
    te: 'రంజాన్ / ఈద్-ఉల్-ఫితర్',
    gu: 'ઈદ-ઉલ-ફિત્ર',
    kn: 'ಈದ್-ಉಲ್-ಫಿತರ್',
    ml: 'ഈദുൽ ഫിത്ർ',
    pa: 'ਈਦ-ਉਲ-ਫ਼ਿਤਰ',
    ur: 'عید الفطر',
  },
  ramNavami: {
    en: 'Ram Navami',
    hi: 'राम नवमी',
    mr: 'राम नवमी',
    bn: 'রাম নবমী',
    ta: 'ராம நவமி',
    te: 'శ్రీరామ నవమి',
    gu: 'રામ નવમી',
    kn: 'ರಾಮ ನವಮಿ',
    ml: 'രാമ നവമി',
    pa: 'ਰਾਮ ਨੌਮੀ',
    ur: 'رام نومی',
  },
  maharashtraDay: {
    en: 'Maharashtra Day',
    hi: 'महाराष्ट्र दिवस',
    mr: 'महाराष्ट्र दिन',
    bn: 'মহারাষ্ট্র দিবস',
    ta: 'மகாராஷ்டிரா தினம்',
    te: 'మహారాష్ట్ర దినోత్సవం',
    gu: 'મહારાષ્ટ્ર દિવસ',
    kn: 'ಮಹಾರಾಷ್ಟ್ರ ದಿನ',
    ml: 'മഹാരാഷ്ട്ര ദിനം',
    pa: 'ਮਹਾਰਾਸ਼ਟਰ ਦਿਵਸ',
    ur: 'مہاراشٹر ڈے',
  },
  eidAdha: {
    en: 'Eid-ul-Adha',
    hi: 'ईद-उल-अज़हा',
    mr: 'बकरी ईद',
    bn: 'ঈদ-উল-আযহা',
    ta: 'பக்ரீத்',
    te: 'బక్రీద్ / ఈద్-ఉల్-అధా',
    gu: 'ઈદ-ઉલ-અઝહા',
    kn: 'ಬಕ್ರೀದ್',
    ml: 'ബക്രീദ്',
    pa: 'ਈਦ-ਉਲ-ਅਜ਼ਹਾ',
    ur: 'عید الاضحیٰ',
  },
  ashadhi: {
    en: 'Ashadhi Ekadashi',
    hi: 'आषाढ़ी एकादशी',
    mr: 'आषाढी एकादशी',
    bn: 'আষাঢ়ী একাদশী',
    ta: 'ஆஷாடி ஏகாதசி',
    te: 'ఆషాఢ ఏకాదశి',
    gu: 'અષાઢી એકાદશી',
    kn: 'ಆಷಾಢ ಏಕಾದಶಿ',
    ml: 'ആഷാഢ ഏകാദശി',
    pa: 'ਆਸਾੜ੍ਹੀ ਇਕਾਦਸ਼ੀ',
    ur: 'آشاڑھی ایکادشی',
  },
  independence: {
    en: 'Independence Day',
    hi: 'स्वतंत्रता दिवस',
    mr: 'स्वातंत्र्य दिन',
    bn: 'স্বাধীনতা দিবস',
    ta: 'சுதந்திர தினம்',
    te: 'స్వాతంత్ర్య దినోత్సవం',
    gu: 'સ્વાતંત્ર્ય દિન',
    kn: 'ಸ್ವಾತಂತ್ರ್ಯ ದಿನಾಚರಣೆ',
    ml: 'സ്വാതന്ത്ര്യ ദിനം',
    pa: 'ਆਜ਼ਾਦੀ ਦਿਵਸ',
    ur: 'یومِ آزادی',
  },
  rakhi: {
    en: 'Raksha Bandhan',
    hi: 'रक्षाबंधन',
    mr: 'रक्षाबंधन',
    bn: 'রাখী পূর্ণিমা',
    ta: 'ரக்ஷா பந்தன்',
    te: 'రక్షా బంధన్',
    gu: 'રક્ષાબંધન',
    kn: 'ರಕ್ಷಾ ಬಂಧನ',
    ml: 'രക്ഷാബന്ധൻ',
    pa: 'ਰੱਖੜੀ',
    ur: 'رکشا بندھن',
  },
  janmashtami: {
    en: 'Janmashtami',
    hi: 'जन्माष्टमी',
    mr: 'दहीहंडी / जन्माष्टमी',
    bn: 'জন্মাষ্টমী',
    ta: 'கிருஷ்ண ஜெயந்தி',
    te: 'శ్రీ కృష్ణాష్టమి',
    gu: 'જન્માષ્ટમી',
    kn: 'ಕೃಷ್ಣ ಜನ್ಮಾಷ್ಟಮಿ',
    ml: 'ശ്രീകൃഷ്ണ ജയന്തി',
    pa: 'ਜਨਮ ਅਸ਼ਟਮੀ',
    ur: 'جنم اشٹمی',
  },
  ganesh: {
    en: 'Ganesh Chaturthi',
    hi: 'गणेश चतुर्थी',
    mr: 'गणेश चतुर्थी',
    bn: 'গণেশ চতুর্থী',
    ta: 'விநாயகர் சதுர்த்தி',
    te: 'వినాయక చవితి',
    gu: 'ગણેશ ચતુર્થી',
    kn: 'ಗಣೇಶ ಚತುರ್ಥಿ',
    ml: 'വിനായക ചതുർത്ഥി',
    pa: 'ਗਣੇਸ਼ ਚਤੁਰਥੀ',
    ur: 'گنیش چترتھی',
  },
  navratri: {
    en: 'Navratri / Durga Puja',
    hi: 'नवरात्रि उत्सव',
    mr: 'नवरात्रोत्सव',
    bn: 'দুর্গাপূজা / নবরাত্রি',
    ta: 'நவராத்திரி',
    te: 'నవరాత్రి ఉత్సవాలు',
    gu: 'નવરાત્રિ મહોત્સવ',
    kn: 'ನವರಾತ್ರಿ ಉತ್ಸವ',
    ml: 'നവരാത്രി ആഘോഷം',
    pa: 'ਨਵਰਾਤਰੀ ਉਤਸਵ',
    ur: 'نوراتری تہوار',
  },
  dussehra: {
    en: 'Dussehra',
    hi: 'दशहरा',
    mr: 'दसरा / विजयादशमी',
    bn: 'বিজয়া দশমী',
    ta: 'விஜயதசமி / தசரா',
    te: 'దసరా / విజయదశమి',
    gu: 'દશેરા / વિજયાદશમી',
    kn: 'ದಸರಾ / ವಿಜಯದಶಮಿ',
    ml: 'വിജയദശമി / ദസറ',
    pa: 'ਦੁਸਹਿਰਾ',
    ur: 'دسہرہ',
  },
  diwali: {
    en: 'Diwali Mega Sale',
    hi: 'दिवाली महा सेल',
    mr: 'दिवाळी महा सेल',
    bn: 'দীপাবলি মেগা সেল',
    ta: 'தீபாவளி மெகா சேல்',
    te: 'దీపావళి మెగా సేల్',
    gu: 'દિવાળી મેગા સેલ',
    kn: 'ದೀಪಾವಳಿ ಮೆಗಾ ಸೇಲ್',
    ml: 'ദീപാവലി മെഗാ സെയിൽ',
    pa: 'ਦੀਵਾਲੀ ਮੇਗਾ ਸੇਲ',
    ur: 'دیوالی میگا سیل',
  },
  bhaidooj: {
    en: 'Bhai Dooj',
    hi: 'भाई दूज',
    mr: 'भाऊबीज',
    bn: 'ভাইফোঁটা',
    ta: 'பாய் தூஜ்',
    te: 'భగినీ హస్త భోజనం',
    gu: 'ભાઈબીજ',
    kn: 'ಭಾಯಿ ದೂಜ್',
    ml: 'ഭായി ദൂജ്',
    pa: 'ਭਾਈ ਦੂਜ',
    ur: 'بھائی دوج',
  },
  christmas: {
    en: 'Christmas Sale',
    hi: 'क्रिसमस सेल',
    mr: 'ख्रिसमस सेल',
    bn: 'বড়দিনের সেল',
    ta: 'கிறிஸ்துமஸ் சேல்',
    te: 'క్రిస్మస్ సేల్',
    gu: 'ક્રિસમસ સેલ',
    kn: 'ಕ್ರಿಸ್‌ಮಸ್ ಸೇಲ್',
    ml: 'ക്രിസ്മസ് സെയിൽ',
    pa: 'ਕ੍ਰਿਸਮਸ ਸੇਲ',
    ur: 'کرسمس سیل',
  },
  newYear2027: {
    en: 'New Year 2027',
    hi: 'नया साल 2027',
    mr: 'नवीन वर्ष 2027',
    bn: 'নববর্ষ ২০২৭',
    ta: 'புத்தாண்டு 2027',
    te: 'నూతన సంవత్సరం 2027',
    gu: 'નવું વર્ષ 2027',
    kn: 'ಹೊಸ ವರ್ಷ 2027',
    ml: 'പുതുവർഷം 2027',
    pa: 'ਨਵਾਂ ਸਾਲ 2027',
    ur: 'نیا سال 2027',
  },
};

function makeWishes(key: keyof typeof NAMES): Record<AppLanguage, string> {
  const n = NAMES[key];
  return {
    en: `Happy ${n.en}!`,
    hi: `${n.hi} की हार्दिक शुभकामनाएं!`,
    mr: `${n.mr} निमित्त हार्दिक शुभेच्छा!`,
    bn: `${n.bn}-র আন্তরিক শুভেচ্ছা!`,
    ta: `${n.ta} நல்வாழ்த்துகள்!`,
    te: `${n.te} శుభాకాంక్షలు!`,
    gu: `${n.gu} ની હાર્દિક શુભેચ્છાઓ!`,
    kn: `${n.kn} ಶುಭಾಶಯಗಳು!`,
    ml: `${n.ml} ആശംസകൾ!`,
    pa: `${n.pa} ਦੀਆਂ ਲੱਖ-ਲੱਖ ਵਧਾਈਆਂ!`,
    ur: `${n.ur} مبارک!`,
  };
}

const SEEDS: FestivalSeed[] = [
  // 2026 Indian & Maharashtra Calendar (verify dates with the official calendar)
  { id: 'sankranti-2026', date: '2026-01-14', emoji: '🪁', category: 'festivals', name: NAMES.sankranti, offerPct: 25, price: 899, wishes: makeWishes('sankranti') },
  { id: 'republic-2026', date: '2026-01-26', emoji: '🇮🇳', category: 'discounts', name: NAMES.republic, offerPct: 26, price: 299, wishes: makeWishes('republic') },
  { id: 'shivratri-2026', date: '2026-02-15', emoji: '🔱', category: 'festivals', name: NAMES.shivratri, offerPct: 20, price: 399, wishes: makeWishes('shivratri') },
  { id: 'holi-2026', date: '2026-03-04', emoji: '🎨', category: 'festivals', name: NAMES.holi, offerPct: 30, price: 499, wishes: makeWishes('holi') },
  { id: 'gudipadwa-2026', date: '2026-03-19', emoji: '🚩', category: 'festivals', name: NAMES.gudipadwa, offerPct: 25, price: 999, wishes: makeWishes('gudipadwa') },
  { id: 'eid-fitr-2026', date: '2026-03-20', emoji: '🌙', category: 'festivals', name: NAMES.eidFitr, offerPct: 25, price: 799, wishes: makeWishes('eidFitr') },
  { id: 'ramnavami-2026', date: '2026-03-26', emoji: '🙏', category: 'festivals', name: NAMES.ramNavami, offerPct: 20, price: 499, wishes: makeWishes('ramNavami') },
  { id: 'maharashtra-day-2026', date: '2026-05-01', emoji: '🪷', category: 'special_offers', name: NAMES.maharashtraDay, offerPct: 20, price: 399, wishes: makeWishes('maharashtraDay') },
  { id: 'eid-adha-2026', date: '2026-05-27', emoji: '🕌', category: 'festivals', name: NAMES.eidAdha, offerPct: 20, price: 699, wishes: makeWishes('eidAdha') },
  { id: 'ashadhi-2026', date: '2026-07-25', emoji: '🙏', category: 'festivals', name: NAMES.ashadhi, offerPct: 20, price: 499, wishes: makeWishes('ashadhi') },
  { id: 'independence-2026', date: '2026-08-15', emoji: '🇮🇳', category: 'discounts', name: NAMES.independence, offerPct: 25, price: 299, wishes: makeWishes('independence') },
  { id: 'rakhi-2026', date: '2026-08-28', emoji: '🎀', category: 'special_offers', name: NAMES.rakhi, offerPct: 25, price: 499, wishes: makeWishes('rakhi') },
  { id: 'janmashtami-2026', date: '2026-09-04', emoji: '🦚', category: 'festivals', name: NAMES.janmashtami, offerPct: 20, price: 399, wishes: makeWishes('janmashtami') },
  { id: 'ganesh-2026', date: '2026-09-14', emoji: '🐘', category: 'festivals', name: NAMES.ganesh, offerPct: 25, price: 599, wishes: makeWishes('ganesh') },
  { id: 'navratri-2026', date: '2026-10-11', emoji: '💃', category: 'festivals', name: NAMES.navratri, offerPct: 30, price: 799, wishes: makeWishes('navratri') },
  { id: 'dussehra-2026', date: '2026-10-20', emoji: '🏹', category: 'festivals', name: NAMES.dussehra, offerPct: 25, price: 899, wishes: makeWishes('dussehra') },
  { id: 'diwali-2026', date: '2026-11-08', emoji: '🪔', category: 'festivals', name: NAMES.diwali, offerPct: 30, price: 999, wishes: makeWishes('diwali') },
  { id: 'bhaidooj-2026', date: '2026-11-11', emoji: '🎁', category: 'special_offers', name: NAMES.bhaidooj, offerPct: 20, price: 499, wishes: makeWishes('bhaidooj') },
  { id: 'christmas-2026', date: '2026-12-25', emoji: '🎄', category: 'special_offers', name: NAMES.christmas, offerPct: 20, price: 399, wishes: makeWishes('christmas') },

  // 2027 Indian & Maharashtra Calendar (verify dates with the official calendar)
  { id: 'newyear-2027', date: '2027-01-01', emoji: '🎉', category: 'special_offers', name: NAMES.newYear2027, offerPct: 25, price: 599, wishes: makeWishes('newYear2027') },
  { id: 'sankranti-2027', date: '2027-01-14', emoji: '🪁', category: 'festivals', name: NAMES.sankranti, offerPct: 25, price: 899, wishes: makeWishes('sankranti') },
  { id: 'republic-2027', date: '2027-01-26', emoji: '🇮🇳', category: 'discounts', name: NAMES.republic, offerPct: 26, price: 299, wishes: makeWishes('republic') },
  { id: 'shivratri-2027', date: '2027-03-06', emoji: '🔱', category: 'festivals', name: NAMES.shivratri, offerPct: 20, price: 399, wishes: makeWishes('shivratri') },
  { id: 'eid-fitr-2027', date: '2027-03-10', emoji: '🌙', category: 'festivals', name: NAMES.eidFitr, offerPct: 25, price: 799, wishes: makeWishes('eidFitr') },
  { id: 'holi-2027', date: '2027-03-22', emoji: '🎨', category: 'festivals', name: NAMES.holi, offerPct: 30, price: 499, wishes: makeWishes('holi') },
  { id: 'gudipadwa-2027', date: '2027-04-07', emoji: '🚩', category: 'festivals', name: NAMES.gudipadwa, offerPct: 30, price: 1099, wishes: makeWishes('gudipadwa') },
  { id: 'ramnavami-2027', date: '2027-04-15', emoji: '🙏', category: 'festivals', name: NAMES.ramNavami, offerPct: 20, price: 499, wishes: makeWishes('ramNavami') },
  { id: 'maharashtra-day-2027', date: '2027-05-01', emoji: '🪷', category: 'special_offers', name: NAMES.maharashtraDay, offerPct: 20, price: 399, wishes: makeWishes('maharashtraDay') },
  { id: 'eid-adha-2027', date: '2027-05-17', emoji: '🕌', category: 'festivals', name: NAMES.eidAdha, offerPct: 20, price: 699, wishes: makeWishes('eidAdha') },
  { id: 'independence-2027', date: '2027-08-15', emoji: '🇮🇳', category: 'discounts', name: NAMES.independence, offerPct: 25, price: 299, wishes: makeWishes('independence') },
  { id: 'rakhi-2027', date: '2027-08-17', emoji: '🎀', category: 'special_offers', name: NAMES.rakhi, offerPct: 25, price: 499, wishes: makeWishes('rakhi') },
  { id: 'janmashtami-2027', date: '2027-08-25', emoji: '🦚', category: 'festivals', name: NAMES.janmashtami, offerPct: 20, price: 399, wishes: makeWishes('janmashtami') },
  { id: 'ganesh-2027', date: '2027-09-04', emoji: '🐘', category: 'festivals', name: NAMES.ganesh, offerPct: 25, price: 599, wishes: makeWishes('ganesh') },
  { id: 'navratri-2027', date: '2027-09-30', emoji: '💃', category: 'festivals', name: NAMES.navratri, offerPct: 30, price: 799, wishes: makeWishes('navratri') },
  { id: 'dussehra-2027', date: '2027-10-09', emoji: '🏹', category: 'festivals', name: NAMES.dussehra, offerPct: 25, price: 899, wishes: makeWishes('dussehra') },
  { id: 'diwali-2027', date: '2027-10-29', emoji: '🪔', category: 'festivals', name: NAMES.diwali, offerPct: 30, price: 999, wishes: makeWishes('diwali') },
  { id: 'bhaidooj-2027', date: '2027-10-31', emoji: '🎁', category: 'special_offers', name: NAMES.bhaidooj, offerPct: 20, price: 499, wishes: makeWishes('bhaidooj') },
  { id: 'christmas-2027', date: '2027-12-25', emoji: '🎄', category: 'special_offers', name: NAMES.christmas, offerPct: 20, price: 399, wishes: makeWishes('christmas') },
];

export const FESTIVALS_CALENDAR: FestivalEvent[] = SEEDS.map((s) => ({
  id: s.id,
  name: s.name,
  date: s.date,
  emoji: s.emoji,
  category: s.category,
  suggestedText: buildSuggestedTexts(s),
}));

function parseLocalIsoDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

export function getLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;
}

export function getDaysUntil(isoDate: string, now: Date): number {
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = parseLocalIsoDate(isoDate);
  const diffMs = target.getTime() - todayMidnight.getTime();
  return Math.round(diffMs / 86400000);
}

export function getUpcomingFestivals(now: Date = new Date()): UpcomingFestivalItem[] {
  return FESTIVALS_CALENDAR.map((event) => ({
    ...event,
    daysUntil: getDaysUntil(event.date, now),
  }))
    .filter((event) => event.daysUntil >= 0)
    .sort((a, b) => a.daysUntil - b.daysUntil);
}

export function formatFestivalDate(isoDate: string, lang: AppLanguage): string {
  return formatLocalizedDate(parseLocalIsoDate(isoDate), lang, {
    day: 'numeric',
    month: 'short',
  });
}

export function formatFestivalMonthYear(isoDate: string, lang: AppLanguage): string {
  return formatLocalizedDate(parseLocalIsoDate(isoDate), lang, {
    month: 'long',
    year: 'numeric',
  });
}
