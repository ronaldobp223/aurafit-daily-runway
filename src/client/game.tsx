import { useLanguage, useDocumentLanguage } from './utils/language';
import './index.css';

import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { DEFAULT_FEMALE_OUTFIT } from '../shared/fashionCatalog';
import {
  applyQuizOutcome,
  buildRunwayOpponents,
  getPracticeThemeByIndex,
  simulateRunwayContest,
} from '../shared/gameEngine';
import { JUDGES_COUNCIL, NANA_HALO_JUDGE } from '../shared/judgeEngine';
import type {
  AuraBuff,
  CharacterGender,
  EquippedOutfit,
  InterventionAction,
  RunwayContestant,
  RunwayResult,
  StreetQuizOutcome,
} from '../shared/types';
import { DevMode } from './components/DevMode';
import { LanguageSwitch } from './components/LanguageSwitch';
import { OptionalImg } from './components/OptionalImg';
import { SceneCloset } from './components/SceneCloset';
import { SceneRunway } from './components/SceneRunway';
import { SceneStreet } from './components/SceneStreet';
import { useAuraFit } from './hooks/useAuraFit';
import { isSfxMuted, setSfxMuted, sfx } from './utils/sfx';

type SceneMode = 'closet' | 'street' | 'runway';

export const App = () => {
  const { t } = useLanguage();
  useDocumentLanguage();
  const {
    loading,
    busy,
    error,
    clearError,
    subredditName,
    dailyTheme,
    profile,
    clones,
    leaderboard,
    pulse,
    buyItem,
    saveOutfit,
    completeRun,
    shareRun,
    reload,
  } = useAuraFit();

  const [scene, setScene] = useState<SceneMode>('closet');
  const [practiceIndex, setPracticeIndex] = useState<number | null>(null);
  const [showDev, setShowDev] = useState(
    () => new URLSearchParams(window.location.search).get('dev') === '1'
  );
  const [showGuide, setShowGuide] = useState(false);
  const [selectedGuideJudge, setSelectedGuideJudge] = useState<string | null>(
    null
  );
  const [muted, setMuted] = useState<boolean>(() => isSfxMuted());
  const [draftOutfit, setDraftOutfit] = useState<EquippedOutfit | null>(null);
  const [draftGender, setDraftGender] = useState<CharacterGender | null>(null);
  const [streetOutcomes, setStreetOutcomes] = useState<StreetQuizOutcome[]>([]);
  const [runBuffs, setRunBuffs] = useState<AuraBuff[]>([]);
  const [runAura, setRunAura] = useState(0);
  const [streetCoins, setStreetCoins] = useState(0);
  const [runOpponents, setRunOpponents] = useState<RunwayContestant[]>([]);
  const [previewRound1, setPreviewRound1] = useState<RunwayResult | null>(null);
  const [committedResult, setCommittedResult] = useState<RunwayResult | null>(
    null
  );

  const gender: CharacterGender = draftGender ?? profile?.gender ?? 'female';
  const equipped = draftOutfit ?? profile?.equipped ?? DEFAULT_FEMALE_OUTFIT;
  const activeTheme =
    practiceIndex !== null
      ? getPracticeThemeByIndex(practiceIndex)
      : dailyTheme;

  const handleToggleMute = () => {
    const next = !muted;
    setSfxMuted(next);
    setMuted(next);
    if (!next) sfx.click();
  };

  const handleOutfitChange = (next: EquippedOutfit) => {
    setDraftOutfit(next);
    void saveOutfit(next, gender);
  };

  const handleGenderChange = (nextGender: CharacterGender) => {
    setDraftGender(nextGender);
    let nextOutfit = equipped;
    if (nextGender === 'male' && equipped.head === 'head_daily_bob') {
      nextOutfit = { ...equipped, head: 'head_daily_messy' };
    } else if (
      nextGender === 'female' &&
      equipped.head === 'head_daily_messy'
    ) {
      nextOutfit = { ...equipped, head: 'head_daily_bob' };
    }
    setDraftOutfit(nextOutfit);
    void saveOutfit(nextOutfit, nextGender);
  };

  const handleBuyItem = async (itemId: string): Promise<boolean> => {
    const ok = await buyItem(itemId);
    if (ok) {
      setDraftOutfit(null);
    }
    return ok;
  };

  const handleCompleteStreet = (outcomes: StreetQuizOutcome[]) => {
    if (!activeTheme || !profile) return;
    let auraPts = 0;
    let coinsEarned = 0;
    let buffs: AuraBuff[] = [];
    for (const q of outcomes) {
      const res = applyQuizOutcome(
        auraPts,
        buffs,
        equipped,
        q.topic,
        q.difficulty,
        q.correct
      );
      auraPts = res.nextAura;
      buffs = res.nextBuffs;
      coinsEarned += res.coinsEarned;
    }

    const opponents = buildRunwayOpponents(clones, profile.username);
    const preview = simulateRunwayContest({
      playerUsername: profile.username,
      playerGender: gender,
      equipped,
      quizOutcomes: outcomes,
      opponents,
      dailyTheme: activeTheme,
      unlockedItemIds: profile.unlockedItemIds,
      currentCoins: profile.coins,
      intervention: 'none',
    });

    setStreetOutcomes(outcomes);
    setRunBuffs(buffs);
    setRunAura(auraPts);
    setStreetCoins(coinsEarned);
    setRunOpponents(opponents);
    setPreviewRound1(preview);
    setCommittedResult(null);
    setScene('runway');
  };

  const handleCommitIntervention = async (action: InterventionAction) => {
    const result = await completeRun(
      equipped,
      streetOutcomes,
      action,
      gender,
      practiceIndex
    );
    if (!result) return false;
    setCommittedResult(result);
    return true;
  };

  const handlePlayAgain = () => {
    setPreviewRound1(null);
    setCommittedResult(null);
    setStreetOutcomes([]);
    setRunBuffs([]);
    setRunAura(0);
    setStreetCoins(0);
    setScene('closet');
  };

  if (loading || !dailyTheme || !activeTheme || !profile) {
    return (
      <div className="min-h-screen w-full bg-[#fef3c7] flex items-center justify-center p-6">
        <div className="pixel-panel font-pixel bg-white px-6 py-4 text-sm font-black text-[#18181b] animate-pulse">
          {error ? (
            <>
              <p>{t(error)}</p>
              <button
                className="pixel-btn bg-amber-300 px-2 py-1 mt-2 cursor-pointer"
                onClick={() => void reload()}
              >
                {t('Retry')}
              </button>
            </>
          ) : (
            t('✨ OPENING MIRROR STUDIO...')
          )}
        </div>
      </div>
    );
  }

  const allJudges = [...JUDGES_COUNCIL, NANA_HALO_JUDGE];
  const inspectedJudge =
    allJudges.find((j) => j.id === selectedGuideJudge) ?? allJudges[0]!;

  return (
    <div className="min-h-screen w-full bg-[#fef3c7]/55 text-[#18181b] pb-6">
      <header className="sticky top-0 z-30 bg-[#fffbeb] border-b-2 border-[#18181b] px-3 py-1.5 shadow-[0_2px_0_#18181b]">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-pixel text-sm font-black text-indigo-800 shrink-0">
              ✨ AURAFIT
            </span>
            <span className="font-pixel inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-xs border border-[#18181b] bg-white text-[#18181b] truncate">
              {profile.snoovatarUrl ? (
                <img
                  src={profile.snoovatarUrl}
                  alt={profile.username}
                  className="w-3.5 h-3.5 rounded-full object-contain shrink-0"
                />
              ) : null}
              <span className="truncate">u/{profile.username}</span>
            </span>
          </div>

          <div className="flex items-center gap-1 font-pixel text-[10px] font-black shrink-0">
            <span className="px-2 py-0.5 rounded-xs border-2 border-[#18181b] bg-amber-300">
              💰{profile.coins}
            </span>
            <span className="px-2 py-0.5 rounded-xs border-2 border-[#18181b] bg-orange-300">
              🔥{profile.streak}D
            </span>
            {profile.bestRankToday !== null ? (
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-xs border-2 border-[#18181b] bg-indigo-200">
                #{profile.bestRankToday}
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setShowGuide((v) => !v);
              }}
              title={t('Quick Guide & Judges')}
              className="pixel-btn px-2 py-0.5 bg-white hover:bg-amber-100 cursor-pointer"
            >
              ?
            </button>
            <LanguageSwitch />
            <button
              type="button"
              onClick={() => setShowDev((open) => !open)}
              aria-pressed={showDev}
              title={t('Dev Mode')}
              aria-label={t('Dev Mode')}
              className="pixel-btn px-2 py-0.5 bg-white hover:bg-amber-100 cursor-pointer aria-pressed:bg-amber-300"
            >
              DEV
            </button>
            <button
              type="button"
              onClick={handleToggleMute}
              title={muted ? t('Unmute') : t('Mute')}
              className="pixel-btn px-2 py-0.5 bg-white hover:bg-amber-100 cursor-pointer"
            >
              {muted ? '🔇' : '🔊'}
            </button>
          </div>
        </div>
      </header>

      {/* Minimalist Tap-to-Inspect Handbook Modal */}
      {showGuide ? (
        <div
          onClick={() => setShowGuide(false)}
          className="fixed inset-0 z-50 bg-[#18181b]/75 flex items-center justify-center p-3 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="pixel-panel max-w-lg w-full bg-[#fffbeb] p-4 space-y-3 cursor-default"
          >
            <div className="flex items-center justify-between border-b-2 border-[#18181b] pb-2">
              <h2 className="font-pixel text-xs sm:text-sm font-black text-[#18181b]">
                {t('📖 QUICK GUIDE & 10 JUDGES')}
              </h2>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="pixel-btn font-pixel px-2 py-0.5 bg-rose-400 text-xs font-black cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-center font-pixel text-[10px] font-black">
              <div className="rounded-xs border border-[#18181b] bg-white p-2">
                {t('🪞 1. MIRROR')}
                <span className="block font-sans font-semibold text-[10px] text-slate-600 mt-0.5">
                  {t('Match Styles')}
                </span>
              </div>
              <div className="rounded-xs border border-[#18181b] bg-white p-2">
                {t('⚡ 2. STREET')}
                <span className="block font-sans font-semibold text-[10px] text-slate-600 mt-0.5">
                  {t('3 Quiz Buffs')}
                </span>
              </div>
              <div className="rounded-xs border border-[#18181b] bg-white p-2">
                {t('🎬 3. CATWALK')}
                <span className="block font-sans font-semibold text-[10px] text-slate-600 mt-0.5">
                  {t('3 Eliminations')}
                </span>
              </div>
            </div>

            <div>
              <p className="font-pixel text-[10px] font-black text-slate-700 mb-1.5">
                {t('TAP ANY JUDGE TO INSPECT THEIR RULE:')}
              </p>
              <div className="grid grid-cols-5 gap-1.5">
                {allJudges.map((j) => {
                  const selected = inspectedJudge.id === j.id;
                  return (
                    <button
                      key={j.id}
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setSelectedGuideJudge(j.id);
                      }}
                      className={`rounded-xs border-2 p-1 flex flex-col items-center cursor-pointer ${
                        selected
                          ? 'border-indigo-600 bg-amber-200'
                          : 'border-[#18181b] bg-indigo-950'
                      }`}
                    >
                      <OptionalImg
                        src={j.assetPath}
                        alt={j.name}
                        className="w-10 h-12 object-contain pixelated"
                        fallback={<span>🧐</span>}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 rounded-sm border-2 border-[#18181b] bg-white p-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-black text-[#18181b]">
                    {inspectedJudge.name}
                  </span>
                  <span className="font-pixel text-[9px] text-indigo-700 font-bold">
                    [{t(inspectedJudge.stamps.pass)}] / [
                    {t(inspectedJudge.stamps.fail)}]
                  </span>
                </div>
                <p className="text-[11px] text-slate-700 mt-1">
                  {t(inspectedJudge.hintText)}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="max-w-4xl mx-auto px-3 mt-2">
          <div className="pixel-panel-sm flex items-center justify-between bg-rose-100 px-3 py-1.5 text-xs font-bold text-rose-900">
            <span>⚠️ {t(error)}</span>
            <button
              type="button"
              onClick={clearError}
              className="font-pixel underline cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      ) : null}

      <main className="px-3 pt-2.5">
        {showDev ? (
          <DevMode
            equipped={equipped}
            gender={gender}
            onClose={() => setShowDev(false)}
          />
        ) : null}
        <div hidden={showDev}>
          {scene === 'closet' ? (
            <SceneCloset
              dailyTheme={activeTheme}
              officialEditionNumber={dailyTheme.editionNumber}
              practiceIndex={practiceIndex}
              pulse={pulse}
              profile={profile}
              equipped={equipped}
              gender={gender}
              busy={busy}
              onSelectPracticeIndex={setPracticeIndex}
              onChangeGender={handleGenderChange}
              onChangeOutfit={handleOutfitChange}
              onBuyItem={handleBuyItem}
              onGoToStreet={() => setScene('street')}
            />
          ) : null}

          {scene === 'street' ? (
            <SceneStreet
              equipped={equipped}
              gender={gender}
              dateSeedOffset={activeTheme.editionNumber + profile.runsToday * 7}
              onCompleteStreet={handleCompleteStreet}
              onBackHome={() => setScene('closet')}
            />
          ) : null}

          {scene === 'runway' && previewRound1 ? (
            <SceneRunway
              equipped={equipped}
              gender={gender}
              buffs={runBuffs}
              opponents={runOpponents}
              dailyTheme={activeTheme}
              isPractice={practiceIndex !== null}
              subredditName={subredditName}
              pulse={pulse}
              activeFlair={profile.activeFlair ?? null}
              previewRound1={previewRound1}
              committedResult={committedResult}
              availableCoinsForBribe={profile.coins + streetCoins}
              currentAura={runAura}
              leaderboard={leaderboard}
              busy={busy}
              onCommitIntervention={handleCommitIntervention}
              onShare={shareRun}
              onPlayAgain={handlePlayAgain}
            />
          ) : null}
        </div>
      </main>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
