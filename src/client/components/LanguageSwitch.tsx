import { setLanguage, useLanguage } from '../utils/language';

export const LanguageSwitch = () => {
  const { lang, t } = useLanguage();
  return (
    <div
      className="flex rounded-sm border-2 border-[#18181b] bg-white p-0.5 text-[#18181b]"
      role="group"
      aria-label={t('Language')}
    >
      {(['en', 'vi'] as const).map((language) => (
        <button
          key={language}
          type="button"
          aria-label={language === 'en' ? 'English' : 'Tiếng Việt'}
          aria-pressed={language === lang}
          onClick={() => setLanguage(language)}
          className={`px-1.5 py-0.5 rounded-xs font-pixel text-[10px] font-black cursor-pointer ${language === lang ? 'bg-indigo-700 text-white' : ''}`}
        >
          {language.toUpperCase()}
        </button>
      ))}
    </div>
  );
};
