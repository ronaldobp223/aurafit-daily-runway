import { useEffect, useSyncExternalStore } from 'react';
import { UI_VI } from './vi';

export type Language = 'en' | 'vi';
const key = 'aurafit.language';
const event = 'aurafit:language';

const readLanguage = (): Language => {
  try {
    return localStorage.getItem(key) === 'vi' ? 'vi' : 'en';
  } catch {
    return 'en';
  }
};

let language = readLanguage();

const subscribe = (changed: () => void) => {
  const sync = (e: StorageEvent) => {
    if (e.key === key || e.key === null) {
      language = readLanguage();
      changed();
    }
  };
  window.addEventListener(event, changed);
  window.addEventListener('storage', sync);
  return () => {
    window.removeEventListener(event, changed);
    window.removeEventListener('storage', sync);
  };
};

const getLanguage = () => language;
export const setLanguage = (next: Language) => {
  language = next;
  try {
    localStorage.setItem(key, next);
  } catch {
    // The current session can still use either language.
  }
  window.dispatchEvent(new Event(event));
};

export const useLanguage = () => {
  const lang = useSyncExternalStore(subscribe, getLanguage);
  return {
    lang,
    t: (english: string) =>
      lang === 'vi' ? (UI_VI[english] ?? english) : english,
  };
};

export const useDocumentLanguage = () => {
  const { lang } = useLanguage();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
};
