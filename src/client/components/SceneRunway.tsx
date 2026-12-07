import { useLanguage } from '../utils/language';
import { useEffect, useState } from 'react';
import { COFFEE_FEE_COST } from '../../shared/gameEngine';
import type {
  AuraBuff,
  CharacterGender,
  CommunityPulse,
  DailyTheme,
  EquippedOutfit,
  FashionItem,
  InterventionAction,
  LeaderboardEntry,
  RunwayContestant,
  RunwayResult,
} from '../../shared/types';
import { sfx } from '../utils/sfx';
import { Avatar2D } from './Avatar2D';
import { LootRevealModal } from './LootRevealModal';
import { OptionalImg } from './OptionalImg';
import { RunwayPerformance } from './RunwayPerformance';

type SceneRunwayProps = {
  equipped: EquippedOutfit;
  gender: CharacterGender;
  buffs: AuraBuff[];
  opponents: RunwayContestant[];
  dailyTheme: DailyTheme;
  isPractice: boolean;
  subredditName: string;
  pulse: CommunityPulse | null;
  activeFlair: string | null;
  previewRound1: RunwayResult;
  committedResult: RunwayResult | null;
  availableCoinsForBribe: number;
  currentAura: number;
  leaderboard: LeaderboardEntry[];
  busy: boolean;
  onCommitIntervention: (action: InterventionAction) => Promise<boolean>;
  onShare: (shareText: string, note?: string) => Promise<string>;
  onPlayAgain: () => void;
};

const translateVerdict = (line: string, t: (text: string) => string) => {
  const memo = line.match(/ \[([^\]]+)\]$/);
  if (!memo) return t(line);
  return `${t(line.slice(0, memo.index))} [${t(memo[1]!)}]`;
};

type FinaleTab = 'summary' | 'ranks' | 'share';

