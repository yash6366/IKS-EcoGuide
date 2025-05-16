
'use client';

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';

// Define available languages and a type for language codes
type LanguageCode = 'en' | 'hi';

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
        if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'hi')) {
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
