import { createContext, useContext } from 'react';
import {
  LANGUAGE_META_BY_CODE,
  REGION_META_BY_ID,
  SUPPORTED_LANGUAGES,
  UI_STRINGS,
  detectRegionFromLocaleAndTz,
  isSupportedLanguage,
  isSupportedRegion,
} from '../../shared/i18nGlobal';
import type { LanguageMeta, RegionMeta, UiStrings } from '../../shared/i18nGlobal';
import type { Language, QuizRegion } from '../../shared/types';

export const LANG_STORAGE_KEY = 'af_lang';
export const REGION_STORAGE_KEY = 'af_region_pref';

export type RegionPreference = QuizRegion | 'auto';

export type LanguageContextValue = {
  lang: Language;
  setLang: (next: Language) => void;
  toggleLang: () => void;
  isVi: boolean;
  region: QuizRegion;
  regionPref: RegionPreference;
  setRegionPref: (next: RegionPreference) => void;
  langMeta: LanguageMeta;
  regionMeta: RegionMeta;
  ui: UiStrings;
};

export const detectBrowserTimezoneAndLocaleRegion = (): QuizRegion => {
  try {
    const loc = typeof navigator !== 'undefined' ? navigator.language : '';
    const tz =
      typeof Intl !== 'undefined'
        ? Intl.DateTimeFormat().resolvedOptions().timeZone
        : '';
    return detectRegionFromLocaleAndTz(loc, tz);
  } catch {
    return 'us_uk';
  }
};

export const readInitialLanguage = (): Language => {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (isSupportedLanguage(saved)) {
      return saved;
    }
  } catch {
    // Ignore sandboxed storage restrictions
  }
  if (typeof navigator !== 'undefined') {
    const nav = (navigator.language ?? '').toLowerCase();
    for (const entry of SUPPORTED_LANGUAGES) {
      if (entry.code !== 'en' && nav.startsWith(entry.code)) {
        return entry.code;
      }
    }
  }
  return 'en';
};

export const readInitialRegionPreference = (): RegionPreference => {
  try {
    const saved = window.localStorage.getItem(REGION_STORAGE_KEY);
    if (saved === 'auto') return 'auto';
    if (isSupportedRegion(saved)) return saved;
  } catch {
    // Ignore sandboxed storage restrictions
  }
  return 'auto';
};

export const persistLanguage = (next: Language): void => {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch {
    // Ignore sandboxed storage restrictions
  }
};

export const persistRegionPreference = (next: RegionPreference): void => {
  try {
    window.localStorage.setItem(REGION_STORAGE_KEY, next);
  } catch {
    // Ignore sandboxed storage restrictions
  }
};

export const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  toggleLang: () => {},
  isVi: false,
  region: 'us_uk',
  regionPref: 'auto',
  setRegionPref: () => {},
  langMeta: LANGUAGE_META_BY_CODE.en,
  regionMeta: REGION_META_BY_ID.us_uk,
  ui: UI_STRINGS.en,
});

export const useLanguage = (): LanguageContextValue => useContext(LanguageContext);
