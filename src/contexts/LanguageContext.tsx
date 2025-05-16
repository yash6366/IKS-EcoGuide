
'use client';

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';

// Define available languages and a type for language codes
type LanguageCode = 'en' | 'hi' | 'bn' | 'ta' | 'te'; // Added bn, ta, te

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
    english: "English",
    hindi: "हिन्दी",
    bengali: "বাংলা",
    tamil: "தமிழ்",
    telugu: "తెలుగు",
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
    english: "English",
    hindi: "हिन्दी",
    bengali: "বাংলা",
    tamil: "தமிழ்",
    telugu: "తెలుగు",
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
    english: "English",
    hindi: "हिन्दी",
    bengali: "বাংলা",
    tamil: "தமிழ்",
    telugu: "తెలుగు",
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
        if (savedLanguage && ['en', 'hi', 'bn', 'ta', 'te'].includes(savedLanguage)) {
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
    return translationsData[language]?.[key] || key; // Fallback to key if translation is missing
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
