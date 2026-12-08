import { useEffect, useMemo, useState } from 'react';
import { COFFEE_FEE_COST } from '../../shared/gameEngine';
import {
  getLocalizedItem,
  getLocalizedJudge,
  getLocalizedMemo,
  localizeContestantName,
  localizeFlair,
  localizeStamp,
  localizeVerdictLine,
} from '../../shared/i18nCatalogVi';
import type {
  AuraBuff,
  CharacterGender,
  CommunityPulse,
  DailyTheme,
  EquippedOutfit,
  FashionItem,
  InterventionAction,
  JudgeId,
  JudgeProfile,
  JudgeSeatVerdict,
  LeaderboardEntry,
  MysteryChestReward,
  MysteryChestTier,
  OutfitSlotElements,
  OutfitUpgradeLevels,
  RunwayContestant,
  RunwayResult,
} from '../../shared/types';
import { useLanguage } from '../i18n/useLanguage';
import { sfx } from '../utils/sfx';
import { AnimatedPortraitCanvas } from './AnimatedPortraitCanvas';
import { Avatar2D } from './Avatar2D';
import { LootRevealModal } from './LootRevealModal';
import { OptionalImg } from './OptionalImg';
import { PixelStageCelebrationCanvas } from './PixelSwarmVfx';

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
  onCommitIntervention: (action: InterventionAction) => Promise<void>;
  onClaimChest: (
    chestIndex: 0 | 1 | 2
  ) => Promise<{
    chosen: MysteryChestReward;
    allChests: [MysteryChestReward, MysteryChestReward, MysteryChestReward];
  } | null>;
  onShare: (shareText: string, note?: string) => Promise<string>;
  onPlayAgain: () => void;
};

type StagePhase = 'parade' | 'judging' | 'results';
type FinaleTab = 'summary' | 'ranks' | 'share';

type StageModel = {
  id: string;
  name: string;
  isPlayer: boolean;
  gender: CharacterGender;
  equipped: EquippedOutfit;
  buffs: AuraBuff[];
  slotLevels?: Partial<OutfitUpgradeLevels> | undefined;
  slotElements?: OutfitSlotElements | undefined;
};

const JUDGE_SPEECH_CADENCE: Record<JudgeId, { hz: number; ms: number; robotic?: boolean }> = {
  red_tape: { hz: 300, ms: 30 },
  hoa_brenda: { hz: 515, ms: 24 },
  moonbeam: { hz: 460, ms: 34 },
  hr_susan: { hz: 440, ms: 26 },
  automod: { hz: 625, ms: 20, robotic: true },
  bella_ego: { hz: 545, ms: 25 },
  monsieur_void: { hz: 265, ms: 36 },
  timmy_rules: { hz: 585, ms: 22 },
  officer_bob: { hz: 280, ms: 32 },
  nana_halo: { hz: 485, ms: 30 },
};

const getJudgeStripPath = (assetPath: string): string =>
  assetPath.replace('/assets/npcs/', '/assets/npcs/anim/').replace('.png', '_strip.png');

const CHEST_PALETTES = [
  { wood: '#991b1b', woodDark: '#450a0a', trim: '#fbbf24', gem: '#38bdf8' },
  { wood: '#065f46', woodDark: '#022c22', trim: '#fde047', gem: '#f472b6' },
  { wood: '#5b21b6', woodDark: '#2e1065', trim: '#facc15', gem: '#34d399' },
] as const;

const PixelChestSvg = ({
  variant,
  isOpen,
}: {
  variant: 0 | 1 | 2;
  isOpen: boolean;
}) => {
  const pal = CHEST_PALETTES[variant];
  return (
    <svg
      viewBox="0 0 32 28"
      className="w-16 h-14 mx-auto pixelated drop-shadow-[0_3px_0_#090d16]"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {isOpen ? (
        <>
          {/* Raised Chest Lid + Radiant Golden Glow */}
          <rect x="4" y="2" width="24" height="7" fill="#18181b" />
          <rect x="5" y="3" width="22" height="5" fill={pal.wood} />
          <rect x="5" y="3" width="2" height="5" fill={pal.trim} />
          <rect x="25" y="3" width="2" height="5" fill={pal.trim} />
          <rect x="14" y="3" width="4" height="5" fill={pal.trim} />
          {/* Glowing Treasure Interior */}
          <rect x="5" y="9" width="22" height="5" fill="#fef08a" />
          <rect x="8" y="8" width="16" height="3" fill="#ffffff" />
          <rect x="11" y="6" width="2" height="2" fill="#fde047" />
          <rect x="19" y="5" width="2" height="2" fill="#38bdf8" />
        </>
      ) : (
        <>
          {/* Closed Rounded Pixel Lid */}
          <rect x="5" y="5" width="22" height="2" fill="#18181b" />
          <rect x="4" y="7" width="24" height="7" fill="#18181b" />
          <rect x="6" y="6" width="20" height="2" fill={pal.wood} />
          <rect x="5" y="8" width="22" height="5" fill={pal.wood} />
          <rect x="6" y="6" width="2" height="7" fill={pal.trim} />
          <rect x="24" y="6" width="2" height="7" fill={pal.trim} />
          <rect x="14" y="6" width="4" height="7" fill={pal.trim} />
        </>
      )}
      {/* Lower Chest Body */}
      <rect x="4" y="13" width="24" height="12" fill="#18181b" />
      <rect x="5" y="14" width="22" height="10" fill={pal.wood} />
      <rect x="5" y="21" width="22" height="3" fill={pal.woodDark} />
      {/* Gold Vertical Straps */}
      <rect x="6" y="14" width="2" height="10" fill={pal.trim} />
      <rect x="24" y="14" width="2" height="10" fill={pal.trim} />
      {/* Center Jewel Lock */}
      <rect x="13" y="12" width="6" height="6" fill="#18181b" />
      <rect x="14" y="13" width="4" height="4" fill={pal.trim} />
      <rect x="15" y="14" width="2" height="2" fill={pal.gem} />
    </svg>
  );
};

