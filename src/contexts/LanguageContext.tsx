
'use client';

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';

// Define available languages and a type for language codes
type LanguageCode = 'en' | 'hi' | 'bn' | 'ta' | 'te' | 'mr' | 'gu' | 'kn' | 'ml' | 'pa' | 'ur'; // Added more languages

interface Translations {
  [key: string]: string;
}

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (language: LanguageCode) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Store translations in memory. In a real app, these would come from JSON files or an API.
const translationsData: Record<LanguageCode, Translations> = {
  en: {
    appName: 'IKS EcoGuide',
    tagline: 'Promoting sustainable practices inspired by Indian Knowledge Systems.',
    dashboardTitle: 'Dashboard',
    learnIKSTitle: 'Learn IKS',
    quizzesTitle: 'Quizzes',
    dailyTipsTitle: 'Daily Tips',
    traditionalGamesTitle: 'Traditional Games',
    iksLocationsTitle: 'Explore IKS Locations',
    iksLibraryTitle: 'IKS Library',
    myProfileTitle: 'My Profile',
    settingsTitle: 'Settings',
    todaysWisdom: "Today's IKS Wisdom",
    switchLanguage: "Switch Language",
    english: "English",
    hindi: "हिन्दी",
    bengali: "বাংলা",
    tamil: "தமிழ்",
    telugu: "తెలుగు",
    marathi: "मराठी",
    gujarati: "ગુજરાતી",
    kannada: "ಕನ್ನಡ",
    malayalam: "മലയാളം",
    punjabi: "ਪੰਜਾਬੀ",
    urdu: "اردو",
  },
  hi: {
    appName: 'IKS इकोगाइड',
    tagline: 'भारतीय ज्ञान प्रणालियों से प्रेरित सतत प्रथाओं को बढ़ावा देना।',
    dashboardTitle: 'डैशबोर्ड',
    learnIKSTitle: 'IKS सीखें',
    quizzesTitle: 'प्रश्नोत्तरी',
    dailyTipsTitle: 'दैनिक सुझाव',
    traditionalGamesTitle: 'पारंपरिक खेल',
    iksLocationsTitle: 'IKS स्थान खोजें',
    iksLibraryTitle: 'IKS पुस्तकालय',
    myProfileTitle: 'मेरी प्रोफाइल',
    settingsTitle: 'सेटिंग्स',
    todaysWisdom: "आज का IKS ज्ञान",
    switchLanguage: "भाषा बदलें",
    english: "English",
    hindi: "हिन्दी",
    bengali: "বাংলা",
    tamil: "தமிழ்",
    telugu: "తెలుగు",
    marathi: "मराठी",
    gujarati: "ગુજરાતી",
    kannada: "ಕನ್ನಡ",
    malayalam: "മലയാളം",
    punjabi: "ਪੰਜਾਬੀ",
    urdu: "اردو",
  },
  bn: { // Bengali - Placeholder Translations
    appName: 'IKS ইকো-গাইড (bn)',
    tagline: 'ভারতীয় জ্ঞান ব্যবস্থা থেকে অনুপ্রাণিত টেকসই অনুশীলনের প্রচার। (bn)',
    dashboardTitle: 'ড্যাশবোর্ড (bn)',
    learnIKSTitle: 'IKS শিখুন (bn)',
    quizzesTitle: 'কুইজ (bn)',
    dailyTipsTitle: 'দৈনিক টিপস (bn)',
    traditionalGamesTitle: 'ঐতিহ্যবাহী গেম (bn)',
    iksLocationsTitle: 'IKS অবস্থানগুলি অন্বেষণ করুন (bn)',
    iksLibraryTitle: 'IKS লাইব্রেরি (bn)',
    myProfileTitle: 'আমার প্রোফাইল (bn)',
    settingsTitle: 'সেটিংস (bn)',
    todaysWisdom: "আজকের IKS প্রজ্ঞা (bn)",
    switchLanguage: "ভাষা পরিবর্তন করুন (bn)",
    english: "English (bn)",
    hindi: "हिन्दी (bn)",
    bengali: "বাংলা (bn)",
    tamil: "தமிழ் (bn)",
    telugu: "తెలుగు (bn)",
    marathi: "मराठी (bn)",
    gujarati: "ગુજરાતી (bn)",
    kannada: "ಕನ್ನಡ (bn)",
    malayalam: "മലയാളം (bn)",
    punjabi: "ਪੰਜਾਬੀ (bn)",
    urdu: "اردو (bn)",
  },
  ta: { // Tamil - Placeholder Translations
    appName: 'IKS சுற்றுச்சூழல் வழிகாட்டி (ta)',
    tagline: 'இந்திய அறிவு அமைப்புகளால் ஈர்க்கப்பட்ட நிலையான நடைமுறைகளை ஊக்குவித்தல். (ta)',
    dashboardTitle: 'முதன்மைப் பக்கம் (ta)',
    learnIKSTitle: 'IKS கற்கவும் (ta)',
    quizzesTitle: 'வினாடி வினாக்கள் (ta)',
    dailyTipsTitle: 'தினசரி குறிப்புகள் (ta)',
    traditionalGamesTitle: 'பாரம்பரிய விளையாட்டுகள் (ta)',
    iksLocationsTitle: 'IKS இடங்களை ஆராயுங்கள் (ta)',
    iksLibraryTitle: 'IKS நூலகம் (ta)',
    myProfileTitle: 'எனது சுயவிவரம் (ta)',
    settingsTitle: 'அமைப்புகள் (ta)',
    todaysWisdom: "இன்றைய IKS ஞானம் (ta)",
    switchLanguage: "மொழியை மாற்றவும் (ta)",
    english: "English (ta)",
    hindi: "हिन्दी (ta)",
    bengali: "বাংলা (ta)",
    tamil: "தமிழ் (ta)",
    telugu: "తెలుగు (ta)",
    marathi: "मराठी (ta)",
    gujarati: "ગુજરાતી (ta)",
    kannada: "ಕನ್ನಡ (ta)",
    malayalam: "മലയാളം (ta)",
    punjabi: "ਪੰਜਾਬੀ (ta)",
    urdu: "اردو (ta)",
  },
  te: { // Telugu - Placeholder Translations
    appName: 'IKS పర్యావరణ మార్గదర్శి (te)',
    tagline: 'భారతీయ జ్ఞాన వ్యవస్థల నుండి ప్రేరణ పొందిన స్థిరమైన పద్ధతులను ప్రోత్సహించడం. (te)',
    dashboardTitle: 'డాష్‌బోర్డ్ (te)',
    learnIKSTitle: 'IKS నేర్చుకోండి (te)',
    quizzesTitle: 'క్విజ్‌లు (te)',
    dailyTipsTitle: 'రోజువారీ చిట్కాలు (te)',
    traditionalGamesTitle: 'సాంప్రదాయ ఆటలు (te)',
    iksLocationsTitle: 'IKS స్థానాలను అన్వేషించండి (te)',
    iksLibraryTitle: 'IKS లైబ్రరీ (te)',
    myProfileTitle: 'నా ప్రొఫైల్ (te)',
    settingsTitle: 'సెట్టింగ్‌లు (te)',
    todaysWisdom: "నేటి IKS జ్ఞానం (te)",
    switchLanguage: "భాషను మార్చండి (te)",
    english: "English (te)",
    hindi: "हिन्दी (te)",
    bengali: "বাংলা (te)",
    tamil: "தமிழ் (te)",
    telugu: "తెలుగు (te)",
    marathi: "मराठी (te)",
    gujarati: "ગુજરાતી (te)",
    kannada: "ಕನ್ನಡ (te)",
    malayalam: "മലയാളം (te)",
    punjabi: "ਪੰਜਾਬੀ (te)",
    urdu: "اردو (te)",
  },
  mr: { // Marathi - Placeholder Translations
    appName: 'IKS इकोगाईड (mr)',
    tagline: 'भारतीय ज्ञान प्रणालींपासून प्रेरित शाश्वत पद्धतींना प्रोत्साहन देणे. (mr)',
    dashboardTitle: 'डॅशबोर्ड (mr)',
    learnIKSTitle: 'IKS शिका (mr)',
    quizzesTitle: 'प्रश्नोत्तरी (mr)',
    dailyTipsTitle: 'दैनिक टिपा (mr)',
    traditionalGamesTitle: 'पारंपारिक खेळ (mr)',
    iksLocationsTitle: 'IKS स्थाने एक्सप्लोर करा (mr)',
    iksLibraryTitle: 'IKS लायब्ररी (mr)',
    myProfileTitle: 'माझे प्रोफाइल (mr)',
    settingsTitle: 'सेटिंग्ज (mr)',
    todaysWisdom: "आजचे IKS ज्ञान (mr)",
    switchLanguage: "भाषा बदला (mr)",
    english: "English (mr)",
    hindi: "हिन्दी (mr)",
    bengali: "বাংলা (mr)",
    tamil: "தமிழ் (mr)",
    telugu: "తెలుగు (mr)",
    marathi: "मराठी (mr)",
    gujarati: "ગુજરાતી (mr)",
    kannada: "ಕನ್ನಡ (mr)",
    malayalam: "മലയാളം (mr)",
    punjabi: "ਪੰਜਾਬੀ (mr)",
    urdu: "اردو (mr)",
  },
  gu: { // Gujarati - Placeholder Translations
    appName: 'IKS ઇકોગાઇડ (gu)',
    tagline: 'ભારતીય જ્ઞાન પ્રણાલીઓથી પ્રેરિત ટકાઉ પદ્ધતિઓનો પ્રચાર. (gu)',
    dashboardTitle: 'ડેશબોર્ડ (gu)',
    learnIKSTitle: 'IKS શીખો (gu)',
    quizzesTitle: 'ક્વિઝ (gu)',
    dailyTipsTitle: 'દૈનિક ટિપ્સ (gu)',
    traditionalGamesTitle: 'પારંપરિક રમતો (gu)',
    iksLocationsTitle: 'IKS સ્થાનોનું અન્વેષણ કરો (gu)',
    iksLibraryTitle: 'IKS લાઇબ્રેરી (gu)',
    myProfileTitle: 'મારી પ્રોફાઇલ (gu)',
    settingsTitle: 'સેટિંગ્સ (gu)',
    todaysWisdom: "આજનું IKS જ્ઞાન (gu)",
    switchLanguage: "ભાષા બદલો (gu)",
    english: "English (gu)",
    hindi: "हिन्दी (gu)",
    bengali: "বাংলা (gu)",
    tamil: "தமிழ் (gu)",
    telugu: "తెలుగు (gu)",
    marathi: "मराठी (gu)",
    gujarati: "ગુજરાતી (gu)",
    kannada: "ಕನ್ನಡ (gu)",
    malayalam: "മലയാളം (gu)",
    punjabi: "ਪੰਜਾਬੀ (gu)",
    urdu: "اردو (gu)",
  },
  kn: { // Kannada - Placeholder Translations
    appName: 'IKS ಪರಿಸರ ಮಾರ್ಗದರ್ಶಿ (kn)',
    tagline: 'ಭಾರತೀಯ ಜ್ಞಾನ ವ್ಯವಸ್ಥೆಗಳಿಂದ ಪ್ರೇರಿತವಾದ ಸುಸ್ಥಿರ ಅಭ್ಯಾಸಗಳನ್ನು ಉತ್ತೇಜಿಸುವುದು. (kn)',
    dashboardTitle: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ (kn)',
    learnIKSTitle: 'IKS ಕಲಿಯಿರಿ (kn)',
    quizzesTitle: 'ರಸಪ್ರಶ್ನೆಗಳು (kn)',
    dailyTipsTitle: 'ದೈನಂದಿನ ಸಲಹೆಗಳು (kn)',
    traditionalGamesTitle: 'ಸಾಂಪ್ರದಾಯಿಕ ಆಟಗಳು (kn)',
    iksLocationsTitle: 'IKS ಸ್ಥಳಗಳನ್ನು ಅನ್ವೇಷಿಸಿ (kn)',
    iksLibraryTitle: 'IKS ಗ್ರಂಥಾಲಯ (kn)',
    myProfileTitle: 'ನನ್ನ ಪ್ರೊಫೈಲ್ (kn)',
    settingsTitle: 'ಸಂಯೋಜನೆಗಳು (kn)',
    todaysWisdom: "ಇಂದಿನ IKS ಜ್ಞಾನ (kn)",
    switchLanguage: "ಭಾಷೆ ಬದಲಿಸಿ (kn)",
    english: "English (kn)",
    hindi: "हिन्दी (kn)",
    bengali: "বাংলা (kn)",
    tamil: "தமிழ் (kn)",
    telugu: "తెలుగు (kn)",
    marathi: "मराठी (kn)",
    gujarati: "ગુજરાતી (kn)",
    kannada: "ಕನ್ನಡ (kn)",
    malayalam: "മലയാളം (kn)",
    punjabi: "ਪੰਜਾਬੀ (kn)",
    urdu: "اردو (kn)",
  },
  ml: { // Malayalam - Placeholder Translations
    appName: 'IKS ഇക്കോ-ഗൈഡ് (ml)',
    tagline: 'ഇന്ത്യൻ വിജ്ഞാന സമ്പ്രദായങ്ങളിൽ നിന്ന് പ്രചോദനം ഉൾക്കൊണ്ട് സുസ്ഥിരമായ രീതികൾ പ്രോത്സാഹിപ്പിക്കുന്നു. (ml)',
    dashboardTitle: 'ഡാഷ്‌ബോർഡ് (ml)',
    learnIKSTitle: 'IKS പഠിക്കുക (ml)',
    quizzesTitle: 'ക്വിസുകൾ (ml)',
    dailyTipsTitle: 'ദിവസേനയുള്ള നുറുങ്ങുകൾ (ml)',
    traditionalGamesTitle: 'പരമ്പരാഗത ഗെയിമുകൾ (ml)',
    iksLocationsTitle: 'IKS സ്ഥലങ്ങൾ പര്യവേക്ഷണം ചെയ്യുക (ml)',
    iksLibraryTitle: 'IKS ലൈബ്രറി (ml)',
    myProfileTitle: 'എന്റെ പ്രൊഫൈൽ (ml)',
    settingsTitle: 'ക്രമീകരണങ്ങൾ (ml)',
    todaysWisdom: "ഇന്നത്തെ IKS ജ്ഞാനം (ml)",
    switchLanguage: "ഭാഷ മാറ്റുക (ml)",
    english: "English (ml)",
    hindi: "हिन्दी (ml)",
    bengali: "বাংলা (ml)",
    tamil: "தமிழ் (ml)",
    telugu: "తెలుగు (ml)",
    marathi: "मराठी (ml)",
    gujarati: "ગુજરાતી (ml)",
    kannada: "ಕನ್ನಡ (ml)",
    malayalam: "മലയാളം (ml)",
    punjabi: "ਪੰਜਾਬੀ (ml)",
    urdu: "اردو (ml)",
  },
  pa: { // Punjabi - Placeholder Translations
    appName: 'IKS ਈਕੋ-ਗਾਈਡ (pa)',
    tagline: 'ਭਾਰਤੀ ਗਿਆਨ ਪ੍ਰਣਾਲੀਆਂ ਤੋਂ ਪ੍ਰੇਰਿਤ ਟਿਕਾਊ ਅਭਿਆਸਾਂ ਨੂੰ ਉਤਸ਼ਾਹਿਤ ਕਰਨਾ। (pa)',
    dashboardTitle: 'ਡੈਸ਼ਬੋਰਡ (pa)',
    learnIKSTitle: 'IKS ਸਿੱਖੋ (pa)',
    quizzesTitle: 'ਕਵਿਜ਼ (pa)',
    dailyTipsTitle: 'ਰੋਜ਼ਾਨਾ ਸੁਝਾਅ (pa)',
    traditionalGamesTitle: 'ਰਵਾਇਤੀ ਖੇਡਾਂ (pa)',
    iksLocationsTitle: 'IKS ਸਥਾਨਾਂ ਦੀ ਪੜਚੋਲ ਕਰੋ (pa)',
    iksLibraryTitle: 'IKS ਲਾਇਬ੍ਰੇਰੀ (pa)',
    myProfileTitle: 'ਮੇਰੀ ਪ੍ਰੋਫਾਈਲ (pa)',
    settingsTitle: 'ਸੈਟਿੰਗਾਂ (pa)',
    todaysWisdom: "ਅੱਜ ਦਾ IKS ਗਿਆਨ (pa)",
    switchLanguage: "ਭਾਸ਼ਾ ਬਦਲੋ (pa)",
    english: "English (pa)",
    hindi: "हिन्दी (pa)",
    bengali: "বাংলা (pa)",
    tamil: "தமிழ் (pa)",
    telugu: "తెలుగు (pa)",
    marathi: "मराठी (pa)",
    gujarati: "ગુજરાતી (pa)",
    kannada: "ಕನ್ನಡ (pa)",
    malayalam: "മലയാളം (pa)",
    punjabi: "ਪੰਜਾਬੀ (pa)",
    urdu: "اردو (pa)",
  },
  ur: { // Urdu - Placeholder Translations
    appName: 'IKS ایکو گائیڈ (ur)',
    tagline: 'ہندوستانی علمی نظام سے متاثر پائیدار طریقوں کو فروغ دینا۔ (ur)',
    dashboardTitle: 'ڈیش بورڈ (ur)',
    learnIKSTitle: 'IKS سیکھیں (ur)',
    quizzesTitle: 'کوئز (ur)',
    dailyTipsTitle: 'روزانہ تجاویز (ur)',
    traditionalGamesTitle: 'روایتی کھیل (ur)',
    iksLocationsTitle: 'IKS مقامات دریافت کریں (ur)',
    iksLibraryTitle: 'IKS لائبریری (ur)',
    myProfileTitle: 'میرا پروفائل (ur)',
    settingsTitle: 'ترتیبات (ur)',
    todaysWisdom: "آج کی IKS حکمت (ur)",
    switchLanguage: "زبان تبدیل کریں (ur)",
    english: "English (ur)",
    hindi: "हिन्दी (ur)",
    bengali: "বাংলা (ur)",
    tamil: "தமிழ் (ur)",
    telugu: "తెలుగు (ur)",
    marathi: "मराठी (ur)",
    gujarati: "ગુજરાતી (ur)",
    kannada: "ಕನ್ನಡ (ur)",
    malayalam: "മലയാളം (ur)",
    punjabi: "ਪੰਜਾਬੀ (ur)",
    urdu: "اردو (ur)",
  },
};

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>('en'); // Default to English

  useEffect(() => {
    // Attempt to load saved language from localStorage
    if (typeof window !== 'undefined') {
        const savedLanguage = localStorage.getItem('iks-ecoguide-lang') as LanguageCode;
        if (savedLanguage && ['en', 'hi', 'bn', 'ta', 'te', 'mr', 'gu', 'kn', 'ml', 'pa', 'ur'].includes(savedLanguage)) {
            setLanguageState(savedLanguage);
        }
    }
  }, []);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
        localStorage.setItem('iks-ecoguide-lang', lang);
    }
  }, []);

  const t = useCallback((key: string): string => {
    return translationsData[language]?.[key] || translationsData['en']?.[key] || key; // Fallback to English then to key
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
