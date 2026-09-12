import React, { createContext, useContext, useState, useEffect } from 'react';
import { LanguageCode } from '../types';
import {
  SUPPORTED_LANGUAGES,
  getTranslation,
  getLanguageMeta,
  getTranslatedServiceName,
  getTranslatedStatus,
  LanguageMeta,
} from '../data/translations';

interface LanguageContextType {
  currentLang: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  tService: (serviceName: string) => string;
  tStatus: (status: string) => string;
  languageMeta: LanguageMeta;
  supportedLanguages: LanguageMeta[];
  voiceLanguageCode: string;
}

const STORAGE_KEY = 'coopconnect_language';
const LEGACY_STORAGE_KEY = 'sahayogsetu_language';

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode; initialLang?: LanguageCode }> = ({
  children,
  initialLang,
}) => {
  const [currentLang, setCurrentLangState] = useState<LanguageCode>(() => {
    if (initialLang) return initialLang;
    try {
      const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
        return saved as LanguageCode;
      }
    } catch {
      // localStorage may not be available in strict sandboxes
    }
    return 'en';
  });

  const setLanguage = (lang: LanguageCode) => {
    setCurrentLangState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
      document.documentElement.lang = lang;
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    try {
      document.documentElement.lang = currentLang;
    } catch {
      // ignore
    }
  }, [currentLang]);

  const t = (key: string, params?: Record<string, string | number>) => {
    return getTranslation(currentLang, key, params);
  };

  const tService = (serviceName: string) => {
    return getTranslatedServiceName(serviceName, currentLang);
  };

  const tStatus = (status: string) => {
    return getTranslatedStatus(status, currentLang);
  };

  const languageMeta = getLanguageMeta(currentLang);

  return (
    <LanguageContext.Provider
      value={{
        currentLang,
        setLanguage,
        t,
        tService,
        tStatus,
        languageMeta,
        supportedLanguages: SUPPORTED_LANGUAGES,
        voiceLanguageCode: languageMeta.voiceCode,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    // Return a safe fallback if used outside provider
    const fallbackLang: LanguageCode = 'en';
    return {
      currentLang: fallbackLang,
      setLanguage: () => {},
      t: (key: string, params?: Record<string, string | number>) => getTranslation(fallbackLang, key, params),
      tService: (serviceName: string) => getTranslatedServiceName(serviceName, fallbackLang),
      tStatus: (status: string) => getTranslatedStatus(status, fallbackLang),
      languageMeta: getLanguageMeta(fallbackLang),
      supportedLanguages: SUPPORTED_LANGUAGES,
      voiceLanguageCode: 'en-IN',
    };
  }
  return context;
};
