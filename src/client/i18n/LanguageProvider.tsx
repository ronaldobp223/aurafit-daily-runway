import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Language } from '../../shared/types';
import { sfx } from '../utils/sfx';
import {
  LANG_STORAGE_KEY,
  LanguageContext,
  persistLanguage,
  readInitialLanguage,
  useLanguage,
} from './useLanguage';

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Language>(() => readInitialLanguage());

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    persistLanguage(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: Language = prev === 'en' ? 'vi' : 'en';
      persistLanguage(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === LANG_STORAGE_KEY && (e.newValue === 'en' || e.newValue === 'vi')) {
        setLangState(e.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      toggleLang,
      isVi: lang === 'vi',
    }),
    [lang, setLang, toggleLang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const LanguageSwitcher = ({ variant = 'light' }: { variant?: 'light' | 'dark' }) => {
  const { lang, setLang } = useLanguage();

  const handleSelect = (target: Language) => {
    sfx.click();
    if (target === lang) {
      setLang(lang === 'en' ? 'vi' : 'en');
    } else {
      setLang(target);
    }
  };

  return (
    <div
      role="group"
      aria-label={lang === 'vi' ? 'Chuyển đổi ngôn ngữ' : 'Switch language'}
      className={`inline-flex items-center rounded-xs border-2 border-[#18181b] p-0.5 font-pixel text-[9px] font-black shadow-[2px_2px_0_#18181b] ${
        variant === 'dark' ? 'bg-[#0f172a]' : 'bg-white'
      }`}
    >
      <button
        type="button"
        onClick={() => handleSelect('en')}
        title="Switch to English"
        className={`px-1.5 py-0.5 rounded-xs cursor-pointer transition ${
          lang === 'en'
            ? 'bg-amber-300 text-[#18181b]'
            : variant === 'dark'
              ? 'text-slate-300 hover:text-white'
              : 'text-slate-600 hover:text-[#18181b]'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => handleSelect('vi')}
        title="Chuyển sang Tiếng Việt"
        className={`px-1.5 py-0.5 rounded-xs cursor-pointer transition ${
          lang === 'vi'
            ? 'bg-amber-300 text-[#18181b]'
            : variant === 'dark'
              ? 'text-slate-300 hover:text-white'
              : 'text-slate-600 hover:text-[#18181b]'
        }`}
      >
        VI
      </button>
    </div>
  );
};