const getChestTierBadge = (
  tier: MysteryChestTier,
  isVi: boolean
): { label: string; bg: string } => {
  if (tier === 'mythic') {
    return {
      label: isVi ? '👑 ĐỘC BẢN (12%)' : '👑 MYTHIC (12%)',
      bg: 'bg-purple-600 text-amber-200 border-amber-300',
    };
  }
  if (tier === 'rare') {
    return {
      label: isVi ? '💎 HIẾM (33%)' : '💎 RARE (33%)',
      bg: 'bg-indigo-600 text-cyan-100 border-cyan-300',
    };
  }
  return {
    label: isVi ? '✨ PHỔ THÔNG (55%)' : '✨ COMMON (55%)',
    bg: 'bg-emerald-700 text-white border-emerald-300',
  };
};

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
  onClaimChest,
  onShare,
  onPlayAgain,
}: SceneRunwayProps) => {
  const { lang, isVi, langMeta, ui } = useLanguage();
  const [visibleRoundIdx, setVisibleRoundIdx] = useState(0);
  const [stagePhase, setStagePhase] = useState<StagePhase>('parade');
  const [paradeStep, setParadeStep] = useState(0);
  const [speakingJudgeIdx, setSpeakingJudgeIdx] = useState(0);
  const [typedCount, setTypedCount] = useState(0);
  const [selectedSeatQuoteIdx, setSelectedSeatQuoteIdx] = useState<number>(0);
  const [walkKey, setWalkKey] = useState(0);
  const [showIntervHelp, setShowIntervHelp] = useState(false);
  const [finaleTab, setFinaleTab] = useState<FinaleTab>('summary');
  const [lootDrop, setLootDrop] = useState<FashionItem | null>(null);
  const [claimedChests, setClaimedChests] = useState<{
    pickedIndex: 0 | 1 | 2;
    chosen: MysteryChestReward;
    allChests: [MysteryChestReward, MysteryChestReward, MysteryChestReward];
  } | null>(null);
  const [note, setNote] = useState('');
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);

  const activeResult = committedResult ?? previewRound1;
  const awaitingIntervention = committedResult === null;
  const currentRound = activeResult.rounds[visibleRoundIdx]!;
  const panelJudges: [JudgeProfile, JudgeProfile, JudgeProfile] = currentRound.judges ?? [
    currentRound.judge,
    dailyTheme.judges[1],
    dailyTheme.judges[2],
  ];

  const r1PlayerRow = activeResult.rounds[0].standings.find((s) => s.isPlayer);
  const r2PlayerRow = activeResult.rounds[1].standings.find((s) => s.isPlayer);
  const playerEliminatedR1 = Boolean(r1PlayerRow?.eliminated);
  const playerEliminatedR2 = Boolean(
    !playerEliminatedR1 && r2PlayerRow?.eliminated && !activeResult.nanaHaloTriggered
  );

  const playerRow = currentRound.standings.find((s) => s.isPlayer);
  const isPlayerInCurrentRound = Boolean(playerRow);
  const playerRoundRank = playerRow
    ? currentRound.standings.findIndex((s) => s.isPlayer) + 1
    : null;

  // Target row whose panelVerdicts the 3 judges speak aloud (player if active, otherwise #1 surviving rival)
  const critiquedRow = playerRow ?? currentRound.standings[0]!;
  const fallbackVerdict: JudgeSeatVerdict = {
    judgeId: currentRound.judge.id,
    judgeName: currentRound.judge.name,
    judgeDelta: critiquedRow.judgeDelta,
    stamp: critiquedRow.stamp,
    verdictLine: critiquedRow.verdictLine,
  };
  const activeSeatVerdicts: [JudgeSeatVerdict, JudgeSeatVerdict, JudgeSeatVerdict] =
    critiquedRow.panelVerdicts ?? [fallbackVerdict, fallbackVerdict, fallbackVerdict];

  // Build active stage models strictly from contestants surviving IN THIS ROUND
  const activeRoundModels: StageModel[] = useMemo(() => {
    const models: StageModel[] = [];
    for (const row of currentRound.standings) {
      if (row.isPlayer) {
        models.push({
          id: 'player',
          name: row.name,
          isPlayer: true,
          gender,
          equipped,
          buffs,
          slotLevels: activeResult.slotLevels,
          slotElements: activeResult.slotElements,
        });
      } else {
        const opp = opponents.find((o) => o.id === row.contestantId);
        if (opp) {
          models.push({
            id: opp.id,
            name: opp.name,
            isPlayer: false,
            gender: opp.gender,
            equipped: opp.equipped,
            buffs: opp.buffs,
            slotLevels: opp.slotLevels,
            slotElements: opp.slotElements,
          });
        }
      }
    }
    return models;
  }, [
    currentRound.standings,
    gender,
    equipped,
    buffs,
    activeResult.slotLevels,
    activeResult.slotElements,
    opponents,
  ]);

  // Order models for the opening parade WITHOUT leaking their round scores/ranks!
  const paradeOrderedModels: StageModel[] = useMemo(() => {
    const rivalsOnly = [...activeRoundModels.filter((m) => !m.isPlayer)].sort((a, b) =>
      a.id.localeCompare(b.id)
    );
    const playerModel = activeRoundModels.find((m) => m.isPlayer);
    return playerModel ? [...rivalsOnly, playerModel] : rivalsOnly;
  }, [activeRoundModels]);

  // Select 3 models for the current parade wave (Wave 0, Wave 1, Wave 2 climax with Player center!)
  const currentParadeTrio = useMemo((): {
    center: StageModel;
    left: StageModel | null;
    right: StageModel | null;
  } => {
    const total = paradeOrderedModels.length;
    const playerModel = paradeOrderedModels.find((m) => m.isPlayer) ?? null;
    const rivalsOnly = paradeOrderedModels.filter((m) => !m.isPlayer);

    if (paradeStep >= 2 && playerModel) {
      return {
        center: playerModel,
        left: rivalsOnly[0] ?? null,
        right: rivalsOnly[1] ?? null,
      };
    }

    const offset = (paradeStep * 3) % Math.max(1, rivalsOnly.length);
    const pickRival = (idx: number): StageModel | null =>
      rivalsOnly.length > 0 ? (rivalsOnly[idx % rivalsOnly.length] ?? null) : null;

    const c = pickRival(offset) ?? paradeOrderedModels[total - 1]!;
    const l = rivalsOnly.length >= 2 ? pickRival(offset + 1) : null;
    const r = rivalsOnly.length >= 3 ? pickRival(offset + 2) : null;
    return {
      center: c,
      left: l && l.id !== c.id ? l : null,
      right: r && r.id !== c.id && r.id !== l?.id ? r : null,
    };
  }, [paradeOrderedModels, paradeStep]);

  // Showcase trio during 'judging' & 'results'
  const judgedTrio = useMemo((): {
    center: StageModel;
    left: StageModel | null;
    right: StageModel | null;
  } => {
    const playerModel = activeRoundModels.find((m) => m.isPlayer) ?? null;
    const center = playerModel ?? activeRoundModels[0]!;
    const others = activeRoundModels.filter((m) => m.id !== center.id);
    return {
      center,
      left: others[0] ?? null,
      right: others[1] ?? null,
    };
  }, [activeRoundModels]);

  const activeSpeakingJudge = panelJudges[speakingJudgeIdx] ?? panelJudges[0];
  const activeSpeakingVerdict = activeSeatVerdicts[speakingJudgeIdx] ?? activeSeatVerdicts[0];
  const activeJudgeFullLine = localizeVerdictLine(activeSpeakingVerdict.verdictLine, lang);
  const isCurrentLineDone = typedCount >= activeJudgeFullLine.length;

  const startRound = (roundIdx: number) => {
    setVisibleRoundIdx(roundIdx);
    setStagePhase('parade');
    setParadeStep(0);
    setSpeakingJudgeIdx(0);
    setTypedCount(0);
    setSelectedSeatQuoteIdx(0);
    setWalkKey((k) => k + 1);
  };

  const skipToJudging = () => {
    sfx.shutter();
    setStagePhase('judging');
    setSpeakingJudgeIdx(0);
    setTypedCount(0);
  };

  const finalizeRoundResults = () => {
    setStagePhase('results');
    setSelectedSeatQuoteIdx(0);
    if (
      visibleRoundIdx === 2 &&
      committedResult &&
      (committedResult.finalRank <= 3 || committedResult.nanaHaloTriggered)
    ) {
      sfx.fanfare();
    }
  };

  const skipToResults = () => {
    sfx.stamp(playerRow ? playerRow.judgeDelta >= 0 : true);
    finalizeRoundResults();
  };

  // Phase 1: Live Catwalk Parade Waves -> Auto-transition to 3-Judge Council (waits until Round 1 Gate choice is made!)
  useEffect(() => {
    if (awaitingIntervention || stagePhase !== 'parade') return;
    const t1 = setTimeout(() => {
      setParadeStep(1);
    }, 1300);
    const t2 = setTimeout(() => {
      setParadeStep(2);
      sfx.shutter();
    }, 2600);
    const t3 = setTimeout(() => {
      setStagePhase('judging');
      setSpeakingJudgeIdx(0);
      setTypedCount(0);
    }, 4100);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [awaitingIntervention, stagePhase, visibleRoundIdx, walkKey]);

  // Phase 2: Rhythmic Per-Judge Typewriter Speech Cadence (Judge 1 -> Judge 2 -> Judge 3)
  useEffect(() => {
    if (awaitingIntervention || stagePhase !== 'judging') return;

    const cadence = JUDGE_SPEECH_CADENCE[activeSpeakingJudge.id] ?? { hz: 420, ms: 28 };

    if (typedCount < activeJudgeFullLine.length) {
      const prevChar = typedCount > 0 ? activeJudgeFullLine[typedCount - 1] : '';
      let delayMs = cadence.ms;
      if (prevChar === '.' || prevChar === '!' || prevChar === '?' || prevChar === '—') {
        delayMs += 95;
      } else if (prevChar === ',' || prevChar === ':' || prevChar === ';') {
        delayMs += 55;
      }

      const timer = setTimeout(() => {
        const nextIdx = typedCount + 1;
        const ch = activeJudgeFullLine.charCodeAt(typedCount) || 65;
        if (ch > 32 && nextIdx % 2 === 1) {
          sfx.talkBlip(cadence.hz, ch, Boolean(cadence.robotic));
        }
        if (nextIdx >= activeJudgeFullLine.length) {
          sfx.stamp(activeSpeakingVerdict.judgeDelta >= 0);
        }
        setTypedCount(nextIdx);
      }, delayMs);

      return () => clearTimeout(timer);
    }

    // Current judge finished speaking: pause 760ms to admire stamp, then advance
    const nextTimer = setTimeout(() => {
      if (speakingJudgeIdx < 2) {
        setSpeakingJudgeIdx((i) => i + 1);
        setTypedCount(0);
      } else {
        setStagePhase('results');
        setSelectedSeatQuoteIdx(0);
        if (
          visibleRoundIdx === 2 &&
          committedResult &&
          (committedResult.finalRank <= 3 || committedResult.nanaHaloTriggered)
        ) {
          sfx.fanfare();
        }
      }
    }, 760);

    return () => clearTimeout(nextTimer);
  }, [
    awaitingIntervention,
    stagePhase,
    speakingJudgeIdx,
    typedCount,
    activeJudgeFullLine,
    activeSpeakingJudge.id,
    activeSpeakingVerdict.judgeDelta,
    visibleRoundIdx,
    committedResult,
  ]);

  const handleSpeechBoxTap = () => {
    if (stagePhase !== 'judging') return;
    if (!isCurrentLineDone) {
      sfx.stamp(activeSpeakingVerdict.judgeDelta >= 0);
      setTypedCount(activeJudgeFullLine.length);
      return;
    }
    sfx.click();
    if (speakingJudgeIdx < 2) {
      setSpeakingJudgeIdx((i) => i + 1);
      setTypedCount(0);
    } else {
      finalizeRoundResults();
    }
  };

  const handleChooseAction = async (action: InterventionAction) => {
    sfx.click();
    await onCommitIntervention(action);
    startRound(0);
  };

  const handlePickMysteryChest = async (chestIdx: 0 | 1 | 2) => {
    if (busy || claimedChests !== null) return;
    sfx.chestCreakOpen();
    const res = await onClaimChest(chestIdx);
    if (res) {
      setClaimedChests({
        pickedIndex: chestIdx,
        chosen: res.chosen,
        allChests: res.allChests,
      });
      if (res.chosen.item) {
        setLootDrop(res.chosen.item);
      }
    }
  };

  const handleShareClick = async () => {
    const resToShare = committedResult ?? activeResult;
    sfx.shutter();
    setShareError(null);
    try {
      const msg = await onShare(resToShare.shareText, note);
      setShareStatus(msg);
    } catch (err) {
      setShareError(
        err instanceof Error ? err.message : isVi ? 'Đăng bình luận thất bại' : 'Share failed'
      );
    }
  };

  const round1PanelJudges = activeResult.rounds[0].judges ?? [
    activeResult.rounds[0].judge,
    dailyTheme.judges[1],
    dailyTheme.judges[2],
  ];
  const round2PanelJudges = activeResult.rounds[1].judges ?? [
    activeResult.rounds[1].judge,
    dailyTheme.judges[1],
    dailyTheme.judges[2],
  ];
  const round3PanelJudges = activeResult.rounds[2].judges ?? [
    activeResult.rounds[2].judge,
    dailyTheme.judges[2],
    dailyTheme.judges[0],
  ];
  const locStage1Memo = getLocalizedMemo(dailyTheme.stage1Memo, lang);
  const locRound2Amendment = getLocalizedMemo(dailyTheme.round2Amendment, lang);

  const stageTrio = stagePhase === 'parade' ? currentParadeTrio : judgedTrio;
  const centerMode =
    stagePhase === 'parade' && paradeStep < 2 ? 'catwalk_strut' : 'catwalk_pose';

  const isPlayerMatchOverHere =
    !awaitingIntervention &&
    stagePhase === 'results' &&
    ((visibleRoundIdx === 0 && playerEliminatedR1) ||
      (visibleRoundIdx === 1 && playerEliminatedR2) ||
      visibleRoundIdx === 2);

  const displayCenterOverheadText = (): { text: string; colorClass: string } => {
    const locCenterName = stageTrio.center.isPlayer
      ? isVi
        ? 'BẠN'
        : 'YOU'
      : localizeContestantName(stageTrio.center.name, lang);

    if (stagePhase === 'parade') {
      return {
        text: stageTrio.center.isPlayer
          ? isVi
            ? '✨ BẠN ĐANG TRÌNH DIỄN CATWALK!'
            : '✨ YOUR RUNWAY WALK!'
          : `✨ ${locCenterName}`,
        colorClass: stageTrio.center.isPlayer ? 'text-amber-300' : 'text-cyan-200',
      };
    }

    if (stagePhase === 'judging') {
      return {
        text: stageTrio.center.isPlayer
          ? isVi
            ? '⚖️ 3 GIÁM KHẢO ĐANG CHẤM...'
            : '⚖️ 3 JUDGES SCORING...'
          : `⚖️ ${locCenterName}`,
        colorClass: 'text-amber-200',
      };
    }

    // stagePhase === 'results'
    if (isPlayerInCurrentRound && playerRow && playerRoundRank !== null) {
      const eliminatedNow =
        playerRow.eliminated && !(visibleRoundIdx === 1 && activeResult.nanaHaloTriggered);
      if (eliminatedNow) {
        return {
          text: isVi
            ? `❌ HẠNG #${playerRoundRank}/${currentRound.remainingBefore} • DỪNG BƯỚC`
            : `❌ RANK #${playerRoundRank}/${currentRound.remainingBefore} • ELIMINATED`,
          colorClass: 'text-rose-300',
        };
      }
      if (visibleRoundIdx === 2 && playerRoundRank === 1) {
        return {
          text: isVi
            ? `👑 QUÁN QUÂN #1 • ${playerRow.cumulativeScore} ĐIỂM!`
            : `👑 CHAMPION #1 • ${playerRow.cumulativeScore} PTS!`,
          colorClass: 'text-yellow-300',
        };
      }
      return {
        text: isVi
          ? `⚡ HẠNG #${playerRoundRank}/${currentRound.remainingBefore} • ${playerRow.cumulativeScore} ĐIỂM`
          : `⚡ RANK #${playerRoundRank}/${currentRound.remainingBefore} • ${playerRow.cumulativeScore} PTS`,
        colorClass: 'text-emerald-300',
      };
    }

    const topRow = currentRound.standings[0];
    return {
      text: `👑 ${locCenterName} • ${topRow?.cumulativeScore ?? 0} ${isVi ? 'ĐIỂM' : 'PTS'}`,
      colorClass: 'text-amber-300',
    };
  };

  const centerCallout = displayCenterOverheadText();

  const chosenChestItem = claimedChests?.chosen.item
    ? getLocalizedItem(claimedChests.chosen.item, lang)
    : null;

  // ROUND 1 BACKSTAGE GATE CHECK-IN: CHOOSE WHETHER TO BRIBE RIGHT BEFORE ENTERING ROUND 1!
  if (awaitingIntervention) {
    const r1LeadJudge = getLocalizedJudge(round1PanelJudges[0], lang);
    return (
      <div className="flex flex-col gap-2.5 w-full max-w-4xl mx-auto">
        <div className="pixel-panel-sm bg-[#111827] text-white px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-pixel text-[10px] font-black px-2 py-0.5 rounded-xs bg-amber-300 text-[#18181b]">
              {ui.runwayGateBadge}
            </span>
            <span className="font-pixel text-[10px] font-bold text-cyan-200">
              {ui.runwayGateSubtitle}
            </span>
          </div>
          <div className="flex items-center gap-2 font-pixel text-[11px] font-black">
            <span className="px-2 py-0.5 rounded-xs bg-purple-900/90 border border-purple-300 text-purple-100">
              ✨ {currentAura} {langMeta.auraUnit}
            </span>
            <span className="px-2 py-0.5 rounded-xs bg-amber-300 border border-[#18181b] text-[#18181b]">
              💰 {availableCoinsForBribe}C
            </span>
          </div>
        </div>

        <div className="pixel-panel relative bg-[#090d16] text-white p-3.5 sm:p-4 overflow-hidden space-y-3">
          <OptionalImg
            src="/assets/backgrounds/runway_catwalk_persp.png"
            alt="Backstage Runway Curtain"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-28 pointer-events-none pixelated"
            fallback={null}
          />

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Player Character Ready at the Runway Gate */}
            <div className="md:col-span-4 rounded-sm border-2 border-amber-300/60 bg-[#111827]/90 p-2.5 flex flex-col items-center text-center">
              <span className="font-pixel text-[10px] font-black text-amber-300 mb-1">
                {isVi ? '✨ BỘ CÁNH CỦA BẠN TẠI CỔNG' : '✨ YOUR LOOK AT THE GATE'}
              </span>
              <Avatar2D
                equipped={equipped}
                gender={gender}
                buffs={buffs}
                mode="catwalk_pose"
                size="md"
                empowerBurst={true}
                slotLevels={activeResult.slotLevels}
                slotElements={activeResult.slotElements}
              />
              <p className="font-pixel text-[9px] text-cyan-200 mt-1">
                {isVi
                  ? '11 thí sinh tranh 7 vé vào Bán kết'
                  : '11 contestants competing for 7 Semi-Final spots'}
              </p>
            </div>

            {/* Round 1 Panel Preview & Directive Memo */}
            <div className="md:col-span-8 space-y-2.5">
              <div className="rounded-sm border-2 border-amber-300 bg-[#1e1b4b]/95 p-2.5 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-pixel text-[10px] sm:text-xs font-black text-amber-300">
                    {isVi
                      ? '⚖️ HỘI ĐỒNG 3 GIÁM KHẢO VÒNG 1 ĐANG NGỒI TRONG KHÁN PHÒNG:'
                      : '⚖️ ROUND 1 3-JUDGE PANEL WAITING ON STAGE:'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setShowIntervHelp((v) => !v);
                    }}
                    className="pixel-btn font-pixel px-2 py-0.5 bg-amber-300 hover:bg-amber-200 text-[#18181b] text-[9px] font-black cursor-pointer"
                  >
                    {isVi ? '📜 SOI TÍNH CÁCH GK ⓘ' : '📜 JUDGE HINTS ⓘ'}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {round1PanelJudges.map((judge, idx) => {
                    const locJ = getLocalizedJudge(judge, lang);
                    return (
                      <div
                        key={judge.id}
                        className={`rounded-xs border p-1.5 flex items-center gap-1.5 ${
                          idx === 0
                            ? 'border-amber-300 bg-indigo-950 shadow-[0_0_10px_rgba(253,224,71,0.28)]'
                            : 'border-slate-600 bg-slate-900/90'
                        }`}
                      >
                        <div className="w-9 h-11 shrink-0 rounded-xs border border-amber-300/60 bg-[#090d16] overflow-hidden">
                          <AnimatedPortraitCanvas
                            baseSrc={judge.assetPath}
                            stripSrc={getJudgeStripPath(judge.assetPath)}
                            alt={locJ.name}
                            isSpeaking={false}
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="block font-pixel text-[8px] font-black text-amber-300">
                            {idx === 0
                              ? isVi
                                ? '★ CHỦ TỊCH V1'
                                : '★ R1 CHAIR'
                              : isVi
                                ? `GHẾ #${idx + 1}`
                                : `SEAT #${idx + 1}`}
                          </span>
                          <p className="font-pixel text-[9px] sm:text-[10px] font-black text-white truncate">
                            {locJ.name}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xs bg-[#090d16]/90 border border-amber-200/40 px-2.5 py-1.5 text-[11px] text-amber-100">
                  <strong className="font-pixel text-amber-300 mr-1">
                    {isVi ? '📋 Chỉ thị Vòng 1:' : '📋 Stage 1 Memo:'}
                  </strong>
                  {locStage1Memo.text}
                </div>

                {showIntervHelp ? (
                  <div className="rounded-xs bg-amber-100 border-2 border-[#18181b] px-2.5 py-2 text-[11px] text-[#18181b] space-y-1">
                    <p className="font-black text-indigo-950">
                      {isVi
                        ? `💡 Chủ tịch Vòng 1 (${r1LeadJudge.name}) là người trực tiếp nhận Đút lót / Kháng cáo / Đổ lỗi:`
                        : `💡 Round 1 Chair (${r1LeadJudge.name}) directly evaluates your Bribe / Appeal / Blame:`}
                    </p>
                    {round1PanelJudges.map((j) => {
                      const lj = getLocalizedJudge(j, lang);
                      return (
                        <p key={j.id}>
                          <strong>{lj.name}:</strong> {lj.hintText}
                        </p>
                      );
                    })}
                  </div>
                ) : null}
              </div>

              {/* PRE-ROUND-1 BRIBE OR FAIR PLAY DECISION PANEL */}
              <div className="rounded-sm border-2 border-[#18181b] bg-[#fffbeb] text-[#18181b] p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <h3 className="font-pixel text-xs font-black text-[#18181b]">
                    {ui.runwayGatePrompt}
                  </h3>
                  <span className="font-pixel text-[9px] font-bold text-indigo-800">
                    {isVi
                      ? `Chủ tịch nhận: ${r1LeadJudge.name}`
                      : `Chair: ${r1LeadJudge.name}`}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={busy || availableCoinsForBribe < COFFEE_FEE_COST}
                    onClick={() => void handleChooseAction('coffee_fee')}
                    className="pixel-btn bg-amber-200 hover:bg-amber-300 py-2.5 px-3 text-left cursor-pointer disabled:opacity-50 flex items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-pixel text-xs font-black text-amber-950 block">
                        {ui.runwayBribeBtn}
                      </span>
                      <span className="text-[11px] font-bold text-slate-800">
                        {ui.runwayBribeDesc}
                      </span>
                    </div>
                    <span className="font-pixel text-xs font-black px-2 py-1 rounded-xs bg-[#18181b] text-amber-300 shrink-0">
                      -{COFFEE_FEE_COST}C
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleChooseAction('none')}
                    className="pixel-btn bg-emerald-300 hover:bg-emerald-200 py-2.5 px-3 text-left cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-pixel text-xs font-black text-[#18181b] block">
                        {ui.runwayNoBribeBtn}
                      </span>
                      <span className="text-[11px] font-bold text-slate-800">
                        {ui.runwayNoBribeDesc}
                      </span>
                    </div>
                    <span className="font-pixel text-xs font-black px-2 py-1 rounded-xs bg-white border border-[#18181b] text-[#18181b] shrink-0">
                      0C
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleChooseAction('appeal')}
                    className="pixel-btn bg-indigo-100 hover:bg-indigo-200 py-2 px-3 text-left cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-pixel text-[11px] font-black text-indigo-950 block">
                        {ui.runwayAppealBtn}
                      </span>
                      <span className="text-[10px] font-bold text-slate-700">
                        {ui.runwayAppealDesc}
                      </span>
                    </div>
                    <span className="font-pixel text-[10px] font-black text-indigo-900 shrink-0">
                      0C
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={busy || currentAura < 15}
                    onClick={() => void handleChooseAction('blame_opponent')}
                    className="pixel-btn bg-rose-100 hover:bg-rose-200 py-2 px-3 text-left cursor-pointer disabled:opacity-50 flex items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-pixel text-[11px] font-black text-rose-950 block">
                        {ui.runwayBlameBtn}
                      </span>
                      <span className="text-[10px] font-bold text-slate-700">
                        {ui.runwayBlameDesc}
                      </span>
                    </div>
                    <span className="font-pixel text-[10px] font-black text-rose-900 shrink-0">
                      -15✨
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5 w-full max-w-4xl mx-auto">
      <LootRevealModal
        item={lootDrop}
        subtitle={
          isVi ? 'PHẦN THƯỞNG HÒM BÍ ẨN QUÁN QUÂN!' : 'CHAMPION MYSTERY CHEST REWARD!'
        }
        onClose={() => setLootDrop(null)}
      />

      {/* COMPACT SURVIVING CONTESTANT LINEUP STRIP (11 -> 7 -> 3) */}
      <div className="pixel-panel-sm bg-[#111827] text-white px-2.5 py-1.5 flex flex-col gap-1">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5">
            <span className="font-pixel text-[10px] font-black px-2 py-0.5 rounded-xs bg-amber-300 text-[#18181b]">
              {visibleRoundIdx === 0
                ? isVi
                  ? 'VÒNG 1: MỞ MÀN (11→7)'
                  : 'ROUND 1: OPENING (11→7)'
                : visibleRoundIdx === 1
                  ? isVi
                    ? 'VÒNG 2: BÁN KẾT (7→3)'
                    : 'ROUND 2: SEMI-FINAL (7→3)'
                  : isVi
                    ? 'VÒNG 3: CHUNG KẾT (3→1)'
                    : 'ROUND 3: GRAND FINALE (3→1)'}
            </span>
            <span className="font-pixel text-[9px] font-bold text-cyan-200">
              {stagePhase === 'parade'
                ? isVi
                  ? '🎬 ĐANG TRÌNH DIỄN CATWALK'
                  : '🎬 LIVE CATWALK PARADE'
                : stagePhase === 'judging'
                  ? isVi
                    ? `⚖️ GIÁM KHẢO ${speakingJudgeIdx + 1}/3 ĐANG NHẬN XÉT`
                    : `⚖️ JUDGE ${speakingJudgeIdx + 1}/3 SPEAKING`
                  : isVi
                    ? '🏆 ĐÃ CÔNG BỐ KẾT QUẢ VÒNG'
                    : '🏆 ROUND VERDICTS LOCKED'}
            </span>
          </div>

          <span className="font-pixel text-[9px] font-bold text-amber-200">
            {isVi
              ? `👥 ${activeRoundModels.length} THÍ SINH TRÊN SÀN`
              : `👥 ${activeRoundModels.length} ON STAGE`}
          </span>
        </div>

        <div className="flex flex-wrap gap-1">
          {(stagePhase === 'results'
            ? currentRound.standings.map((r, i) => ({
                id: r.contestantId,
                name: r.name,
                isPlayer: r.isPlayer,
                eliminated: r.eliminated,
                rank: i + 1,
              }))
            : paradeOrderedModels.map((m) => ({
                id: m.id,
                name: m.name,
                isPlayer: m.isPlayer,
                eliminated: false,
                rank: null,
              }))
          ).map((entry) => {
            const locName = entry.isPlayer
              ? isVi
                ? '★ BẠN'
                : '★ YOU'
              : localizeContestantName(entry.name, lang);
            return (
              <span
                key={entry.id}
                className={`font-pixel text-[9px] px-1.5 py-0.5 rounded-xs border ${
                  stagePhase === 'results' && entry.eliminated
                    ? 'bg-rose-950/80 border-rose-500/50 text-rose-300 line-through opacity-75'
                    : entry.isPlayer
                      ? 'bg-amber-300 border-[#18181b] text-[#18181b] font-black'
                      : 'bg-slate-800 border-slate-600 text-slate-100'
                }`}
              >
                {entry.rank !== null ? `#${entry.rank} ` : ''}
                {locName}
              </span>
            );
          })}
        </div>
      </div>

      {/* CINEMATIC PERSPECTIVE CATWALK STAGE */}
      <div className="pixel-panel relative bg-[#090d16] text-white h-102 sm:h-112 overflow-hidden select-none">
        <OptionalImg
          src="/assets/backgrounds/runway_catwalk_persp.png"
          alt="Perspective Fashion Catwalk"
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

        {/* Audience Paparazzi Camera Flashes */}
        <div className="pointer-events-none absolute inset-0 z-10">
          <span className="absolute top-[42%] left-[9%] w-3 h-3 bg-cyan-200 rounded-full shadow-[0_0_12px_#fff] animate-pixel-flash" />
          <span
            className="absolute top-[48%] right-[11%] w-3.5 h-3.5 bg-amber-100 rounded-full shadow-[0_0_14px_#fde047] animate-pixel-flash"
            style={{ animationDelay: '650ms' }}
          />
          <span
            className="absolute top-[56%] left-[14%] w-2.5 h-2.5 bg-white rounded-full shadow-[0_0_10px_#fff] animate-pixel-flash"
            style={{ animationDelay: '1250ms' }}
          />
        </div>

        {/* 60fps Pixel Fireworks, Bouncing Gold Coin Fountain & Swirling Ribbons */}
        <PixelStageCelebrationCanvas
          mode="runway_victory"
          burstTick={stagePhase === 'results' ? visibleRoundIdx + walkKey + 1 : 0}
          slamTick={
            stagePhase === 'results' &&
            visibleRoundIdx === 2 &&
            committedResult &&
            (committedResult.finalRank <= 3 || committedResult.nanaHaloTriggered)
              ? visibleRoundIdx + walkKey + 10
              : 0
          }
          overdrive={true}
          continuousJackpot={Boolean(
            stagePhase === 'results' &&
              visibleRoundIdx === 2 &&
              committedResult &&
              (committedResult.finalRank <= 3 || committedResult.nanaHaloTriggered)
          )}
          accentColor="#fde047"
          width={380}
          height={230}
          className="absolute inset-0 w-full h-full z-25"
        />

        {/* Top-Left Stage HUD: Round Switcher + Replay + Fast-Forward Skip */}
        <div className="absolute top-2.5 left-2.5 z-30 flex flex-wrap items-center gap-1">
          {!awaitingIntervention ? (
            [0, 1, 2].map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  sfx.click();
                  startRound(idx);
                }}
                className={`pixel-btn font-pixel px-2 py-0.5 text-[10px] font-black cursor-pointer ${
                  visibleRoundIdx === idx
                    ? 'bg-amber-300 text-[#18181b]'
                    : 'bg-[#090d16]/90 text-white hover:bg-indigo-900'
                }`}
              >
                {isVi ? `V${idx + 1}` : `R${idx + 1}`}
              </button>
            ))
          ) : (
            <span className="font-pixel px-2 py-0.5 rounded-xs border border-amber-300 bg-[#090d16]/90 text-amber-300 text-[10px] font-black">
              {isVi ? 'VÒNG 1' : 'ROUND 1'}
            </span>
          )}

          <button
            type="button"
            onClick={() => {
              sfx.click();
              startRound(visibleRoundIdx);
            }}
            className="pixel-btn font-pixel px-2 py-0.5 bg-white/15 hover:bg-white/25 text-white text-[10px] font-black cursor-pointer"
          >
            {isVi ? '▶ DIỄN LẠI' : '▶ REPLAY'}
          </button>

          {stagePhase === 'parade' ? (
            <button
              type="button"
              onClick={skipToJudging}
              className="pixel-btn font-pixel px-2 py-0.5 bg-amber-300 hover:bg-amber-200 text-[#18181b] text-[10px] font-black cursor-pointer"
            >
              {isVi ? '⏩ VÀO CHẤM ĐIỂM' : '⏩ TO JUDGES'}
            </button>
          ) : null}

          {stagePhase === 'judging' ? (
            <button
              type="button"
              onClick={skipToResults}
              className="pixel-btn font-pixel px-2 py-0.5 bg-emerald-300 hover:bg-emerald-200 text-[#18181b] text-[10px] font-black cursor-pointer"
            >
              {isVi ? '⏩ XEM KẾT QUẢ' : '⏩ SKIP VERDICTS'}
            </button>
          ) : null}
        </div>

        {/* Top-Right Badges: Spectator Notice or Secret Nana Halo Coup */}
        <div className="absolute top-2.5 right-2.5 z-30 flex flex-col items-end gap-1">
          {!isPlayerInCurrentRound ? (
            <span className="font-pixel px-2 py-0.5 rounded-xs border border-rose-400 bg-rose-950/90 text-rose-200 text-[9px] font-black">
              {isVi
                ? `👁️ CHẾ ĐỘ KHÁN GIẢ (ĐÃ LOẠI Ở VÒNG ${playerEliminatedR1 ? 1 : 2})`
                : `👁️ SPECTATING (ELIMINATED R${playerEliminatedR1 ? 1 : 2})`}
            </span>
          ) : null}

          {!awaitingIntervention && committedResult?.nanaHaloTriggered && visibleRoundIdx === 2 ? (
            <div className="pixel-memo px-2.5 py-0.5 text-[10px] font-pixel font-black text-amber-900">
              {isVi ? '🕊️ PHÉP MÀU BÀ NGOẠI NANA!' : '🕊️ NANA HALO MIRACLE!'}
            </div>
          ) : null}
        </div>

        {/* Left Wing Surviving Model with Borderless Floating Callout */}
        {stageTrio.left ? (
          <div
            key={`wing-l-${visibleRoundIdx}-${stagePhase}-${stageTrio.left.id}`}
            className="pointer-events-none absolute top-[14%] left-[13%] sm:left-[21%] z-10 scale-[0.55] opacity-85 brightness-90 flex flex-col items-center"
          >
            <span className="pixel-overhead-float font-pixel text-[14px] font-black text-cyan-100 mb-0.5 whitespace-nowrap">
              {localizeContestantName(stageTrio.left.name, lang)}
            </span>
            <Avatar2D
              equipped={stageTrio.left.equipped}
              gender={stageTrio.left.gender}
              mode={stagePhase === 'parade' ? 'catwalk_strut' : 'catwalk_pose'}
              size="md"
            />
          </div>
        ) : null}

        {/* Right Wing Surviving Model with Borderless Floating Callout */}
        {stageTrio.right ? (
          <div
            key={`wing-r-${visibleRoundIdx}-${stagePhase}-${stageTrio.right.id}`}
            className="pointer-events-none absolute top-[14%] right-[13%] sm:right-[21%] z-10 scale-[0.55] opacity-85 brightness-90 flex flex-col items-center"
          >
            <span className="pixel-overhead-float font-pixel text-[14px] font-black text-pink-100 mb-0.5 whitespace-nowrap">
              {localizeContestantName(stageTrio.right.name, lang)}
            </span>
            <Avatar2D
              equipped={stageTrio.right.equipped}
              gender={stageTrio.right.gender}
              mode={stagePhase === 'parade' ? 'catwalk_strut' : 'catwalk_pose'}
              size="md"
            />
          </div>
        ) : null}

        {/* CENTER T-STAGE SPOTLIGHT MODEL WITH BORDERLESS FLOATING & BLINKING HEAD TEXT */}
        <div
          key={`center-${visibleRoundIdx}-${walkKey}-${stagePhase === 'parade' ? paradeStep : 'locked'}-${stageTrio.center.id}`}
          className="absolute top-[11%] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center animate-catwalk-approach"
        >
          <span
            className={`pixel-overhead-float font-pixel text-[11px] sm:text-xs font-black tracking-wide mb-0.5 whitespace-nowrap ${centerCallout.colorClass}`}
          >
            {centerCallout.text}
          </span>
          <Avatar2D
            equipped={stageTrio.center.equipped}
            gender={stageTrio.center.gender}
            buffs={stageTrio.center.buffs}
            mode={centerMode}
            size="lg"
            empowerBurst={centerMode === 'catwalk_pose'}
            floorReflection={true}
            slotLevels={stageTrio.center.slotLevels}
            slotElements={stageTrio.center.slotElements}
            burstTick={stagePhase === 'results' ? visibleRoundIdx + walkKey + 1 : 0}
          />
        </div>

        {/* BOTTOM STAGE DOCK: PARADE BANNER vs 3-JUDGE ANIMATED COUNCIL + TYPEWRITER */}
        {stagePhase === 'parade' ? (
          <div className="absolute bottom-2.5 inset-x-2.5 z-30 rounded-sm bg-[#090d16]/90 border-2 border-amber-300/80 px-3 py-2 flex items-center justify-between gap-2 shadow-[3px_3px_0_#000]">
            <div className="min-w-0">
              <p className="font-pixel text-[10px] sm:text-xs font-black text-amber-300 truncate">
                {isVi
                  ? `🎬 ĐỢT DIỄN ${paradeStep + 1}/3 • ${activeRoundModels.length} THÍ SINH SẢI BƯỚC CATWALK`
                  : `🎬 RUNWAY WAVE ${paradeStep + 1}/3 • ${activeRoundModels.length} MODELS WALKING`}
              </p>
              <p className="text-[11px] text-slate-200 truncate">
                {isVi
                  ? '3 Giám khảo ngẫu nhiên của vòng này đang quan sát bước đi & thần thái trước khi mở phiếu chấm...'
                  : '3 random judges for this round are watching the walk before delivering their live critiques...'}
              </p>
            </div>
            <span className="font-pixel text-[10px] font-black text-cyan-300 shrink-0 animate-pulse">
              {isVi ? 'CHƯA MỞ ĐIỂM' : 'SCORES SEALED'}
            </span>
          </div>
        ) : (
          <div className="absolute bottom-2 inset-x-2 z-30 rounded-sm bg-[#090d16]/94 border-2 border-amber-300/90 p-2 shadow-[3px_3px_0_#000] space-y-1.5">
            {/* 3 Animated Judges Seated Side by Side */}
            <div className="grid grid-cols-3 gap-1.5">
              {panelJudges.map((judge, idx) => {
                const locJ = getLocalizedJudge(judge, lang);
                const seatV = activeSeatVerdicts[idx]!;
                const isCurrentlyTalking =
                  stagePhase === 'judging' && speakingJudgeIdx === idx && !isCurrentLineDone;
                const hasSpoken =
                  stagePhase === 'results' ||
                  idx < speakingJudgeIdx ||
                  (idx === speakingJudgeIdx && isCurrentLineDone);
                const isSelectedSeat =
                  stagePhase === 'results' ? selectedSeatQuoteIdx === idx : speakingJudgeIdx === idx;

                return (
                  <button
                    key={`${judge.id}-${idx}`}
                    type="button"
                    onClick={() => {
                      if (stagePhase === 'results') {
                        sfx.click();
                        setSelectedSeatQuoteIdx(idx);
                      } else {
                        handleSpeechBoxTap();
                      }
                    }}
                    className={`rounded-xs border px-1.5 py-1 flex items-center gap-1.5 text-left transition-transform cursor-pointer ${
                      isSelectedSeat
                        ? 'border-amber-300 bg-indigo-950/95 -translate-y-0.5 shadow-[0_0_10px_rgba(253,224,71,0.35)]'
                        : 'border-slate-700 bg-slate-900/90 opacity-85 hover:opacity-100'
                    }`}
                  >
                    <div className="w-9 h-11 sm:w-11 sm:h-13 shrink-0 rounded-xs border border-amber-300/60 bg-[#1e1b4b] overflow-hidden">
                      <AnimatedPortraitCanvas
                        baseSrc={judge.assetPath}
                        stripSrc={getJudgeStripPath(judge.assetPath)}
                        alt={locJ.name}
                        isSpeaking={isCurrentlyTalking}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-pixel text-[9px] sm:text-[10px] font-black text-white truncate">
                        {locJ.name}
                      </p>
                      {hasSpoken ? (
                        <span
                          className={`pixel-stamp animate-stamp-slam mt-0.5 font-pixel px-1 py-0.2 text-[8px] sm:text-[9px] font-black ${
                            seatV.judgeDelta >= 0
                              ? 'bg-emerald-950 text-emerald-300'
                              : 'bg-rose-950 text-rose-300'
                          }`}
                        >
                          [{localizeStamp(seatV.stamp, lang)}]{' '}
                          {seatV.judgeDelta >= 0 ? `+${seatV.judgeDelta}` : seatV.judgeDelta}
                        </span>
                      ) : (
                        <span className="inline-block mt-0.5 font-pixel text-[8px] text-slate-400">
                          {stagePhase === 'judging' && speakingJudgeIdx === idx
                            ? isVi
                              ? '🎙️ ĐANG NÓI...'
                              : '🎙️ SPEAKING...'
                            : isVi
                              ? '⏳ ĐỢI LƯỢT'
                              : '⏳ WAITING'}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Rhythmic Typewriter Speech Box */}
            {stagePhase === 'judging' ? (
              <div
                onClick={handleSpeechBoxTap}
                title={isVi ? 'Chạm để tua nhanh câu thoại' : 'Tap to fast-forward line'}
                className="rounded-xs border border-amber-300/50 bg-[#111827] px-2.5 py-1.5 cursor-pointer flex items-start justify-between gap-2"
              >
                <p className="text-[11px] sm:text-xs text-amber-100 leading-snug">
                  <strong className="font-pixel text-amber-300 mr-1.5">
                    {getLocalizedJudge(activeSpeakingJudge, lang).name}:
                  </strong>
                  &ldquo;{activeJudgeFullLine.slice(0, typedCount)}
                  {!isCurrentLineDone ? (
                    <span className="inline-block ml-0.5 text-amber-300 animate-pulse">▌</span>
                  ) : (
                    '”'
                  )}
                </p>
                <span className="font-pixel text-[9px] text-cyan-300 shrink-0">
                  {isVi ? 'CHẠM ⏭' : 'TAP ⏭'}
                </span>
              </div>
            ) : (
              <div className="rounded-xs border border-white/15 bg-[#111827] px-2.5 py-1.5 flex items-center justify-between gap-2">
                <p className="text-[11px] sm:text-xs italic text-indigo-100 leading-snug truncate">
                  <strong className="font-pixel not-italic text-amber-300 mr-1.5">
                    {
                      getLocalizedJudge(
                        panelJudges[selectedSeatQuoteIdx] ?? panelJudges[0],
                        lang
                      ).name
                    }
                    :
                  </strong>
                  &ldquo;
                  {localizeVerdictLine(
                    (activeSeatVerdicts[selectedSeatQuoteIdx] ?? activeSeatVerdicts[0]).verdictLine,
                    lang
                  )}
                  &rdquo;
                </p>
                <span className="font-pixel text-[9px] text-amber-200 shrink-0">
                  {isVi ? 'CHẠM GK ĐỂ XEM' : 'TAP JUDGE'}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* DURING PARADE / JUDGING: SEALED SCOREBOARD PLACEHOLDER (NO SPOILERS!) */}
      {stagePhase !== 'results' ? (
        <div className="pixel-panel-sm bg-[#fffbeb] px-3 py-2 flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[#18181b]">
            {stagePhase === 'parade'
              ? isVi
                ? '🎬 Đang trình diễn Catwalk! Kết quả & vé đi tiếp sẽ mở ngay sau phần nhận xét của 3 Giám khảo.'
                : '🎬 Catwalk Parade in progress! Scores & eliminations unlock after all 3 Judges speak.'
              : isVi
                ? `🎙️ Hội đồng 3 Giám khảo Vòng ${currentRound.roundNumber} đang chấm trực tiếp (${speakingJudgeIdx + 1}/3)...`
                : `🎙️ Round ${currentRound.roundNumber} 3-Judge Panel delivering live critiques (${speakingJudgeIdx + 1}/3)...`}
          </span>
          <button
            type="button"
            onClick={stagePhase === 'parade' ? skipToJudging : skipToResults}
            className="pixel-btn font-pixel px-2.5 py-1 bg-amber-300 hover:bg-amber-200 text-[#18181b] text-[10px] font-black shrink-0 cursor-pointer"
          >
            {stagePhase === 'parade'
              ? isVi
                ? '⏩ CHẤM NGAY'
                : '⏩ JUDGE NOW'
              : isVi
                ? '⏩ MỞ ĐIỂM'
                : '⏩ REVEAL'}
          </button>
        </div>
      ) : null}

      {/* PHASE 3 ('results'): ROUND ELIMINATION BOARD (11->7, 7->3, 3->1) */}
      {stagePhase === 'results' ? (
        <div className="pixel-panel bg-[#fffbeb] p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#18181b]/15 pb-1.5">
            <h4 className="font-pixel text-xs font-black text-[#18181b]">
              {visibleRoundIdx === 0
                ? isVi
                  ? '📋 KẾT QUẢ VÒNG 1: TOP 7 ĐI TIẾP • 4 THÍ SINH BỊ LOẠI'
                  : '📋 ROUND 1 CUTOFF: TOP 7 ADVANCE • 4 ELIMINATED'
                : visibleRoundIdx === 1
                  ? isVi
                    ? '📋 KẾT QUẢ BÁN KẾT VÒNG 2: TOP 3 VÀO CHUNG KẾT • 4 BỊ LOẠI'
                    : '📋 ROUND 2 CUTOFF: TOP 3 TO FINALE • 4 ELIMINATED'
                  : isVi
                    ? '🏆 KẾT QUẢ ĐẠI CHUNG KẾT (TOP 3 TRANH NGÔI QUÁN QUÂN)'
                    : '🏆 GRAND FINALE STANDINGS (TOP 3 CHAMPIONSHIP)'}
            </h4>
            <span className="font-pixel text-[10px] font-black px-2 py-0.5 rounded-xs bg-indigo-100 border border-[#18181b]">
              {currentRound.remainingBefore} → {currentRound.remainingAfter}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-52 overflow-y-auto pr-0.5">
            {currentRound.standings.map((row, idx) => {
              const isElim = row.eliminated;
              const locName = row.isPlayer
                ? isVi
                  ? `★ BẠN (${row.name})`
                  : `★ YOU (${row.name})`
                : localizeContestantName(row.name, lang);
              return (
                <div
                  key={row.contestantId}
                  className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xs border text-xs ${
                    row.isPlayer
                      ? isElim
                        ? 'bg-rose-100 border-2 border-rose-700 font-black'
                        : 'bg-amber-200 border-2 border-[#18181b] font-black'
                      : isElim
                        ? 'bg-rose-50/75 border-rose-200 text-slate-500 opacity-80'
                        : 'bg-white border-slate-300 font-semibold'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-pixel text-[10px] font-black shrink-0">#{idx + 1}</span>
                    <span className={`truncate ${isElim && !row.isPlayer ? 'line-through' : ''}`}>
                      {locName}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-pixel text-[10px] font-black">
                      {row.cumulativeScore} {isVi ? 'Đ' : 'P'}
                    </span>
                    <span
                      className={`font-pixel text-[9px] px-1.5 py-0.5 rounded-xs border font-black ${
                        visibleRoundIdx === 2
                          ? idx === 0
                            ? 'bg-amber-300 border-[#18181b] text-[#18181b]'
                            : 'bg-slate-200 border-slate-500 text-slate-800'
                          : isElim
                            ? 'bg-rose-600 border-rose-900 text-white'
                            : 'bg-emerald-300 border-[#18181b] text-[#18181b]'
                      }`}
                    >
                      {visibleRoundIdx === 2
                        ? idx === 0
                          ? isVi
                            ? '👑 QUÁN QUÂN'
                            : '👑 WINNER'
                          : isVi
                            ? `Á QUÂN #${idx + 1}`
                            : `RUNNER-UP #${idx + 1}`
                        : isElim
                          ? isVi
                            ? '✕ BỊ LOẠI'
                            : '✕ OUT'
                          : isVi
                            ? '✓ ĐI TIẾP'
                            : '✓ IN'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* ROUND 1 SURVIVOR -> ADVANCE TO ROUND 2 SEMI-FINAL (TOP 7) */}
      {stagePhase === 'results' &&
      visibleRoundIdx === 0 &&
      !awaitingIntervention &&
      !playerEliminatedR1 ? (
        <div className="pixel-panel bg-[#fffbeb] p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-pixel px-2 py-0.5 rounded-xs bg-emerald-600 text-white text-[10px] font-black">
                {isVi ? '🎉 LỌT TOP 7 VÀO BÁN KẾT VÒNG 2!' : '🎉 TOP 7! ADVANCING TO ROUND 2'}
              </span>
              <span className="text-xs font-black text-[#18181b]">
                {isVi ? '3 Giám khảo Bán kết:' : 'Round 2 Panel:'}{' '}
                {round2PanelJudges.map((j) => getLocalizedJudge(j, lang).name).join(' • ')}
              </span>
            </div>
            <p className="text-[11px] text-slate-700">
              <strong>{isVi ? 'Luật bổ sung Vòng 2:' : 'Round 2 Amendment:'}</strong>{' '}
              {locRound2Amendment.text}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              sfx.click();
              startRound(1);
            }}
            className="pixel-btn font-pixel px-4 py-2.5 bg-emerald-400 hover:bg-emerald-300 text-[#18181b] text-xs font-black cursor-pointer"
          >
            {isVi ? '🎬 BƯỚC VÀO BÁN KẾT VÒNG 2 (TOP 7) →' : '🎬 ENTER ROUND 2 SEMI-FINAL (TOP 7) →'}
          </button>
        </div>
      ) : null}

      {/* ROUND 2 SURVIVOR -> ADVANCE TO TOP 3 GRAND FINALE */}
      {stagePhase === 'results' &&
      visibleRoundIdx === 1 &&
      !awaitingIntervention &&
      !playerEliminatedR2 ? (
        <div className="pixel-panel bg-gradient-to-r from-amber-100 via-yellow-50 to-amber-100 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-pixel text-xs font-black text-amber-950">
              {activeResult.nanaHaloTriggered && r2PlayerRow?.eliminated
                ? isVi
                  ? '🕊️ BÀ NGOẠI NANA ĐÃ CỨU BẠN VÀO ĐẠI CHUNG KẾT TOP 3!'
                  : '🕊️ NANA HALO RESCUED YOU INTO THE TOP 3 GRAND FINALE!'
                : isVi
                  ? '🔥 XUẤT SẮC! BẠN ĐÃ LỌT VÀO TOP 3 ĐẠI CHUNG KẾT!'
                  : '🔥 YOU MADE THE TOP 3 GRAND FINALE!'}
            </p>
            <p className="text-xs text-slate-700 mt-0.5">
              {isVi ? '3 Giám khảo Chung kết:' : 'Finale 3-Judge Panel:'}{' '}
              <strong>
                {round3PanelJudges.map((j) => getLocalizedJudge(j, lang).name).join(' • ')}
              </strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              sfx.click();
              startRound(2);
            }}
            className="pixel-btn font-pixel px-4 py-2.5 bg-amber-300 hover:bg-amber-200 text-[#18181b] text-xs font-black cursor-pointer"
          >
            {isVi ? '👑 BƯỚC VÀO CHUNG KẾT (TOP 3) →' : '👑 ENTER GRAND FINALE (TOP 3) →'}
          </button>
        </div>
      ) : null}

      {/* CHAMPION 3-MYSTERY-CHEST SELECTION STAGE (ONLY WHEN WINNING #1!) */}
      {isPlayerMatchOverHere && activeResult.finalRank === 1 ? (
        <div className="pixel-panel bg-gradient-to-b from-[#1e1b4b] via-[#111827] to-[#090d16] text-white p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-pixel text-xs sm:text-sm font-black text-amber-300">
                {claimedChests
                  ? isVi
                    ? '🎁 ĐÃ MỞ HÒM QUÀ QUÁN QUÂN!'
                    : '🎁 CHAMPION MYSTERY CHEST OPENED!'
                  : isVi
                    ? '👑 PHẦN THƯỞNG QUÁN QUÂN: CHỌN 1 TRONG 3 HÒM QUÀ BÍ ẨN!'
                    : '👑 CHAMPION REWARD: PICK 1 OF 3 MYSTERY CHESTS!'}
              </h3>
              <p className="text-[11px] text-indigo-200 mt-0.5">
                {isVi
                  ? 'Chiến thắng #1 không tự mở đồ — hãy tự tay chọn 1 hòm may mắn của bạn!'
                  : 'Winning #1 lets you choose 1 of 3 chests with weighted rarity odds!'}
              </p>
            </div>
            <span className="font-pixel text-[9px] px-2 py-1 rounded-xs border border-amber-300/70 bg-indigo-950 text-amber-200 font-black">
              {isVi
                ? '🎲 TỶ LỆ: 55% PHỔ THÔNG • 33% HIẾM • 12% ĐỘC BẢN'
                : '🎲 ODDS: 55% COMMON • 33% RARE • 12% MYTHIC'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {([0, 1, 2] as const).map((chestIdx) => {
              const revealed = claimedChests?.allChests[chestIdx] ?? null;
              const isPicked = claimedChests?.pickedIndex === chestIdx;
              const tierMeta = revealed ? getChestTierBadge(revealed.tier, isVi) : null;
              const locRewardItem = revealed?.item ? getLocalizedItem(revealed.item, lang) : null;

              return (
                <button
                  key={chestIdx}
                  type="button"
                  disabled={busy || claimedChests !== null}
                  onClick={() => void handlePickMysteryChest(chestIdx)}
                  style={{ animationDelay: `${chestIdx * 240}ms` }}
                  className={`rounded-sm border-2 p-2.5 text-center transition-all flex flex-col items-center justify-between gap-1.5 ${
                    claimedChests === null
                      ? 'border-amber-300 bg-indigo-950/90 hover:bg-indigo-900 hover:scale-[1.03] cursor-pointer animate-chest-bob shadow-[0_0_16px_rgba(251,191,36,0.28)]'
                      : isPicked
                        ? 'border-amber-300 bg-indigo-900/95 ring-2 ring-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.45)]'
                        : 'border-slate-700 bg-slate-900/75 opacity-75'
                  }`}
                >
                  <span className="font-pixel text-[10px] font-black text-amber-200">
                    {isVi ? `HÒM BÍ ẨN #${chestIdx + 1}` : `CHEST #${chestIdx + 1}`}
                  </span>

                  {revealed && locRewardItem ? (
                    <div className="w-16 h-16 rounded-xs border border-amber-300/50 bg-[#090d16] p-1 flex items-center justify-center">
                      <OptionalImg
                        src={revealed.item?.assetPath ?? ''}
                        alt={locRewardItem.name}
                        className="w-full h-full object-contain pixelated"
                        fallback={<PixelChestSvg variant={chestIdx} isOpen={true} />}
                      />
                    </div>
                  ) : (
                    <PixelChestSvg variant={chestIdx} isOpen={Boolean(revealed)} />
                  )}

                  {revealed && tierMeta ? (
                    <div className="space-y-1 w-full">
                      <span
                        className={`inline-block font-pixel text-[8px] sm:text-[9px] px-1.5 py-0.5 rounded-xs border font-black ${tierMeta.bg}`}
                      >
                        {tierMeta.label}
                      </span>
                      <p className="font-bold text-[10px] sm:text-[11px] text-white truncate">
                        {locRewardItem
                          ? locRewardItem.name
                          : `+${revealed.bonusCoins}C ${isVi ? 'Xu Thưởng' : 'Bonus Coins'}`}
                      </p>
                      <span
                        className={`block font-pixel text-[9px] font-black ${
                          isPicked ? 'text-emerald-300' : 'text-slate-400'
                        }`}
                      >
                        {isPicked
                          ? isVi
                            ? '✓ BẠN ĐÃ NHẬN'
                            : '✓ CLAIMED!'
                          : isVi
                            ? 'HÒM CÒN LẠI'
                            : 'UNPICKED'}
                      </span>
                    </div>
                  ) : (
                    <span className="font-pixel text-[9px] sm:text-[10px] px-2 py-0.5 rounded-xs bg-amber-300 text-[#18181b] font-black">
                      {busy
                        ? isVi
                          ? 'ĐANG MỞ...'
                          : 'OPENING...'
                        : isVi
                          ? '👆 CHỌN MỞ'
                          : '👆 OPEN'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {claimedChests && chosenChestItem ? (
            <button
              type="button"
              onClick={() => setLootDrop(claimedChests.chosen.item)}
              className="w-full rounded-xs border-2 border-amber-300 bg-purple-900/90 hover:bg-purple-800 px-3 py-1.5 font-pixel text-[11px] font-black text-amber-200 cursor-pointer"
            >
              {isVi
                ? `✨ XEM LẠI VẬT PHẨM MỞ KHOÁ: ${chosenChestItem.name}`
                : `✨ INSPECT UNLOCKED PRIZE: ${chosenChestItem.name}`}
            </button>
          ) : null}
        </div>
      ) : null}

      {/* MATCH CONCLUDED DOCK (ELIMINATED IN R1, ELIMINATED IN R2, OR FINALE PODIUM/CHAMPION) */}
      {isPlayerMatchOverHere ? (
        <div className="pixel-panel bg-[#fffbeb] p-3.5 space-y-3">
          {/* Elimination / Runner-Up Grind Motivation Banner */}
          {activeResult.finalRank > 1 ? (
            <div className="rounded-sm border-2 border-[#18181b] bg-amber-100 p-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <p className="font-pixel text-xs font-black text-[#18181b]">
                  {playerEliminatedR1
                    ? isVi
                      ? `❌ DỪNG BƯỚC TẠI VÒNG 1 (HẠNG #${activeResult.finalRank}/11) — KHÔNG VÀO VÒNG 2`
                      : `❌ ELIMINATED IN ROUND 1 (RANK #${activeResult.finalRank}/11)`
                    : playerEliminatedR2
                      ? isVi
                        ? `❌ DỪNG BƯỚC TẠI BÁN KẾT VÒNG 2 (HẠNG #${activeResult.finalRank}/11) — KHÔNG VÀO CHUNG KẾT`
                        : `❌ ELIMINATED IN ROUND 2 (RANK #${activeResult.finalRank}/11)`
                      : isVi
                        ? `🥈 DỪNG Ở NGÔI Á QUÂN #${activeResult.finalRank}/11 — CHƯA ĐƯỢC MỞ HÒM QUÁN QUÂN`
                        : `🥈 FINISHED #${activeResult.finalRank}/11 — ONLY #1 OPENS MYSTERY CHESTS`}
                </p>
                <p className="text-[11px] text-slate-700">
                  {isVi
                    ? `Bạn vẫn cày được +${activeResult.netCoinsChange} Xu trận này! Hãy tích luỹ qua các trận (~5 ván cho đồ trung bình) để sắm trang phục mạnh hơn và phục thù!`
                    : `You earned +${activeResult.netCoinsChange}C grind coins! Play & save across ~5 matches to buy stronger mid-tier gear in the Mirror Shop!`}
                </p>
              </div>

              {visibleRoundIdx < 2 ? (
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    startRound(visibleRoundIdx + 1);
                  }}
                  className="pixel-btn font-pixel px-2.5 py-1.5 bg-white hover:bg-slate-100 text-[#18181b] text-[10px] font-black shrink-0 cursor-pointer"
                >
                  {visibleRoundIdx === 0
                    ? isVi
                      ? '👁️ XEM TOP 7 THI TIẾP'
                      : '👁️ WATCH ROUND 2'
                    : isVi
                      ? '👁️ XEM TOP 3 CHUNG KẾT'
                      : '👁️ WATCH FINALE'}
                </button>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#18181b]/15 pb-2.5">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black text-[#18181b]">
                {activeResult.finalRank === 1
                  ? isVi
                    ? '👑 QUÁN QUÂN SÀN DIỄN!'
                    : '👑 RUNWAY CHAMPION!'
                  : isVi
                    ? `✨ TỔNG KẾT: HẠNG #${activeResult.finalRank}/${activeResult.totalContestants}`
                    : `✨ FINAL RANK #${activeResult.finalRank}/${activeResult.totalContestants}`}
              </h3>
              <span className="font-pixel px-2 py-0.5 rounded-xs bg-emerald-200 border border-[#18181b] text-xs font-black text-[#18181b]">
                {activeResult.netCoinsChange >= 0
                  ? `+${activeResult.netCoinsChange}C`
                  : `${activeResult.netCoinsChange}C`}
              </span>
            </div>

            <div className="flex gap-1">
              {(
                [
                  { id: 'summary', label: isVi ? '🏆 BẢNG VÀNG' : '🏆 BOARD' },
                  { id: 'ranks', label: isVi ? '📊 XẾP HẠNG' : '📊 RANKS' },
                  { id: 'share', label: isVi ? '📜 CHIA SẺ' : '📜 SHARE' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setFinaleTab(t.id);
                  }}
                  className={`font-pixel px-2.5 py-1 rounded-xs border-2 border-[#18181b] text-[10px] font-black cursor-pointer ${
                    finaleTab === t.id ? 'bg-indigo-600 text-white' : 'bg-white text-[#18181b]'
                  }`}
                >
                  {t.label}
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
                    {isVi ? '🎖️ Danh hiệu:' : '🎖️ Flair:'}{' '}
                    <span className="font-pixel">{localizeFlair(activeFlair, lang)}</span>
                  </div>
                ) : isPractice ? (
                  <div className="rounded-sm border-2 border-[#18181b] bg-pink-100 px-2.5 py-1.5 text-xs font-bold text-[#18181b]">
                    {isVi
                      ? '🎭 Đã lưu Xu cày đồ & Trang phục mở khoá!'
                      : '🎭 Grind Coins & Unlocks Saved!'}
                  </div>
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
                    {isVi ? '⚖️ ĐĂNG KẾT QUẢ' : '⚖️ SHARE COMMENT'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      onPlayAgain();
                    }}
                    className="pixel-btn font-pixel flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-black cursor-pointer"
                  >
                    {ui.runwayPlayAgainBtn}
                  </button>
                </div>
              </div>

              <div className="md:col-span-7 rounded-sm border-2 border-[#18181b] bg-white p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-pixel text-xs font-black text-[#18181b]">
                    {isVi
                      ? `🏆 TOP STYLIST r/${subredditName}`
                      : `🏆 r/${subredditName} TOP STYLISTS`}
                  </span>
                  {pulse ? (
                    <span className="font-pixel text-[10px] px-1.5 py-0.5 rounded-xs bg-amber-100 border border-[#18181b] font-black">
                      👥 {pulse.stylistsToday} • 🕊️ {pulse.nanaBlessingsToday}
                    </span>
                  ) : null}
                </div>
                {leaderboard.length === 0 ? (
                  <p className="text-xs text-slate-600">
                    {isVi
                      ? 'Thi Đề Ngày Chính Thức để giành ngôi #1!'
                      : 'Play Official Daily to claim #1!'}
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
                          <span className="font-black truncate">u/{entry.username}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0 font-pixel font-black">
                          {entry.streak >= 2 ? (
                            <span className="text-[9px] px-1 bg-orange-200 border border-[#18181b] rounded-xs">
                              🔥{entry.streak}
                              {isVi ? 'N' : 'D'}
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

          {/* TAB 2: Round-by-Round Contestant Standings */}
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
                    <span className="truncate">{localizeContestantName(row.name, lang)}</span>
                    <span className="font-pixel text-[9px] px-1 border border-slate-400 rounded-xs">
                      {localizeStamp(row.stamp, lang)}
                    </span>
                  </div>
                  <span className="font-pixel font-black shrink-0">
                    {row.cumulativeScore} {isVi ? 'ĐIỂM' : 'PTS'}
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
                  <span>{isVi ? 'Thưởng thứ hạng Catwalk' : 'Runway Prize'}</span>
                  <span className="font-pixel text-emerald-700">+{activeResult.prizeCoins}C</span>
                </div>
                <div className="flex justify-between">
                  <span>{isVi ? 'Thưởng Quiz đường phố' : 'Street Quiz'}</span>
                  <span className="font-pixel text-emerald-700">+{activeResult.streetCoins}C</span>
                </div>
                {activeResult.bribeCostCoins > 0 ? (
                  <div className="flex justify-between">
                    <span>{isVi ? 'Phí mời cà phê' : 'Coffee Bribe'}</span>
                    <span className="font-pixel text-rose-700">
                      -{activeResult.bribeCostCoins}C
                    </span>
                  </div>
                ) : null}
                {activeResult.bribeRefundCoins > 0 ? (
                  <div className="flex justify-between">
                    <span>{isVi ? 'Bà Ngoại Nana hoàn xu' : 'Nana Refund'}</span>
                    <span className="font-pixel text-emerald-700">
                      +{activeResult.bribeRefundCoins}C
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between">
                  <span>{isVi ? 'Chi phí sinh hoạt ngày' : 'Daily Rent'}</span>
                  <span className="font-pixel text-rose-700">-{activeResult.livingExpense}C</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <pre className="rounded-sm border-2 border-[#18181b] bg-[#18181b] text-amber-100 p-2 text-[9px] whitespace-pre-wrap font-mono max-h-28 overflow-y-auto">
                  {activeResult.shareText}
                </pre>
                <input
                  type="text"
                  maxLength={140}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={
                    isVi ? 'Ghi chú thêm cho bình luận (tuỳ chọn)...' : 'Optional comment note...'
                  }
                  className="w-full rounded-sm border-2 border-[#18181b] bg-white px-2.5 py-1 text-xs font-semibold"
                />
                <button
                  type="button"
                  disabled={busy || Boolean(shareStatus)}
                  onClick={() => void handleShareClick()}
                  className="pixel-btn font-pixel w-full py-2 font-black text-xs bg-orange-400 hover:bg-orange-300 text-[#18181b] cursor-pointer disabled:opacity-60"
                >
                  {shareStatus
                    ? isVi
                      ? '✓ ĐÃ ĐĂNG!'
                      : '✓ POSTED!'
                    : isVi
                      ? '⚖️ ĐĂNG BÌNH LUẬN LÊN REDDIT'
                      : '⚖️ POST TO REDDIT COMMENTS'}
                </button>
                {shareStatus ? (
                  <p className="text-[11px] text-emerald-800 font-bold">{shareStatus}</p>
                ) : null}
                {shareError ? (
                  <p className="text-[11px] text-rose-700 font-bold">{shareError}</p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
