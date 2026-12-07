import { useLanguage, useDocumentLanguage } from './utils/language';
import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import type { MouseEvent } from 'react';
import {
  DEFAULT_FEMALE_OUTFIT,
  DEFAULT_STARTER_OUTFIT,
  STYLE_LABELS,
} from '../shared/fashionCatalog';
import { getDailyThemeForDate, getUtcDateKey } from '../shared/gameEngine';
import { LanguageSwitch } from './components/LanguageSwitch';
import { Avatar2D } from './components/Avatar2D';
import { OptionalImg } from './components/OptionalImg';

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
    const safeCtx =
      typeof context === 'object' && context !== null ? context : null;
    const pd = safeCtx?.postData;
    const dateKey =
      pd && typeof pd.dateKey === 'string' && pd.dateKey.length === 10
        ? pd.dateKey
        : getUtcDateKey();
    const editionOverride =
      pd && typeof pd.editionNumber === 'number' ? pd.editionNumber : null;
    const titleOverride =
      pd && typeof pd.themeTitle === 'string' && pd.themeTitle.length > 0
        ? pd.themeTitle
        : null;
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
  const { t } = useLanguage();
  useDocumentLanguage();
  const meta = readSafeSplashMeta();
  const todayTheme = getDailyThemeForDate(meta.dateKey);
  const editionNumber = meta.editionOverride ?? todayTheme.editionNumber;
  const themeTitle = meta.titleOverride ?? todayTheme.title;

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
        alt={t('Runway Stage')}
        className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none pixelated"
        fallback={null}
      />
      <div className="relative z-10 max-w-md w-full pixel-panel bg-[#1e1b4b]/95 p-5 flex flex-col items-center text-center gap-3">
        <div className="w-full flex flex-wrap items-center justify-between gap-1.5">
          <span className="font-pixel px-2.5 py-1 rounded-xs border-2 border-[#18181b] text-[10px] font-black uppercase bg-amber-300 text-[#18181b] shadow-[2px_2px_0_#18181b]">
            {t('DAILY RUNWAY #')}
            {editionNumber}
          </span>
          <span className="font-pixel px-2.5 py-1 rounded-xs border border-amber-300/50 text-[10px] font-bold bg-[#0f172a] text-emerald-300">
            ●{' '}
            {meta.stylistsToday > 0
              ? `${meta.stylistsToday} ${t('STYLISTS LIVE')}`
              : t('45 OUTFIT ITEMS')}
          </span>
        </div>

        <div className="self-end">
          <LanguageSwitch />
        </div>
        <h1 className="text-2xl font-black tracking-tight text-white">
          AuraFit: Daily Runway
        </h1>
        <p className="text-xs text-indigo-100">
          {t("Today's Theme:")}{' '}
          <span className="font-black text-amber-300">{t(themeTitle)}</span>
        </p>

        <div className="my-1 flex items-center justify-center gap-4 px-4 py-2 rounded-sm border-2 border-amber-300/60 bg-[#0f172a]/85">
          <Avatar2D
            equipped={DEFAULT_FEMALE_OUTFIT}
            gender="female"
            mode="runway"
            size="sm"
          />
          <Avatar2D
            equipped={DEFAULT_STARTER_OUTFIT}
            gender="male"
            mode="runway"
            size="sm"
          />
        </div>

        <div className="flex flex-wrap justify-center gap-1.5">
          {todayTheme.targetStyles.map((s) => (
            <span
              key={s}
              className="font-pixel px-2.5 py-0.5 rounded-xs border border-amber-300/70 text-[10px] font-bold bg-[#0f172a] text-amber-200"
            >
              ★ {t(STYLE_LABELS[s].name)}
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
          <p>
            {t('Hey')}{' '}
            <span className="font-black text-amber-300">u/{meta.username}</span>
            {t(
              '! Style Male or Female fits, farm trivia Aura, and outsmart 10 chaotic Judges!'
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={handleEnterGame}
          className="pixel-btn font-pixel mt-1 w-full py-3 bg-amber-300 hover:bg-amber-200 text-[#18181b] font-black text-xs sm:text-sm cursor-pointer"
        >
          {t('✨ ENTER CLOSET & FARM AURA →')}
        </button>
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
