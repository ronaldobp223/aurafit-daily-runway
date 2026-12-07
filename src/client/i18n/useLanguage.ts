import { createContext, useContext } from 'react';
import type { Language } from '../../shared/types';

export const LANG_STORAGE_KEY = 'af_lang';

export type LanguageContextValue = {
  lang: Language;
  setLang: (next: Language) => void;
  toggleLang: () => void;
  isVi: boolean;
};

export const readInitialLanguage = (): Language => {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'vi') {
      return saved;
    }
  } catch {
    // Ignore sandboxed storage restrictions
  }
  if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('vi')) {
    return 'vi';
  }
  return 'en';
};

export const persistLanguage = (next: Language): void => {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch {
    // Ignore sandboxed storage restrictions
  }
};

export const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  toggleLang: () => {},
  isVi: false,
});

export const useLanguage = (): LanguageContextValue => useContext(LanguageContext);