export const SceneRunway = ({
  equipped,
  gender,
  buffs,
  opponents,
  dailyTheme,
  isPractice,
  subredditName,
  pulse,
  activeFlair,
  previewRound1,
  committedResult,
  availableCoinsForBribe,
  currentAura,
  leaderboard,
  busy,
  onCommitIntervention,
  onShare,
  onPlayAgain,
}: SceneRunwayProps) => {
  const { t } = useLanguage();
  const [visibleRoundIdx, setVisibleRoundIdx] = useState(0);
  const [walkKey, setWalkKey] = useState(0);
  const [posedSeqKey, setPosedSeqKey] = useState<string | null>(null);
  const [showJudgeQuote, setShowJudgeQuote] = useState(false);
  const [showIntervHelp, setShowIntervHelp] = useState(false);
  const [finaleTab, setFinaleTab] = useState<FinaleTab>('summary');
  const [lootDrop, setLootDrop] = useState<FashionItem | null>(null);
  const [lootShownForResult, setLootShownForResult] = useState(false);
  const [note, setNote] = useState('');
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);

  const activeResult = committedResult ?? previewRound1;
  const awaitingIntervention = committedResult === null;
  const currentRound = activeResult.rounds[visibleRoundIdx]!;
  const seqKey = `${visibleRoundIdx}-${walkKey}-${awaitingIntervention ? 'p' : 'c'}`;
  const performanceDone = posedSeqKey === seqKey;
  const isFinalReveal =
    performanceDone && !awaitingIntervention && visibleRoundIdx === 2;
  const playerRow = currentRound.standings.find((s) => s.isPlayer);
  const round2Judge = dailyTheme.judges[1];
  const playerPassedRound = playerRow ? playerRow.judgeDelta >= 0 : true;
  // Pick 2 background rival models from current round survivors to stage in 2.5D depth
  const rivalIds = currentRound.standings
    .filter((s) => !s.isPlayer && !s.eliminated)
    .slice(0, 2)
    .map((s) => s.contestantId);
  const stageRivals = opponents
    .filter((o) => rivalIds.includes(o.id))
    .slice(0, 2);

  const handlePerformanceFinish = () => {
    setPosedSeqKey(seqKey);
    sfx.shutter();
    if (committedResult && visibleRoundIdx === 2) {
      sfx.fanfare();
    } else {
      sfx.stamp(playerPassedRound);
    }
  };

  // Trigger Loot Chest Modal automatically when reaching Round 3 with a Wardrobe Drop
  useEffect(() => {
    if (isFinalReveal && committedResult?.droppedItem && !lootShownForResult) {
      const t = setTimeout(() => {
        setLootDrop(committedResult.droppedItem);
        setLootShownForResult(true);
      }, 650);
      return () => clearTimeout(t);
    }
  }, [isFinalReveal, committedResult, lootShownForResult]);

  const handleChooseAction = async (action: InterventionAction) => {
    sfx.click();
    setShowJudgeQuote(false);
    if (await onCommitIntervention(action)) setVisibleRoundIdx(1);
  };

  const handleShareClick = async () => {
    if (!committedResult) return;
    sfx.shutter();
    setShareError(null);
    try {
      const msg = await onShare(committedResult.shareText, note);
      setShareStatus(msg);
    } catch (err) {
      setShareError(err instanceof Error ? err.message : t('Share failed'));
    }
  };

  return (
    <div className="flex flex-col gap-2.5 w-full max-w-4xl mx-auto">
      <LootRevealModal
        item={lootDrop}
        subtitle={t('RUNWAY PRIZE DROP!')}
        onClose={() => setLootDrop(null)}
      />

      {/* CINEMATIC PERSPECTIVE CATWALK STAGE (Real-Life Runway Entrance + Pose + Rivals) */}
      <div className="pixel-panel relative bg-[#090d16] text-white h-86 sm:h-98 overflow-hidden select-none">
        {/* Perspective Catwalk T-Stage Background */}
        <OptionalImg
          src="/assets/backgrounds/runway_catwalk_persp.png"
          alt={t('Perspective Fashion Catwalk')}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none pixelated"
          fallback={null}
        />

        {/* Sweeping Volumetric Spotlight Beams */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 left-1/4 w-40 h-[120%] bg-gradient-to-b from-amber-200/30 via-amber-300/10 to-transparent blur-md origin-top animate-spotlight-sweep"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 right-1/4 w-40 h-[120%] bg-gradient-to-b from-fuchsia-300/25 via-indigo-300/10 to-transparent blur-md origin-top animate-spotlight-sweep"
          style={{ animationDelay: '2.2s' }}
        />

        {/* Audience Paparazzi Camera Flashes on Both Sides */}
        <div className="pointer-events-none absolute inset-0 z-10">
          <span className="absolute top-[46%] left-[9%] w-3 h-3 bg-cyan-200 rounded-full shadow-[0_0_12px_#fff] animate-pixel-flash" />
          <span
            className="absolute top-[54%] right-[11%] w-3.5 h-3.5 bg-amber-100 rounded-full shadow-[0_0_14px_#fde047] animate-pixel-flash"
            style={{ animationDelay: '650ms' }}
          />
          <span
            className="absolute top-[62%] left-[14%] w-2.5 h-2.5 bg-white rounded-full shadow-[0_0_10px_#fff] animate-pixel-flash"
            style={{ animationDelay: '1250ms' }}
          />
        </div>

        {/* Pixel Confetti Shower on Top-3 Finish or Secret Nana Halo */}
        {isFinalReveal &&
        committedResult &&
        (committedResult.finalRank <= 3 ||
          committedResult.nanaHaloTriggered) ? (
          <div className="pointer-events-none absolute inset-0 overflow-hidden z-30">
            {[
              { left: '10%', color: '#facc15', delay: '0ms' },
              { left: '22%', color: '#ec4899', delay: '320ms' },
              { left: '36%', color: '#22d3ee', delay: '140ms' },
              { left: '50%', color: '#4ade80', delay: '520ms' },
              { left: '66%', color: '#f97316', delay: '220ms' },
              { left: '80%', color: '#a855f7', delay: '440ms' },
              { left: '90%', color: '#fde047', delay: '90ms' },
            ].map((c, idx) => (
              <span
                key={idx}
                className="absolute top-0 w-2.5 h-2.5 border border-[#18181b] animate-confetti-drop"
                style={{
                  left: c.left,
                  backgroundColor: c.color,
                  animationDelay: c.delay,
                }}
              />
            ))}
          </div>
        ) : null}

        {/* Top-Left Stage HUD: Round Switcher + Replay Walk */}
        <div className="absolute top-2.5 left-2.5 z-30 flex flex-wrap items-center gap-1">
          {!awaitingIntervention ? (
            [0, 1, 2].map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  sfx.click();
                  setShowJudgeQuote(false);
                  setVisibleRoundIdx(idx);
                }}
                className={`pixel-btn font-pixel px-2 py-0.5 text-[10px] font-black cursor-pointer ${
                  visibleRoundIdx === idx
                    ? 'bg-amber-300 text-[#18181b]'
                    : 'bg-[#090d16]/90 text-white hover:bg-indigo-900'
                }`}
              >
                R{idx + 1}
              </button>
            ))
          ) : (
            <span className="font-pixel px-2.5 py-0.5 rounded-xs border border-amber-300 bg-[#090d16]/90 text-amber-300 text-[10px] font-black">
              {t('ROUND 1 (11→7)')}
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              sfx.click();
              setWalkKey((k) => k + 1);
            }}
            title={t('Replay Live Catwalk Walk & Pose')}
            className="pixel-btn font-pixel px-2 py-0.5 bg-white/15 hover:bg-white/25 text-white text-[10px] font-black cursor-pointer"
          >
            {t('▶ REPLAY')}
          </button>
        </div>

        {/* Secret Nana Halo Coup Pill */}
        {!awaitingIntervention &&
        committedResult?.nanaHaloTriggered &&
        visibleRoundIdx === 2 ? (
          <div className="absolute top-2.5 right-2.5 z-30 pixel-memo px-2.5 py-1 text-[10px] font-pixel font-black text-amber-900">
            {t('🕊️ NANA HALO MIRACLE!')}
          </div>
        ) : null}

        {/* 2 Background Rival Models Posing in 2.5D Depth on Stage Wings */}
        {stageRivals[0] ? (
          <div className="pointer-events-none absolute top-[35%] left-[15%] sm:left-[23%] -translate-x-1/2 z-10 scale-[0.82] opacity-75 brightness-75">
            <Avatar2D
              equipped={stageRivals[0].equipped}
              gender={stageRivals[0].gender}
              mode="catwalk_pose"
              size="sm"
            />
          </div>
        ) : null}
        {stageRivals[1] ? (
          <div className="pointer-events-none absolute top-[35%] right-[15%] sm:right-[23%] translate-x-1/2 z-10 scale-[0.82] opacity-75 brightness-75">
            <Avatar2D
              equipped={stageRivals[1].equipped}
              gender={stageRivals[1].gender}
              mode="catwalk_pose"
              size="sm"
            />
          </div>
        ) : null}

        <RunwayPerformance
          key={seqKey}
          equipped={equipped}
          gender={gender}
          buffs={buffs}
          onFinish={handlePerformanceFinish}
        />

        {/* Compact Floating Judge Verdict Corner Card (Tap 💬 for quote!) */}
        {performanceDone ? (
          <div className="absolute bottom-2.5 right-2.5 left-2.5 sm:left-auto sm:w-68 z-30 rounded-sm bg-[#090d16]/92 border-2 border-amber-300/85 shadow-[3px_3px_0_#000] p-2">
            <div className="flex items-center gap-2">
              <OptionalImg
                src={currentRound.judge.assetPath}
                alt={currentRound.judge.name}
                className="w-11 h-13 shrink-0 rounded-xs border border-amber-300 bg-[#1e1b4b] object-contain pixelated"
                fallback={<span className="text-xl">🧐</span>}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-extrabold text-xs text-white truncate">
                    {currentRound.judge.name}
                  </p>
                  <span className="font-pixel text-[9px] text-amber-200 whitespace-nowrap">
                    {playerRow?.cumulativeScore ?? activeResult.totalScore}{' '}
                    {t('PTS')}
                  </span>
                </div>
                {playerRow ? (
                  <div className="mt-1 flex items-center gap-1.5">
                    <span
                      key={`stamp-${visibleRoundIdx}-${walkKey}-${awaitingIntervention ? 'p' : 'c'}`}
                      className={`pixel-stamp animate-stamp-slam font-pixel px-1.5 py-0.5 text-[9px] font-black ${
                        playerRow.judgeDelta >= 0
                          ? 'bg-emerald-950 text-emerald-300'
                          : 'bg-rose-950 text-rose-300'
                      }`}
                    >
                      [{t(playerRow.stamp)}]{' '}
                      {playerRow.judgeDelta >= 0
                        ? `+${playerRow.judgeDelta}`
                        : playerRow.judgeDelta}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setShowJudgeQuote((v) => !v);
                      }}
                      className="font-pixel px-1.5 py-0.5 rounded-xs bg-white/15 hover:bg-white/25 text-[9px] text-amber-200 font-bold cursor-pointer"
                    >
                      💬 ⓘ
                    </button>
                  </div>
                ) : (
                  <span className="inline-block mt-1 font-pixel px-1.5 py-0.5 rounded-xs bg-indigo-950 border border-indigo-400/50 text-[9px] text-indigo-200 font-bold">
                    {t('FINALE TOP 3 JUDGE')}
                  </span>
                )}
              </div>

              {!awaitingIntervention && visibleRoundIdx < 2 ? (
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setShowJudgeQuote(false);
                    setVisibleRoundIdx((v) => Math.min(2, v + 1));
                  }}
                  className="pixel-btn font-pixel px-2.5 py-1.5 bg-emerald-400 hover:bg-emerald-300 text-[#18181b] text-[10px] font-black shrink-0 cursor-pointer"
                >
                  {t('NEXT →')}
                </button>
              ) : null}
            </div>

            {showJudgeQuote && playerRow ? (
              <p className="mt-1.5 pt-1.5 border-t border-white/15 text-[11px] italic text-indigo-100 leading-snug">
                &ldquo;{translateVerdict(playerRow.verdictLine, t)}&rdquo;
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Minimal-Text Intermission Action Bar (Details hidden behind ⓘ!) */}
      {awaitingIntervention && performanceDone ? (
        <div className="pixel-panel bg-[#fffbeb] p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-pixel px-2 py-0.5 rounded-xs bg-rose-600 text-white text-[10px] font-black">
                {t('ROUND 2 NEXT')}
              </span>
              <span className="text-xs font-black text-[#18181b]">
                {round2Judge.name}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setShowIntervHelp((v) => !v);
              }}
              className="pixel-btn font-pixel px-2 py-0.5 bg-white text-[#18181b] text-[10px] font-black cursor-pointer"
            >
              {t('📜 MEMO & TIPS ⓘ')}
            </button>
          </div>

          {showIntervHelp ? (
            <div className="rounded-xs bg-amber-100 border border-[#18181b] px-2.5 py-1.5 text-[11px] text-[#18181b] space-y-1">
              <p>
                <strong>{t('Amendment:')}</strong>{' '}
                {t(dailyTheme.round2Amendment.textEn)}
              </p>
              <p>
                <strong>{t('Judge Tip:')}</strong> {t(round2Judge.hintText)}
              </p>
            </div>
          ) : null}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleChooseAction('appeal')}
              className="pixel-btn bg-indigo-100 hover:bg-indigo-200 py-2.5 px-2 text-center cursor-pointer"
            >
              <span className="font-pixel text-xs font-black text-indigo-950 block">
                {t('📜 APPEAL')}
              </span>
              <span className="font-pixel text-[10px] font-bold text-slate-700">
                {t('FREE • QUIZ FLEX')}
              </span>
            </button>

            <button
              type="button"
              disabled={busy || availableCoinsForBribe < COFFEE_FEE_COST}
              onClick={() => void handleChooseAction('coffee_fee')}
              className="pixel-btn bg-amber-100 hover:bg-amber-200 py-2.5 px-2 text-center cursor-pointer disabled:opacity-50"
            >
              <span className="font-pixel text-xs font-black text-amber-950 block">
                {t('☕ BRIBE')}
              </span>
              <span className="font-pixel text-[10px] font-bold text-slate-700">
                -{COFFEE_FEE_COST}C
              </span>
            </button>

            <button
              type="button"
              disabled={busy || currentAura < 15}
              onClick={() => void handleChooseAction('blame_opponent')}
              className="pixel-btn bg-rose-100 hover:bg-rose-200 py-2.5 px-2 text-center cursor-pointer disabled:opacity-50"
            >
              <span className="font-pixel text-xs font-black text-rose-950 block">
                {t('👉 BLAME')}
              </span>
              <span className="font-pixel text-[10px] font-bold text-slate-700">
                {t('-15✨ GOSSIP')}
              </span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleChooseAction('none')}
              className="pixel-btn bg-white hover:bg-slate-100 py-2.5 px-2 text-center cursor-pointer"
            >
              <span className="font-pixel text-xs font-black text-[#18181b] block">
                {t('🤫 WALK ON')}
              </span>
              <span className="font-pixel text-[10px] font-bold text-slate-700">
                {t('SAFE • 0 COST')}
              </span>
            </button>
          </div>
        </div>
      ) : null}

      {/* CLEAN TABBED FINALE DOCK (Zero Wall-of-Text!) */}
      {isFinalReveal && committedResult ? (
        <div className="pixel-panel bg-[#fffbeb] p-3.5 space-y-3">
          {/* Top Finale Headline + Compact Tab Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#18181b]/15 pb-2.5">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black text-[#18181b]">
                {committedResult.finalRank === 1
                  ? t('👑 CHAMPION!')
                  : `${t('✨ RANK')} #${committedResult.finalRank}/${committedResult.totalContestants}`}
              </h3>
              <span className="font-pixel px-2 py-0.5 rounded-xs bg-emerald-200 border border-[#18181b] text-xs font-black text-[#18181b]">
                {committedResult.netCoinsChange >= 0
                  ? `+${committedResult.netCoinsChange}C`
                  : `${committedResult.netCoinsChange}C`}
              </span>
            </div>

            <div className="flex gap-1">
              {(
                [
                  { id: 'summary', label: '🏆 BOARD' },
                  { id: 'ranks', label: '📊 RANKS' },
                  { id: 'share', label: '📜 SHARE' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setFinaleTab(tab.id);
                  }}
                  className={`font-pixel px-2.5 py-1 rounded-xs border-2 border-[#18181b] text-[10px] font-black cursor-pointer ${
                    finaleTab === tab.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white text-[#18181b]'
                  }`}
                >
                  {t(tab.label)}
                </button>
              ))}
            </div>
          </div>

          {/* TAB 1: Summary Badges + Reddit Snoovatar Leaderboard */}
          {finaleTab === 'summary' ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
              <div className="md:col-span-5 space-y-2">
                {!isPractice && activeFlair ? (
                  <div className="rounded-sm border-2 border-[#18181b] bg-emerald-200 px-2.5 py-1.5 text-xs font-bold text-[#18181b]">
                    {t('🎖️ Flair:')}{' '}
                    <span className="font-pixel">{activeFlair}</span>
                  </div>
                ) : isPractice ? (
                  <div className="rounded-sm border-2 border-[#18181b] bg-pink-100 px-2.5 py-1.5 text-xs font-bold text-[#18181b]">
                    {t('🎭 Practice Coins & Unlocks Saved!')}
                  </div>
                ) : null}

                {committedResult.droppedItem ? (
                  <button
                    type="button"
                    onClick={() => setLootDrop(committedResult.droppedItem)}
                    className="w-full text-left rounded-sm border-2 border-[#18181b] bg-purple-200 hover:bg-purple-300 px-2.5 py-2 text-xs text-[#18181b] font-black shadow-[2px_2px_0_#18181b] cursor-pointer"
                  >
                    {t('🎁 UNLOCKED:')} {t(committedResult.droppedItem.name)}{' '}
                    {t('(TAP)')}
                  </button>
                ) : null}

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setFinaleTab('share');
                    }}
                    className="pixel-btn font-pixel flex-1 py-2.5 bg-orange-400 hover:bg-orange-300 text-[#18181b] text-[11px] font-black cursor-pointer"
                  >
                    {t('⚖️ SHARE COMMENT')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      onPlayAgain();
                    }}
                    className="pixel-btn font-pixel flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-black cursor-pointer"
                  >
                    {t('🔄 MIRROR')}
                  </button>
                </div>
              </div>

              <div className="md:col-span-7 rounded-sm border-2 border-[#18181b] bg-white p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-pixel text-xs font-black text-[#18181b]">
                    🏆 r/{subredditName} {t('TOP STYLISTS')}
                  </span>
                  {pulse ? (
                    <span className="font-pixel text-[10px] px-1.5 py-0.5 rounded-xs bg-amber-100 border border-[#18181b] font-black">
                      👥 {pulse.stylistsToday} • 🕊️ {pulse.nanaBlessingsToday}
                    </span>
                  ) : null}
                </div>
                {leaderboard.length === 0 ? (
                  <p className="text-xs text-slate-600">
                    {t('Play Official Daily to claim #1!')}
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-44 overflow-y-auto">
                    {leaderboard.map((entry) => (
                      <div
                        key={`${entry.rank}_${entry.username}`}
                        className="flex items-center justify-between gap-2 text-xs rounded-xs bg-[#fffbeb] px-2 py-1 border border-[#18181b]"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-pixel font-black text-indigo-800">
                            #{entry.rank}
                          </span>
                          <OptionalImg
                            src={entry.snoovatarUrl ?? '/snoo.png'}
                            alt={entry.username}
                            className="w-5 h-5 rounded-full border border-[#18181b] bg-indigo-100 object-contain shrink-0"
                            fallback={<span>👾</span>}
                          />
                          <span className="font-black truncate">
                            u/{entry.username}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0 font-pixel font-black">
                          {entry.streak >= 2 ? (
                            <span className="text-[9px] px-1 bg-orange-200 border border-[#18181b] rounded-xs">
                              🔥{entry.streak}D
                            </span>
                          ) : null}
                          <span>{entry.score}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {/* TAB 2: Round-by-Round Contestant Standings (Only shown on tap!) */}
          {finaleTab === 'ranks' ? (
            <div className="space-y-1.5 max-h-56 overflow-y-auto">
              {currentRound.standings.map((row, idx) => (
                <div
                  key={row.contestantId}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-xs border text-xs ${
                    row.isPlayer
                      ? 'bg-indigo-100 border-[#18181b] font-black'
                      : row.eliminated
                        ? 'bg-rose-50/60 border-slate-300 opacity-70'
                        : 'bg-white border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="font-pixel text-[11px]">#{idx + 1}</span>
                    <span className="truncate">{row.name}</span>
                    <span className="font-pixel text-[9px] px-1 border border-slate-400 rounded-xs">
                      {t(row.stamp)}
                    </span>
                  </div>
                  <span className="font-pixel font-black shrink-0">
                    {row.cumulativeScore} {t('PTS')}
                  </span>
                </div>
              ))}
            </div>
          ) : null}

          {/* TAB 3: Coin Breakdown & Reddit Comment Share */}
          {finaleTab === 'share' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-sm border-2 border-[#18181b] bg-white p-2.5 text-xs space-y-1 font-semibold">
                <div className="flex justify-between">
                  <span>{t('Runway Prize')}</span>
                  <span className="font-pixel text-emerald-700">
                    +{committedResult.prizeCoins}C
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{t('Street Quiz')}</span>
                  <span className="font-pixel text-emerald-700">
                    +{committedResult.streetCoins}C
                  </span>
                </div>
                {committedResult.bribeCostCoins > 0 ? (
                  <div className="flex justify-between">
                    <span>{t('Coffee Bribe')}</span>
                    <span className="font-pixel text-rose-700">
                      -{committedResult.bribeCostCoins}C
                    </span>
                  </div>
                ) : null}
                {committedResult.bribeRefundCoins > 0 ? (
                  <div className="flex justify-between">
                    <span>{t('Nana Refund')}</span>
                    <span className="font-pixel text-emerald-700">
                      +{committedResult.bribeRefundCoins}C
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between">
                  <span>{t('Daily Rent')}</span>
                  <span className="font-pixel text-rose-700">
                    -{committedResult.livingExpense}C
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <pre className="rounded-sm border-2 border-[#18181b] bg-[#18181b] text-amber-100 p-2 text-[9px] whitespace-pre-wrap font-mono max-h-28 overflow-y-auto">
                  {committedResult.shareText}
                </pre>
                <input
                  type="text"
                  maxLength={140}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t('Optional comment note...')}
                  className="w-full rounded-sm border-2 border-[#18181b] bg-white px-2.5 py-1 text-xs font-semibold"
                />
                <button
                  type="button"
                  disabled={busy || Boolean(shareStatus)}
                  onClick={() => void handleShareClick()}
                  className="pixel-btn font-pixel w-full py-2 font-black text-xs bg-orange-400 hover:bg-orange-300 text-[#18181b] cursor-pointer disabled:opacity-60"
                >
                  {shareStatus
                    ? t('✓ POSTED!')
                    : t('⚖️ POST TO REDDIT COMMENTS')}
                </button>
                {shareStatus ? (
                  <p className="text-[11px] text-emerald-800 font-bold">
                    {shareStatus}
                  </p>
                ) : null}
                {shareError ? (
                  <p className="text-[11px] text-rose-700 font-bold">
                    {shareError}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
