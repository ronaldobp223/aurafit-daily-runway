import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  LANGUAGE_META_BY_CODE,
  REGION_META_BY_ID,
  SUPPORTED_LANGUAGES,
  SUPPORTED_REGIONS,
  UI_STRINGS,
  isSupportedLanguage,
  isSupportedRegion,
  resolveEffectiveRegion,
} from '../../shared/i18nGlobal';
import type { Language } from '../../shared/types';
import { sfx } from '../utils/sfx';
import {
  LANG_STORAGE_KEY,
  LanguageContext,
  REGION_STORAGE_KEY,
  detectBrowserTimezoneAndLocaleRegion,
  persistLanguage,
  persistRegionPreference,
  readInitialLanguage,
  readInitialRegionPreference,
  useLanguage,
} from './useLanguage';
import type { RegionPreference } from './useLanguage';

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Language>(() => readInitialLanguage());
  const [regionPref, setRegionPrefState] = useState<RegionPreference>(() =>
    readInitialRegionPreference()
  );
  const [detectedBrowserRegion] = useState(() => detectBrowserTimezoneAndLocaleRegion());

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    persistLanguage(next);
  }, []);

  const setRegionPref = useCallback((next: RegionPreference) => {
    setRegionPrefState(next);
    persistRegionPreference(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const curIdx = SUPPORTED_LANGUAGES.findIndex((l) => l.code === prev);
      const next = SUPPORTED_LANGUAGES[(curIdx + 1) % SUPPORTED_LANGUAGES.length]!.code;
      persistLanguage(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === LANG_STORAGE_KEY && isSupportedLanguage(e.newValue)) {
        setLangState(e.newValue);
      } else if (e.key === REGION_STORAGE_KEY) {
        if (e.newValue === 'auto' || isSupportedRegion(e.newValue)) {
          setRegionPrefState(e.newValue);
        }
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

  const region = resolveEffectiveRegion(lang, regionPref, detectedBrowserRegion);
  const langMeta = LANGUAGE_META_BY_CODE[lang];
  const regionMeta = REGION_META_BY_ID[region];
  const ui = UI_STRINGS[lang];

  const value = useMemo(
    () => ({
      lang,
      setLang,
      toggleLang,
      isVi: lang === 'vi',
      region,
      regionPref,
      setRegionPref,
      langMeta,
      regionMeta,
      ui,
    }),
    [lang, setLang, toggleLang, region, regionPref, setRegionPref, langMeta, regionMeta, ui]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const LanguageSwitcher = ({ variant = 'light' }: { variant?: 'light' | 'dark' }) => {
  const { lang, setLang, region, regionPref, setRegionPref, regionMeta, ui } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDocDown = (ev: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(ev.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleSelectLanguage = (target: Language) => {
    sfx.click();
    setLang(target);
  };

  const handleSelectRegion = (target: RegionPreference) => {
    sfx.click();
    setRegionPref(target);
  };

  return (
    <div ref={rootRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => {
          sfx.click();
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={`${ui.langMenuTitle} • ${regionMeta.names[lang]}`}
        className={`pixel-btn inline-flex items-center gap-1 px-2 py-0.5 font-pixel text-[10px] font-black cursor-pointer ${
          variant === 'dark'
            ? 'bg-[#0f172a] text-amber-200 hover:bg-slate-800 border-amber-300/80'
            : 'bg-amber-200 text-[#18181b] hover:bg-amber-300'
        }`}
      >
        <span>{regionMeta.flag}</span>
        <span>{lang.toUpperCase()}</span>
        <span className="text-[8px] opacity-80">▾</span>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label={ui.langMenuTitle}
          className="absolute right-0 mt-1.5 w-72 sm:w-80 z-50 pixel-panel bg-[#fffbeb] text-[#18181b] p-2.5 space-y-2.5 shadow-[4px_4px_0_#18181b]"
        >
          {/* 1. 8 Reddit Top Languages */}
          <div className="space-y-1">
            <div className="flex items-center justify-between border-b border-[#18181b]/20 pb-1">
              <span className="font-pixel text-[9px] font-black text-indigo-950">
                {ui.langMenuTitle}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="font-pixel text-[9px] px-1.5 py-0.2 rounded-xs bg-rose-200 border border-[#18181b] font-black cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1">
              {SUPPORTED_LANGUAGES.map((item) => {
                const active = lang === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleSelectLanguage(item.code)}
                    className={`rounded-xs border-2 border-[#18181b] px-2 py-1 text-left cursor-pointer transition ${
                      active
                        ? 'bg-amber-300 text-[#18181b] shadow-[2px_2px_0_#18181b]'
                        : 'bg-white hover:bg-amber-50 text-[#18181b]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-pixel text-[10px] font-black truncate">
                        {item.flag} {item.nativeName}
                      </span>
                      <span className="font-pixel text-[8px] font-black opacity-75">
                        {item.shortLabel}
                      </span>
                    </div>
                    <span className="block font-sans text-[8px] font-semibold text-slate-600 truncate">
                      {item.redditCommunity}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. User Country / Regional Trivia Pool Selector */}
          <div className="space-y-1 pt-1 border-t-2 border-[#18181b]/15">
            <div className="flex items-center justify-between gap-1">
              <span className="font-pixel text-[9px] font-black text-emerald-950">
                {ui.regionMenuTitle}
              </span>
              <button
                type="button"
                onClick={() => handleSelectRegion('auto')}
                className={`font-pixel text-[8px] px-1.5 py-0.5 rounded-xs border border-[#18181b] font-black cursor-pointer ${
                  regionPref === 'auto'
                    ? 'bg-emerald-300 text-[#18181b]'
                    : 'bg-white text-slate-700 hover:bg-emerald-50'
                }`}
              >
                {ui.autoRegionLabel}
              </button>
            </div>

            <div className="flex flex-wrap gap-1">
              {SUPPORTED_REGIONS.map((reg) => {
                const isEffective = region === reg.id;
                const isPinned = regionPref === reg.id;
                return (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() => handleSelectRegion(reg.id)}
                    className={`font-pixel text-[9px] px-1.5 py-0.5 rounded-xs border border-[#18181b] font-black cursor-pointer ${
                      isPinned
                        ? 'bg-indigo-600 text-white'
                        : isEffective
                          ? 'bg-emerald-200 text-[#18181b]'
                          : 'bg-white text-slate-700 hover:bg-amber-100'
                    }`}
                    title={reg.names[lang]}
                  >
                    {reg.flag} {reg.nativeName}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
