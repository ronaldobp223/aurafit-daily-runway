import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import type { MouseEvent } from 'react';
import {
  DEFAULT_FEMALE_OUTFIT,
  DEFAULT_STARTER_OUTFIT,
} from '../shared/fashionCatalog';
import { getDailyThemeForDate, getUtcDateKey } from '../shared/gameEngine';
import { getLocalizedStyle, getLocalizedThemeText } from '../shared/i18nCatalogVi';
import { Avatar2D } from './components/Avatar2D';
import { OptionalImg } from './components/OptionalImg';
import { LanguageProvider, LanguageSwitcher } from './i18n/LanguageProvider';
import { useLanguage } from './i18n/useLanguage';

type SafeSplashMeta = {
  username: string;
  snoovatar: string | null;
  dateKey: string;
  editionOverride: number | null;
  titleOverride: string | null;
  stylistsToday: number;
};

const readSafeSplashMeta = (): SafeSplashMeta => {
  try {
    const safeCtx = typeof context === 'object' && context !== null ? context : null;
    const pd = safeCtx?.postData;
    const dateKey =
      pd && typeof pd.dateKey === 'string' && pd.dateKey.length === 10
        ? pd.dateKey
        : getUtcDateKey();
    const editionOverride =
      pd && typeof pd.editionNumber === 'number' ? pd.editionNumber : null;
    const titleOverride =
      pd && typeof pd.themeTitle === 'string' && pd.themeTitle.length > 0 ? pd.themeTitle : null;
    const stylistsToday =
      pd && typeof pd.stylistsToday === 'number' ? pd.stylistsToday : 0;

    return {
      username: safeCtx?.username ?? 'Stylist',
      snoovatar: safeCtx?.snoovatar ?? null,
      dateKey,
      editionOverride,
      titleOverride,
      stylistsToday,
    };
  } catch {
    return {
      username: 'Stylist',
      snoovatar: null,
      dateKey: getUtcDateKey(),
      editionOverride: null,
      titleOverride: null,
      stylistsToday: 0,
    };
  }
};

export const Splash = () => {
  const { lang, isVi, ui } = useLanguage();
  const meta = readSafeSplashMeta();
  const todayTheme = getDailyThemeForDate(meta.dateKey);
  const editionNumber = meta.editionOverride ?? todayTheme.editionNumber;
  const rawTitle = meta.titleOverride ?? todayTheme.title;
  const themeTitle = getLocalizedThemeText(rawTitle, todayTheme.subtitle, lang).title;

  const handleEnterGame = (e: MouseEvent<HTMLButtonElement>) => {
    try {
      requestExpandedMode(e.nativeEvent, 'game');
    } catch {
      window.location.assign('/game.html');
    }
  };

  return (
    <div className="min-h-screen w-full relative bg-[#1e1b4b] text-white flex flex-col items-center justify-center p-4 overflow-hidden select-none">
      <OptionalImg
        src="/assets/backgrounds/runway_stage.png"
        alt="Runway Stage"
        className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none pixelated"
        fallback={null}
      />
      <div className="relative z-10 max-w-md w-full pixel-panel bg-[#1e1b4b]/95 p-5 flex flex-col items-center text-center gap-3">
        <div className="w-full flex flex-wrap items-center justify-between gap-1.5">
          <span className="font-pixel px-2.5 py-1 rounded-xs border-2 border-[#18181b] text-[10px] font-black uppercase bg-amber-300 text-[#18181b] shadow-[2px_2px_0_#18181b]">
            {ui.splashDailyBadge(editionNumber)}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="font-pixel px-2 py-1 rounded-xs border border-amber-300/50 text-[10px] font-bold bg-[#0f172a] text-emerald-300">
              ●{' '}
              {meta.stylistsToday > 0
                ? isVi
                  ? `${meta.stylistsToday} STYLIST`
                  : `${meta.stylistsToday} LIVE`
                : isVi
                  ? '85 MÓN • 30S'
                  : lang === 'zh'
                    ? '85 单品 • 30秒'
                    : '85 ITEMS • 30S'}
            </span>
            <LanguageSwitcher variant="dark" />
          </div>
        </div>

        <h1 className="sr-only">AuraFit: Daily Runway</h1>
        <OptionalImg
          src="/assets/logo.png"
          alt="AuraFit: Daily Runway"
          className="h-20 sm:h-24 w-auto object-contain pixelated select-none drop-shadow-[0_3px_0_#18181b]"
          fallback={
            <span className="text-2xl font-black tracking-tight text-white">
              AuraFit: Daily Runway
            </span>
          }
        />
        <p className="text-xs text-indigo-100">
          {ui.splashThemeLabel}{' '}
          <span className="font-black text-amber-300">{themeTitle}</span>
        </p>

        <div className="my-1 flex items-center justify-center gap-4 px-4 py-2 rounded-sm border-2 border-amber-300/60 bg-[#0f172a]/85">
          <Avatar2D equipped={DEFAULT_FEMALE_OUTFIT} gender="female" mode="runway" size="sm" />
          <Avatar2D equipped={DEFAULT_STARTER_OUTFIT} gender="male" mode="runway" size="sm" />
        </div>

        <div className="flex flex-wrap justify-center gap-1.5">
          {todayTheme.targetStyles.map((s) => (
            <span
              key={s}
              className="font-pixel px-2.5 py-0.5 rounded-xs border border-amber-300/70 text-[10px] font-bold bg-[#0f172a] text-amber-200"
            >
              ★ {getLocalizedStyle(s, lang).name}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-indigo-100 leading-relaxed">
          {meta.snoovatar ? (
            <img
              src={meta.snoovatar}
              alt={meta.username}
              className="w-6 h-6 rounded-full border border-amber-300 bg-[#0f172a] object-contain shrink-0"
            />
          ) : null}
          {isVi ? (
            <p>
              Chào <span className="font-black text-amber-300">u/{meta.username}</span>! Phối đồ
              Nam/Nữ trước gương, săn Aura qua Quiz và chinh phục 10 Giám khảo khó tính!
            </p>
          ) : (
            <p>
              Hey <span className="font-black text-amber-300">u/{meta.username}</span>! Style Male or
              Female fits, farm trivia Aura, and outsmart 10 chaotic Judges!
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleEnterGame}
          className="pixel-btn font-pixel mt-1 w-full py-3 bg-amber-300 hover:bg-amber-200 text-[#18181b] font-black text-xs sm:text-sm cursor-pointer"
        >
          {ui.splashEnterBtn}
        </button>
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <Splash />
    </LanguageProvider>
  </StrictMode>
);
