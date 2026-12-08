import { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_OUTFIT_LEVELS,
  ELEMENT_META,
  TOPIC_ELEMENT_MAP,
  applyQuizOutcome,
  getBaseChipsForDifficulty,
  getCscDiffForMode,
  getCsnBuffChancePercent,
  getCsnRatioForMode,
  getEquippedItems,
  getPrimedJokerSlots,
  getUpgradeTierMeta,
  pickStreetEncounterNpcs,
  resolveGarmentElement,
} from '../../shared/gameEngine';
import {
  getLocalizedBuffLabel,
  getLocalizedDifficulty,
  getLocalizedElement,
  getLocalizedItem,
  getLocalizedNpc,
  getLocalizedTopicMeta,
  localizeTallyStep,
} from '../../shared/i18nCatalogVi';
import {
  DIFFICULTY_META,
  QUIZ_TOPIC_META,
  pickOpenVibeQuestion,
  pickQuestion,
  pickTrueFalseQuestion,
} from '../../shared/quizBank';
import {
  localizeOpenVibeQuestion,
  localizeQuizQuestion,
  localizeTrueFalseQuestion,
} from '../../shared/quizTranslationsVi';
import type {
  AuraBuff,
  CharacterGender,
  EquippedOutfit,
  FashionItem,
  GarmentElement,
  ItemSlot,
  Language,
  OpenVibeOption,
  OpenVibeQuestion,
  OutfitSlotElements,
  OutfitUpgradeLevels,
  QuizDifficulty,
  QuizFormatMode,
  QuizQuestion,
  QuizTallyBreakdown,
  QuizTallyStep,
  QuizTopic,
  StreetNpc,
  StreetQuizOutcome,
  TrueFalseQuestion,
} from '../../shared/types';
import { useLanguage } from '../i18n/useLanguage';
import { sfx } from '../utils/sfx';
import { AnimatedPortraitCanvas } from './AnimatedPortraitCanvas';
import { Avatar2D } from './Avatar2D';
import { OptionalImg } from './OptionalImg';
import { PixelStageCelebrationCanvas } from './PixelSwarmVfx';
import { StreetWorldBackdrop } from './StreetWorldBackdrop';

const SEEN_QUESTIONS_STORAGE_KEY = 'aurafit:seen_q_v1';
const MAX_SEEN_HISTORY = 4500;

const mixEntropy32 = (raw: number): number => {
  let h = raw >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
};

const rollHighEntropySeed = (): number => {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const arr = new Uint32Array(1);
      crypto.getRandomValues(arr);
      return (arr[0] ?? Math.floor(Math.random() * 0x7fffffff)) >>> 1;
    }
  } catch {
    // Fallback to Math.random
  }
  return Math.floor(Math.random() * 0x7fffffff);
};

const loadPersistedSeenIds = (): string[] => {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(SEEN_QUESTIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is string => typeof x === 'string').slice(-MAX_SEEN_HISTORY);
  } catch {
    return [];
  }
};

const persistSeenIds = (ids: string[]): void => {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(
      SEEN_QUESTIONS_STORAGE_KEY,
      JSON.stringify(ids.slice(-MAX_SEEN_HISTORY))
    );
  } catch {
    // Ignore storage quota restrictions
  }
};

type SceneStreetProps = {
  equipped: EquippedOutfit;
  gender: CharacterGender;
  dateSeedOffset: number;
  onCompleteStreet: (outcomes: StreetQuizOutcome[]) => void;
  onBackHome: () => void;
};

type StepPhase = 'walking' | 'choose' | 'answering' | 'feedback' | 'entering_runway';

/** Fixed world sidewalk coordinates (in 16:9 tile units) for the 3 chance street encounters */
const NPC_WORLD_U = [2.05, 3.3, 4.52] as const;
/** Center of the built-in Red Carpet & Open Golden Double Doors inside Tile 5 ('finale'): 5 + 898 / 1280 */
const RUNWAY_DOOR_WORLD_U = 5 + 898 / 1280;

const getLiveViewSpanU = (el: HTMLDivElement | null): number => {
  if (!el) return 1.72;
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return 1.72;
  return Math.max(0.75, r.width / (r.height * (16 / 9)));
};

const TOPIC_ICONS: Array<{ id: QuizTopic; icon: string }> = [
  { id: 'lifestyle', icon: '☕' },
  { id: 'culture', icon: '🏛️' },
  { id: 'language', icon: '💬' },
  { id: 'science', icon: '🔬' },
  { id: 'pop', icon: '🌟' },
  { id: 'animals', icon: '🐾' },
  { id: 'fashion', icon: '👗' },
];

const DIFFS: QuizDifficulty[] = ['easy', 'medium', 'hard', 'super_hard'];

const SLOT_SHORT_ICON: Record<FashionItem['slot'], string> = {
  head: '🧢',
  top: '🧥',
  bottom: '👖',
  shoes: '👟',
  accessory: '👜',
};

const describeJokerPerk = (
  item: FashionItem,
  level: number,
  lang: Language,
  elem?: GarmentElement
): string => {
  const isVi = lang === 'vi';
  const em = elem ? getLocalizedElement(elem, lang) : null;
  const elemPrefix = em ? `${em.icon}${em.name} • ` : '';
  const tier =
    level >= 4
      ? `${elemPrefix}👑 MAX (+12C ×1.22) • `
      : level === 3
        ? `${elemPrefix}🔥 LV3 (+8C ×1.14) • `
        : level === 2
          ? `${elemPrefix}🔷 LV2 (+6C) • `
          : em
            ? isVi
              ? `(Nâng cấp mở hệ ${em.icon}${em.short}) • `
              : `(Upgrade unlocks ${em.icon}${em.short}) • `
            : '';
  const holo = item.rarity === 'rare' ? ' • ★ HOLO ×1.08' : '';
  switch (item.traitType) {
    case 'aura_amp':
      return isVi ? `${tier}+0.15 CSN${holo}` : `${tier}+0.15 MULT${holo}`;
    case 'coin_saver':
      return isVi ? `${tier}+5 XU${holo}` : `${tier}+$5 CASH${holo}`;
    case 'tech_synergy':
      return isVi ? `${tier}+8 CSC hệ Khoa học/Khó${holo}` : `${tier}+8 CHIPS on Tech/Hard${holo}`;
    case 'crowd_pop':
      return isVi
        ? `${tier}+7C +0.10M hệ Giải trí/Meme${holo}`
        : `${tier}+7C +0.10M on Pop/Meme${holo}`;
    case 'wildcard_spike':
      return isVi
        ? `${tier}×1.12 CSN khi Khó/3+ Hệ${holo}`
        : `${tier}×1.12 MULT on Hard/3+ Styles${holo}`;
    case 'base_boost':
      return isVi ? `${tier}+4 CSC${holo}` : `${tier}+4 CHIPS${holo}`;
    case 'finale_ramp':
      return isVi ? `${tier}+4 CSC Chung kết${holo}` : `${tier}+4 STAGE CHIPS${holo}`;
    case 'safe_step':
      return isVi ? `${tier}+2 CSC & Đỡ -5 phạt${holo}` : `${tier}+2 CHIPS & -5 Shield${holo}`;
  }
};

export const SceneStreet = ({
  equipped,
  gender,
  dateSeedOffset,
  onCompleteStreet,
  onBackHome,
}: SceneStreetProps) => {
  const { lang, isVi, region, regionMeta, langMeta, ui } = useLanguage();
  const [runSalt] = useState<number>(() => rollHighEntropySeed());
  const dealCounterRef = useRef<number>(0);
  const [encounterNpcs] = useState<[StreetNpc, StreetNpc, StreetNpc]>(() =>
    pickStreetEncounterNpcs(dateSeedOffset + runSalt)
  );
  const [npcIndex, setNpcIndex] = useState(0);
  const [phase, setPhase] = useState<StepPhase>('walking');
  const [cameraU, setCameraU] = useState(0.12);
  const [walkSegProgress, setWalkSegProgress] = useState(0);
  const [venueWalkRatio, setVenueWalkRatio] = useState(0);
  const [stageDims, setStageDims] = useState<{ w: number; h: number }>({ w: 860, h: 272 });
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cameraURef = useRef(0.12);
  const initializedCamRef = useRef(false);
  const outcomesRef = useRef<StreetQuizOutcome[]>([]);

  const [selectedTopic, setSelectedTopic] = useState<QuizTopic>(
    () => encounterNpcs[0]?.specialtyTopics[0] ?? 'lifestyle'
  );
  const [quizMode, setQuizMode] = useState<QuizFormatMode>('fact');
  const [selectedDiff, setSelectedDiff] = useState<QuizDifficulty>('hard');
  const [showTopicInfo, setShowTopicInfo] = useState(false);
  const [showFunFact, setShowFunFact] = useState(false);
  const [inspectedCardId, setInspectedCardId] = useState<string | null>(null);

  // Active question states across all 3 quiz modes + persistent 8,100+ vault anti-repeat memory
  const [activeFactQ, setActiveFactQ] = useState<QuizQuestion | null>(null);
  const [activeTfQ, setActiveTfQ] = useState<TrueFalseQuestion | null>(null);
  const [activeOpenQ, setActiveOpenQ] = useState<OpenVibeQuestion | null>(null);
  const [tfDealIndex, setTfDealIndex] = useState<1 | 2>(1);
  const [chosenOptIdx, setChosenOptIdx] = useState<number | null>(null);
  const [chosenBool, setChosenBool] = useState<boolean | null>(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [usedIds, setUsedIds] = useState<string[]>(() => loadPersistedSeenIds());

  // Core compounding CSC x CSN & Garment Upgrade state
  const [aura, setAura] = useState(0);
  const [displayedAura, setDisplayedAura] = useState(0);
  const [streetCoins, setStreetCoins] = useState(0);
  const [comboStreak, setComboStreak] = useState(0);
  const [slotLevels, setSlotLevels] = useState<OutfitUpgradeLevels>({ ...DEFAULT_OUTFIT_LEVELS });
  const [displayedSlotLevels, setDisplayedSlotLevels] = useState<OutfitUpgradeLevels>({
    ...DEFAULT_OUTFIT_LEVELS,
  });
  const [slotElements, setSlotElements] = useState<OutfitSlotElements>({});
  const [displayedSlotElements, setDisplayedSlotElements] = useState<OutfitSlotElements>({});
  const [upgradeBurstSlot, setUpgradeBurstSlot] = useState<ItemSlot | null>(null);
  const [buffs, setBuffs] = useState<AuraBuff[]>([]);
  const [outcomes, setOutcomes] = useState<StreetQuizOutcome[]>([]);
  const [empowerTick, setEmpowerTick] = useState(0);
  const [slamFireworkTick, setSlamFireworkTick] = useState(0);

  // Live Balatro Tally Cascade presentation state
  const [activeTally, setActiveTally] = useState<QuizTallyBreakdown | null>(null);
  const [activeStep, setActiveStep] = useState<QuizTallyStep | null>(null);
  const [liveChips, setLiveChips] = useState<number | null>(null);
  const [liveMult, setLiveMult] = useState<number | null>(null);
  const [chipsBumpTick, setChipsBumpTick] = useState(0);
  const [multBumpTick, setMultBumpTick] = useState(0);
  const [xMultFlashTick, setXMultFlashTick] = useState(0);
  const [cardPopTick, setCardPopTick] = useState(0);
  const [finalSlam, setFinalSlam] = useState(false);
  const [streakBrokeOnMiss, setStreakBrokeOnMiss] = useState(false);

  const [lastFeedback, setLastFeedback] = useState<{
    correct: boolean;
    isOpenMode: boolean;
    auraDelta: number;
    coinsEarned: number;
    buffColor: string;
    openOptIdx?: number;
  } | null>(null);

  const cascadeTimersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const clearCascadeTimers = () => {
    for (const id of cascadeTimersRef.current) {
      clearTimeout(id);
    }
    cascadeTimersRef.current = [];
  };

  useEffect(() => {
    return () => clearCascadeTimers();
  }, []);

  const currentNpc = getLocalizedNpc(encounterNpcs[npcIndex] ?? encounterNpcs[0], lang);
  const allowedTopics = currentNpc.specialtyTopics;
  const effectiveTopic: QuizTopic = allowedTopics.includes(selectedTopic)
    ? selectedTopic
    : (allowedTopics[0] ?? 'lifestyle');
  const isWalking = phase === 'walking' || phase === 'entering_runway';
  const equippedItems = getEquippedItems(equipped);
  const primedInfo = getPrimedJokerSlots(
    equipped,
    effectiveTopic,
    quizMode === 'fact' ? selectedDiff : 'medium'
  );
  const inspectedItem = equippedItems.find((i) => i.id === inspectedCardId) ?? null;

  // Live localized questions (reacts immediately even if EN/VI is toggled mid-question or mid-feedback!)
  const locFactQ = activeFactQ ? localizeQuizQuestion(activeFactQ, lang) : null;
  const locTfQ = activeTfQ ? localizeTrueFalseQuestion(activeTfQ, lang) : null;
  const locOpenQ = activeOpenQ ? localizeOpenVibeQuestion(activeOpenQ, lang) : null;

  const currentFeedbackFunFact = (() => {
    if (!lastFeedback) return '';
    if (lastFeedback.isOpenMode && locOpenQ) {
      const idx = lastFeedback.openOptIdx ?? 0;
      return (locOpenQ.options[idx] ?? locOpenQ.options[0]).note;
    }
    if (quizMode === 'true_false' && locTfQ) return locTfQ.funFact;
    if (locFactQ) return locFactQ.funFact;
    return '';
  })();

  // Primed next-hit CSC & CSN preview numbers
  const nextChainN = quizMode === 'open' ? comboStreak : comboStreak + 1;
  const previewU1 = getBaseChipsForDifficulty(selectedDiff, quizMode);
  const previewD = getCscDiffForMode(selectedDiff, quizMode);
  const previewQ = getCsnRatioForMode(selectedDiff, quizMode);
  const previewCsc =
    quizMode === 'open' ? 8 : previewU1 + Math.max(0, nextChainN - 1) * previewD;
  const previewCsn =
    quizMode === 'open'
      ? 1.0
      : Math.round(Math.pow(previewQ, Math.max(0, nextChainN - 1)) * 100) / 100;

  // Track stage viewport dimensions so 16:9 world tiles & 1:1 sidewalk positions align on every screen
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) {
        setStageDims((prev) =>
          Math.abs(prev.w - width) < 1 && Math.abs(prev.h - height) < 1
            ? prev
            : { w: width, h: height }
        );
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Seamless 60-FPS 1:1 world-locked camera scroll between chance NPC encounters (ZERO background snap!)
  useEffect(() => {
    if (phase !== 'walking') return;
    const spanU = getLiveViewSpanU(stageRef.current);
    const stopNpcU = NPC_WORLD_U[npcIndex] ?? 2.05;
    const targetU = Math.max(0, stopNpcU - 0.6 * spanU);

    let fromU = cameraURef.current;
    if (npcIndex === 0 && !initializedCamRef.current) {
      initializedCamRef.current = true;
      fromU = Math.max(0, targetU - 0.92);
      cameraURef.current = fromU;
    }

    const durationMs = npcIndex === 0 ? 1500 : 1920;
    const startMs = performance.now();
    let rafId = 0;

    const stepScroll = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - startMs) / durationMs));
      const eased =
        t < 0.72 ? (t / 0.72) * 0.8 : 0.8 + (1 - Math.pow(1 - (t - 0.72) / 0.28, 2)) * 0.2;
      const cur = fromU + (targetU - fromU) * eased;
      cameraURef.current = cur;
      setCameraU(cur);
      setWalkSegProgress(t);

      if (t < 1) {
        rafId = requestAnimationFrame(stepScroll);
      } else {
        cameraURef.current = targetU;
        setCameraU(targetU);
        setWalkSegProgress(1);
        setPhase('choose');
      }
    };

    rafId = requestAnimationFrame(stepScroll);
    return () => cancelAnimationFrame(rafId);
  }, [phase, npcIndex]);

  // Smooth post-Stop-3 walk onto Final Map BG (Tile 5: Fixed Art-Deco RUNWAY Theater) & slow-motion footsteps inside!
  useEffect(() => {
    if (phase !== 'entering_runway') return;
    const fromU = cameraURef.current;
    const scrollDurationMs = 1800;
    const doorWalkDurationMs = 2850;
    const totalMs = scrollDurationMs + doorWalkDurationMs;
    const startMs = performance.now();
    let shutterPlayed = false;
    let rafId = 0;

    const stepEntrance = (now: number) => {
      const elapsed = Math.max(0, now - startMs);
      const spanU = getLiveViewSpanU(stageRef.current);
      // Locks camera permanently on Final Map Tile 5 with the built-in RUNWAY doorway centered at 68% of viewport!
      const finalTargetU = Math.max(0, RUNWAY_DOOR_WORLD_U - 0.68 * spanU);

      if (elapsed <= scrollDurationMs) {
        const t = elapsed / scrollDurationMs;
        const eased = 1 - Math.pow(1 - t, 2);
        const cur = fromU + (finalTargetU - fromU) * eased;
        cameraURef.current = cur;
        setCameraU(cur);
        setWalkSegProgress(t);
        setVenueWalkRatio(0);
      } else {
        cameraURef.current = finalTargetU;
        setCameraU(finalTargetU);
        setWalkSegProgress(1);
        const doorT = Math.min(1, (elapsed - scrollDurationMs) / doorWalkDurationMs);
        setVenueWalkRatio(doorT);
        if (!shutterPlayed && doorT >= 0.64) {
          shutterPlayed = true;
          sfx.shutter();
        }
      }

      if (elapsed < totalMs) {
        rafId = requestAnimationFrame(stepEntrance);
      } else {
        onCompleteStreet(outcomesRef.current);
      }
    };

    rafId = requestAnimationFrame(stepEntrance);
    return () => cancelAnimationFrame(rafId);
  }, [phase, onCompleteStreet]);

  const rollAuraCounter = (fromVal: number, toVal: number) => {
    const frames = 7;
    for (let f = 1; f <= frames; f += 1) {
      const tid = setTimeout(() => {
        const interp = Math.round(fromVal + ((toVal - fromVal) * f) / frames);
        setDisplayedAura(interp);
      }, f * 40);
      cascadeTimersRef.current.push(tid);
    }
  };

  const runOutcomeCascade = (params: {
    questionId: string;
    isCorrect: boolean;
    mode: QuizFormatMode;
    openOption?: OpenVibeOption;
    openOptIdx?: number;
  }) => {
    clearCascadeTimers();
    setShowFunFact(false);

    const prevAura = aura;
    const hadStreak = comboStreak >= 1;
    const effectiveDiff: QuizDifficulty = params.mode === 'fact' ? selectedDiff : 'medium';

    let qCharSum = 0;
    for (let ci = 0; ci < params.questionId.length; ci += 1) {
      qCharSum = (qCharSum * 31 + params.questionId.charCodeAt(ci)) % 100_000;
    }
    const outcomeRollSeed =
      runSalt * 31 +
      dateSeedOffset * 17 +
      npcIndex * 97 +
      outcomes.length * 53 +
      timeLeft * 13 +
      qCharSum +
      1;

    const res = applyQuizOutcome(
      aura,
      buffs,
      equipped,
      effectiveTopic,
      effectiveDiff,
      params.isCorrect,
      {
        comboStreak,
        timeRemainingSec: params.isCorrect && params.mode !== 'open' ? timeLeft : 0,
        mode: params.mode,
        slotLevels,
        slotElements,
        openSmGain: params.openOption?.smGain,
        openStyleTag: params.openOption?.styleTag,
        rollSeed: outcomeRollSeed,
        npcId: currentNpc.id,
      }
    );

    setAura(res.nextAura);
    setBuffs(res.nextBuffs);
    setComboStreak(res.nextComboStreak);
    setSlotLevels(res.nextSlotLevels);
    setSlotElements(res.nextSlotElements);
    setStreetCoins((c) => c + res.coinsEarned);
    setActiveTally(res.tally);
    setFinalSlam(false);
    setUpgradeBurstSlot(null);

    const nextOutcome: StreetQuizOutcome = {
      npcId: currentNpc.id,
      topic: effectiveTopic,
      difficulty: effectiveDiff,
      questionId: params.questionId,
      correct: params.isCorrect,
      auraDelta: res.auraDelta,
      coinsEarned: res.coinsEarned,
      grantedBuff: res.grantedBuff,
      timeRemainingSec: params.isCorrect && params.mode !== 'open' ? timeLeft : 0,
      mode: params.mode,
      outcomeRollSeed,
      ...(params.openOption
        ? {
            openSmGain: params.openOption.smGain,
            openStyleTag: params.openOption.styleTag,
          }
        : {}),
    };
    setOutcomes((prev) => {
      const updated = [...prev, nextOutcome];
      outcomesRef.current = updated;
      return updated;
    });

    setLastFeedback({
      correct: params.isCorrect,
      isOpenMode: params.mode === 'open',
      auraDelta: res.auraDelta,
      coinsEarned: res.coinsEarned,
      buffColor: QUIZ_TOPIC_META[effectiveTopic].vfxColor,
      ...(params.openOptIdx !== undefined ? { openOptIdx: params.openOptIdx } : {}),
    });

    if (!params.isCorrect || res.tally.absurdPenaltyTriggered) {
      setStreakBrokeOnMiss(!params.isCorrect && hadStreak);
      if (res.tally.absurdPenaltyTriggered) {
        sfx.streakBreak();
      } else if (hadStreak) {
        sfx.streakBreak();
      } else {
        sfx.wrong();
      }
      setLiveChips(res.tally.finalChips);
      setLiveMult(res.tally.finalMult);
      setDisplayedAura(res.nextAura);
      setDisplayedSlotLevels(res.nextSlotLevels);
      setDisplayedSlotElements(res.nextSlotElements);
      if (res.tally.steps[0]) {
        setActiveStep(res.tally.steps[0]);
        setCardPopTick((t) => t + 1);
      } else {
        setActiveStep(null);
      }
      const tid = setTimeout(() => {
        setPhase('feedback');
        setFinalSlam(true);
      }, 240);
      cascadeTimersRef.current.push(tid);
      return;
    }

    setStreakBrokeOnMiss(false);
    sfx.correct();
    setEmpowerTick((t) => t + 1);

    const enterFeedbackId = setTimeout(() => {
      setPhase('feedback');
    }, 200);
    cascadeTimersRef.current.push(enterFeedbackId);

    const stepIntervalMs = 148;
    let prevStepChips = 0;
    let prevStepMult = 1.0;

    res.tally.steps.forEach((step, idx) => {
      const cChanged = step.chipsAfter !== prevStepChips;
      const mChanged = step.multAfter !== prevStepMult;
      prevStepChips = step.chipsAfter;
      prevStepMult = step.multAfter;

      const tid = setTimeout(() => {
        setActiveStep(step);
        setLiveChips(step.chipsAfter);
        setLiveMult(step.multAfter);
        setCardPopTick((t) => t + 1);
        if (cChanged) setChipsBumpTick((t) => t + 1);
        if (mChanged) setMultBumpTick((t) => t + 1);

        if (step.kind === 'item_upgrade' && step.slot && step.upgradedToLevel) {
          const targetSlot = step.slot;
          const targetLv = step.upgradedToLevel;
          const targetElem = step.element;
          setDisplayedSlotLevels((prev) => ({
            ...prev,
            [targetSlot]: targetLv,
          }));
          if (targetElem) {
            setDisplayedSlotElements((prev) => ({
              ...prev,
              [targetSlot]: targetElem,
            }));
          }
          setUpgradeBurstSlot(targetSlot);
          setXMultFlashTick((t) => t + 1);
          setSlamFireworkTick((t) => t + 1);
          sfx.garmentForge(targetLv);
        } else if (step.kind === 'item_xmult' || step.kind === 'csn_chain') {
          setXMultFlashTick((t) => t + 1);
          sfx.balatroTrigger(idx, 'xmult');
        } else if (step.kind === 'item_coins') {
          sfx.balatroTrigger(idx, 'coins');
        } else if (
          step.kind === 'combo' ||
          step.kind === 'item_mult' ||
          step.kind === 'set_bonus' ||
          step.kind === 'carry_buff'
        ) {
          sfx.balatroTrigger(idx, 'mult');
        } else {
          sfx.balatroTrigger(idx, 'chips');
        }

        setEmpowerTick((t) => t + 1);
      }, 220 + idx * stepIntervalMs);
      cascadeTimersRef.current.push(tid);
    });

    const slamDelay = 220 + res.tally.steps.length * stepIntervalMs + 135;
    const slamId = setTimeout(() => {
      setActiveStep(null);
      setUpgradeBurstSlot(null);
      setDisplayedSlotLevels(res.nextSlotLevels);
      setDisplayedSlotElements(res.nextSlotElements);
      setLiveChips(res.tally.finalChips);
      setLiveMult(res.tally.finalMult);
      setFinalSlam(true);
      setChipsBumpTick((t) => t + 1);
      setMultBumpTick((t) => t + 1);
      setEmpowerTick((t) => t + 1);
      setSlamFireworkTick((t) => t + 1);
      sfx.balatroSlam(res.tally.overdrive);
      if (currentNpc.id === 'npc_photographer') {
        setTimeout(() => sfx.shutter(), 120);
      }
      rollAuraCounter(prevAura, res.nextAura);
    }, slamDelay);
    cascadeTimersRef.current.push(slamId);
  };

  const submitFactAnswer = (chosenIdx: number | null) => {
    if (!activeFactQ || phase !== 'answering' || chosenOptIdx !== null) return;
    setChosenOptIdx(chosenIdx);
    const isCorrect = chosenIdx === activeFactQ.correctIndex;
    runOutcomeCascade({
      questionId: activeFactQ.id,
      isCorrect,
      mode: 'fact',
    });
  };

  const submitTrueFalseAnswer = (picked: boolean | null) => {
    if (!activeTfQ || phase !== 'answering' || chosenBool !== null) return;
    setChosenBool(picked === null ? !activeTfQ.answer : picked);
    const isCorrect = picked !== null && picked === activeTfQ.answer;
    runOutcomeCascade({
      questionId: activeTfQ.id,
      isCorrect,
      mode: 'true_false',
    });
  };

  const submitOpenVibeAnswer = (idx: number) => {
    if (!activeOpenQ || phase !== 'answering' || chosenOptIdx !== null) return;
    setChosenOptIdx(idx);
    const opt = activeOpenQ.options[idx] ?? activeOpenQ.options[0];
    runOutcomeCascade({
      questionId: activeOpenQ.id,
      isCorrect: true,
      mode: 'open',
      openOption: opt,
      openOptIdx: idx,
    });
  };

  useEffect(() => {
    if (phase !== 'answering' || quizMode === 'open') return;
    if (quizMode === 'fact' && chosenOptIdx !== null) return;
    if (quizMode === 'true_false' && chosenBool !== null) return;

    const id = setTimeout(() => {
      if (timeLeft <= 1) {
        if (quizMode === 'true_false') {
          submitTrueFalseAnswer(null);
        } else {
          submitFactAnswer(null);
        }
      } else {
        setTimeLeft((t) => t - 1);
      }
    }, 1000);
    return () => clearTimeout(id);
  });

  const dealQuestionForMode = (mode: QuizFormatMode, dealNum: 1 | 2 = 1) => {
    sfx.click();
    clearCascadeTimers();
    setChosenOptIdx(null);
    setChosenBool(null);
    setActiveTally(null);
    setActiveStep(null);
    setUpgradeBurstSlot(null);
    setLiveChips(null);
    setLiveMult(null);
    setFinalSlam(false);
    setTfDealIndex(dealNum);

    dealCounterRef.current += 1;
    const freshEntropy = rollHighEntropySeed();
    const seed = mixEntropy32(
      freshEntropy ^
        runSalt ^
        Math.imul(dateSeedOffset + 1, 2654435761) ^
        Math.imul(npcIndex + 1, 2246822519) ^
        Math.imul(dealNum + dealCounterRef.current * 7, 3266489917) ^
        Math.imul(usedIds.length + 1, 668265263)
    );
    // Blend 1/3 localized regional flavor with 2/3 draws across the 8,100+ global Vault5000 + Curated bank so replays virtually never repeat!
    const drawRegion = seed % 3 === 0 ? region : undefined;
    const recordUsed = (qid: string) => {
      setUsedIds((prev) => {
        const next = [...prev.slice(-(MAX_SEEN_HISTORY - 1)), qid];
        persistSeenIds(next);
        return next;
      });
    };

    if (mode === 'open') {
      const oq = pickOpenVibeQuestion(effectiveTopic, usedIds, seed, drawRegion);
      recordUsed(oq.id);
      setActiveOpenQ(oq);
      setActiveTfQ(null);
      setActiveFactQ(null);
      setPhase('answering');
    } else if (mode === 'true_false') {
      const tfq = pickTrueFalseQuestion(effectiveTopic, usedIds, seed, drawRegion);
      recordUsed(tfq.id);
      setActiveTfQ(tfq);
      setActiveOpenQ(null);
      setActiveFactQ(null);
      setTimeLeft(30);
      setPhase('answering');
    } else {
      const fq = pickQuestion(effectiveTopic, selectedDiff, usedIds, seed, drawRegion);
      recordUsed(fq.id);
      setActiveFactQ(fq);
      setActiveTfQ(null);
      setActiveOpenQ(null);
      setTimeLeft(DIFFICULTY_META[selectedDiff].timerSec);
      setPhase('answering');
    }
  };

  const handleAdvanceStop = () => {
    sfx.click();
    clearCascadeTimers();
    setDisplayedAura(aura);
    setDisplayedSlotLevels(slotLevels);
    setDisplayedSlotElements(slotElements);
    setUpgradeBurstSlot(null);
    setActiveStep(null);
    setActiveTally(null);
    setLiveChips(null);
    setLiveMult(null);
    setFinalSlam(false);

    if (npcIndex + 1 < encounterNpcs.length) {
      const nextNpc = encounterNpcs[npcIndex + 1]!;
      setSelectedTopic(nextNpc.specialtyTopics[0] ?? 'lifestyle');
      setNpcIndex((i) => i + 1);
      setLastFeedback(null);
      setPhase('walking');
    } else {
      setLastFeedback(null);
      setPhase('entering_runway');
    }
  };

  const locTopicMeta = getLocalizedTopicMeta(effectiveTopic, lang);
  const shownChips = liveChips ?? previewCsc;
  const shownMult = liveMult ?? previewCsn;
  const locActiveStep = activeStep ? localizeTallyStep(activeStep, lang) : null;
  const auraUnit = langMeta.auraUnit;
  const empowerBurstActive = phase === 'feedback' && empowerTick > 0 && Boolean(lastFeedback?.correct);
  const cscLabel = langMeta.chipsUnit;
  const csnLabel = langMeta.multUnit;

  const isOverdriveGlowing =
    (activeTally?.overdrive && (finalSlam || shownMult >= 1.7)) ||
    (phase !== 'feedback' && comboStreak >= 2);
  const canDealSecondTfCard =
    phase === 'feedback' &&
    quizMode === 'true_false' &&
    tfDealIndex === 1 &&
    Boolean(lastFeedback?.correct) &&
    !activeTally?.absurdPenaltyTriggered;
  const totalUpgradesCount = Object.values(displayedSlotLevels).reduce(
    (acc, lv) => acc + Math.max(0, lv - 1),
    0
  );

  const viewSpanU = Math.max(0.75, stageDims.w / Math.max(1, stageDims.h * (16 / 9)));
  const sidewalkFrontBottomPx = Math.max(8, Math.round(stageDims.h * 0.042));
  const sidewalkNpcBottomPx = Math.max(12, Math.round(stageDims.h * 0.064));

  // Compute continuous player stroll, walk-past crossover & slow-motion walk onto Final Map's built-in Red Carpet
  const playerStagePose = (() => {
    const baseLeftPct = 22;
    if (phase === 'walking' && npcIndex >= 1) {
      const passSurgePct = Math.sin(walkSegProgress * Math.PI) * 16;
      return {
        leftPct: baseLeftPct + passSurgePct,
        bottomPx: sidewalkFrontBottomPx,
        scale: 1,
        opacity: 1,
        viewAngle: undefined as 135 | 180 | undefined,
        walkSpeed: 1,
      };
    }

    if (phase === 'entering_runway') {
      if (venueWalkRatio <= 0) {
        const passSurgePct = Math.sin(walkSegProgress * Math.PI) * 12 + walkSegProgress * 6;
        return {
          leftPct: baseLeftPct + passSurgePct,
          bottomPx: sidewalkFrontBottomPx,
          scale: 1,
          opacity: 1,
          viewAngle: undefined as 135 | 180 | undefined,
          walkSpeed: 0.94,
        };
      }

      const carpetMidBottomPx = Math.round(stageDims.h * 0.115);
      const doorwayThresholdBottomPx = Math.round(stageDims.h * 0.185);

      if (venueWalkRatio <= 0.45) {
        const p1 = venueWalkRatio / 0.45;
        const easedP1 = 1 - Math.pow(1 - p1, 1.55);
        return {
          leftPct: 28 + easedP1 * (68 - 28),
          bottomPx: sidewalkFrontBottomPx,
          scale: 1,
          opacity: 1,
          viewAngle: undefined as 135 | 180 | undefined,
          walkSpeed: 0.82 - p1 * 0.3, // Smoothly slows down 0.82x -> 0.52x approaching Red Carpet
        };
      }

      if (venueWalkRatio <= 0.65) {
        const p2 = (venueWalkRatio - 0.45) / 0.2;
        return {
          leftPct: 68,
          bottomPx: sidewalkFrontBottomPx + p2 * (carpetMidBottomPx - sidewalkFrontBottomPx),
          scale: 1 - p2 * 0.1,
          opacity: 1,
          viewAngle: 135 as const, // 3/4-rear 8-frame detailed stepping pivot onto the built-in Red Carpet
          walkSpeed: 0.46,
        };
      }

      const p3 = (venueWalkRatio - 0.65) / 0.35;
      return {
        leftPct: 68,
        bottomPx: carpetMidBottomPx + p3 * (doorwayThresholdBottomPx - carpetMidBottomPx),
        scale: 0.9 - p3 * 0.22,
        opacity: p3 > 0.74 ? Math.max(0, 1 - (p3 - 0.74) / 0.26) : 1,
        viewAngle: 180 as const, // Full-rear 8-frame slow-motion footsteps through the built-in golden doorway
        walkSpeed: 0.4,
      };
    }

    return {
      leftPct: baseLeftPct,
      bottomPx: sidewalkFrontBottomPx,
      scale: 1,
      opacity: 1,
      viewAngle: undefined as 135 | 180 | undefined,
      walkSpeed: 1,
    };
  })();

  return (
    <div className="flex flex-col gap-2 w-full max-w-4xl mx-auto">
      {/* Compact Top Status Strip */}
      <div className="pixel-panel-sm flex items-center justify-between gap-2 bg-[#fffbeb] px-3 py-1.5 text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={onBackHome}
            className="pixel-btn font-pixel px-2 py-0.5 bg-white hover:bg-amber-100 font-black text-[#18181b] text-[10px] cursor-pointer"
          >
            {ui.streetBackMirror}
          </button>
          <span className="font-pixel font-black text-[#18181b]">
            {phase === 'entering_runway'
              ? ui.streetEnteringRunway
              : ui.streetStopCounter(npcIndex + 1, encounterNpcs.length)}
          </span>
          <span
            className="font-pixel px-2 py-0.5 rounded-xs border border-[#18181b] bg-emerald-100 text-emerald-950 text-[9px] font-black"
            title={regionMeta.names[lang]}
          >
            {regionMeta.flag} {regionMeta.nativeName}
          </span>
          {comboStreak >= 1 ? (
            <span
              className={`font-pixel px-2 py-0.5 rounded-xs border-2 border-[#18181b] text-[10px] font-black shadow-[2px_2px_0_#18181b] ${
                comboStreak >= 2
                  ? 'bg-[#fe5f55] text-white animate-pulse'
                  : 'bg-amber-300 text-[#18181b]'
              }`}
            >
              {isVi ? `🔥 CHUỖI BẬC ${comboStreak}` : `🔥 STREAK TIER ${comboStreak}`}
            </span>
          ) : null}
          {totalUpgradesCount > 0 ? (
            <span className="font-pixel px-2 py-0.5 rounded-xs border border-[#18181b] bg-cyan-200 text-[#18181b] text-[10px] font-black">
              {isVi
                ? `⚒️ +${totalUpgradesCount} ĐỒ NÂNG CẤP`
                : `⚒️ +${totalUpgradesCount} UPGRADED`}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-2 font-pixel font-black">
          <span
            key={`tot-${displayedAura}`}
            className="px-2 py-0.5 rounded-xs bg-purple-100 border border-[#18181b] text-purple-900"
          >
            ✨ +{displayedAura} {auraUnit}
          </span>
          <span className="px-2 py-0.5 rounded-xs bg-amber-200 border border-[#18181b] text-amber-950">
            💰 +{streetCoins}C
          </span>
        </div>
      </div>

      {/* 2D Living Pixel Street World + Built-in Final Map Catwalk Theater + 60fps Pixel Fireworks */}
      <div
        ref={stageRef}
        className={`pixel-panel relative overflow-hidden h-56 sm:h-68 bg-sky-300 ${
          phase === 'feedback' && lastFeedback && !lastFeedback.correct
            ? 'animate-quiz-shake'
            : phase === 'feedback' && finalSlam && lastFeedback?.correct
              ? 'animate-balatro-slam'
              : ''
        }`}
      >
        {phase === 'feedback' && lastFeedback?.correct ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background: `radial-gradient(circle at 22% 62%, ${
                activeStep?.accentColor ?? lastFeedback.buffColor
              }44 0%, transparent 58%)`,
            }}
          />
        ) : null}

        {/* Unified 1:1 World-Locked Pixel Boulevard + Gemini Animated Street Life + Fixed Final RUNWAY Theater Map */}
        <StreetWorldBackdrop cameraU={cameraU} className="absolute inset-0 w-full h-full z-0" />

        {/* Full-Stage 60fps Pixel Homing Comets, Fireworks, Bouncing Gold Coins & Fluttering Streamers! */}
        <PixelStageCelebrationCanvas
          mode="street_quiz"
          burstTick={empowerTick}
          slamTick={slamFireworkTick}
          overdrive={Boolean(activeTally?.overdrive)}
          accentColor={activeStep?.accentColor ?? lastFeedback?.buffColor ?? '#fde047'}
          width={280}
          height={140}
          className="absolute inset-0 w-full h-full z-25"
        />

        {/* ALL 3 ENCOUNTER NPCS PLANTED 1:1 ON THE SIDEWALK STONES — PLAYER WALKS PAST & ANSWERED NPC FADES OUT! */}
        {encounterNpcs.map((rawNpc, idx) => {
          const npcWorldU = NPC_WORLD_U[idx] ?? 2.05;
          const npcLeftPct = ((npcWorldU - cameraU) / viewSpanU) * 100;
          if (npcLeftPct < -18 || npcLeftPct > 118) return null;

          const locNpc = getLocalizedNpc(rawNpc, lang);
          const isCurrentEncounter = idx === npcIndex && !isWalking;
          const hasBeenAnswered = idx < npcIndex || phase === 'entering_runway';

          // Once player steps past the answered NPC, fade smoothly to 0 as they recede behind
          const npcOpacity =
            hasBeenAnswered && npcLeftPct < 42
              ? Math.max(0, Math.min(1, (npcLeftPct - 3) / 37))
              : 1;
          const npcScale =
            hasBeenAnswered && npcLeftPct < 42
              ? Math.max(0.9, 0.9 + 0.1 * Math.max(0, (npcLeftPct - 3) / 39))
              : 1;
          if (npcOpacity <= 0.01) return null;

          return (
            <div
              key={`${rawNpc.id}-${idx}`}
              className="pointer-events-none absolute z-15 flex flex-col items-center will-change-transform"
              style={{
                left: `${npcLeftPct}%`,
                bottom: `${sidewalkNpcBottomPx}px`,
                opacity: npcOpacity,
                transform: `translate3d(-50%, 0, 0) scale(${npcScale})`,
              }}
            >
              {!hasBeenAnswered || npcLeftPct >= 38 ? (
                <span
                  className={`pixel-overhead-float font-pixel mb-0.5 text-[10px] font-black tracking-wider whitespace-nowrap ${
                    isCurrentEncounter ? 'text-amber-300' : 'text-cyan-100'
                  }`}
                >
                  {isCurrentEncounter ? `💬 ${locNpc.name.toUpperCase()}` : `! ${locNpc.name}`}
                </span>
              ) : null}
              <AnimatedPortraitCanvas
                baseSrc={locNpc.assetPath}
                stripSrc={locNpc.animStripPath}
                alt={locNpc.name}
                frameMs={175}
                className="w-28 h-35 sm:w-32 sm:h-40 object-contain object-bottom pixelated avatar-3d-pop"
              />
              <div className="pointer-events-none -mt-1 w-[52%] h-2.5 rounded-full bg-[#090d16]/45 blur-[1px]" />
            </div>
          );
        })}

        {/* Warm Golden Spotlight Fade as Player Steps Slowly Through the Built-In RUNWAY Theater Double Doors! */}
        {phase === 'entering_runway' && venueWalkRatio > 0.74 ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-40 bg-amber-100"
            style={{
              opacity: Math.min(0.94, ((venueWalkRatio - 0.74) / 0.26) * 0.94),
            }}
          />
        ) : null}

        {/* Player Character Walking Past Answered NPCs & Stepping Slowly Into the Runway Hall */}
        <div
          className="absolute z-25 flex flex-col items-center will-change-transform"
          style={{
            left: `${playerStagePose.leftPct}%`,
            bottom: `${playerStagePose.bottomPx}px`,
            opacity: playerStagePose.opacity,
            transform: `translate3d(-50%, 0, 0) scale(${playerStagePose.scale})`,
          }}
        >
          {/* Active Aura Buffs Floating Borderlessly & Blinking Softly Above Head */}
          {buffs.length > 0 && phase !== 'entering_runway' ? (
            <div className="pointer-events-none flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 mb-0.5 z-35 max-w-60">
              {buffs.map((b, bIdx) => {
                const firingCarry = activeStep?.id === `carry_${b.id}`;
                return (
                  <span
                    key={`${b.id}-${firingCarry ? cardPopTick : 0}`}
                    className={`pixel-overhead-float font-pixel text-[10px] font-black tracking-wide ${
                      firingCarry ? 'scale-115 brightness-125' : ''
                    }`}
                    style={{
                      color: b.vfxColor,
                      animationDelay: `${bIdx * 320}ms`,
                    }}
                  >
                    ✨ {getLocalizedBuffLabel(b.id, b.label, lang)} L{b.level}
                  </span>
                );
              })}
            </div>
          ) : null}

          {phase === 'entering_runway' ? (
            <span className="pixel-overhead-float font-pixel mb-0.5 text-[11px] font-black tracking-wide text-amber-300 whitespace-nowrap z-35">
              {venueWalkRatio <= 0
                ? isVi
                  ? '🚶 TẠM BIỆT! TIẾN TỚI CỔNG CATWALK...'
                  : '🚶 WALKING ON TO RUNWAY GATE...'
                : venueWalkRatio < 0.44
                  ? isVi
                    ? '🚶 CHẬM NHỊP BƯỚC TỚI THẢM ĐỎ...'
                    : '🚶 SLOWING APPROACH TO RED CARPET...'
                  : isVi
                    ? '🎬 BƯỚC QUA CỔNG KHU CATWALK!'
                    : '🎬 STEPPING THROUGH RUNWAY GATE!'}
            </span>
          ) : null}

          {phase === 'feedback' && lastFeedback ? (
            <span
              className={`pixel-overhead-float font-pixel mb-0.5 text-[11px] font-black tracking-wide z-35 whitespace-nowrap ${
                activeTally?.exponentialTriggered
                  ? 'text-fuchsia-300'
                  : activeTally?.absurdPenaltyTriggered
                    ? 'text-orange-300'
                    : lastFeedback.correct
                      ? activeTally?.overdrive && finalSlam
                        ? 'text-amber-300'
                        : 'text-emerald-300'
                      : 'text-pink-300'
              }`}
            >
              {activeTally?.exponentialTriggered
                ? isVi
                  ? `🌌 NỔ 3% CẤP SỐ MŨ! +${lastFeedback.auraDelta} SM`
                  : `🌌 3% EXP JACKPOT! +${lastFeedback.auraDelta} AURA`
                : activeTally?.absurdPenaltyTriggered
                  ? isVi
                    ? `💢 ĐÚNG MÀ PHẠT VÔ LÝ! ${lastFeedback.auraDelta} SM`
                    : `💢 UNFAIR TAX! ${lastFeedback.auraDelta} AURA`
                  : lastFeedback.correct
                    ? finalSlam
                      ? lastFeedback.isOpenMode
                        ? isVi
                          ? `💬 HỢP VIBE! +${lastFeedback.auraDelta} SM`
                          : `💬 VIBE MATCH! +${lastFeedback.auraDelta} AURA`
                        : `${activeTally?.overdrive ? '🔥 OVERDRIVE! ' : '⚡ '}+${lastFeedback.auraDelta} ${auraUnit}`
                      : locActiveStep
                        ? `${locActiveStep.label}: ${locActiveStep.badgeText}`
                        : isVi
                          ? '⚡ ĐANG CỘNG DỒN...'
                          : '⚡ TALLYING...'
                    : isVi
                      ? `💝 SAI NHƯNG +${lastFeedback.auraDelta} SM TÌNH THƯƠNG`
                      : `💝 MISS! +${lastFeedback.auraDelta} PITY AURA`}
            </span>
          ) : null}

          <Avatar2D
            equipped={equipped}
            gender={gender}
            buffs={buffs}
            mode={isWalking ? 'walk' : 'idle_qtr'}
            viewAngle={playerStagePose.viewAngle}
            walkSpeed={playerStagePose.walkSpeed}
            size="md"
            empowerBurst={empowerBurstActive}
            slotLevels={displayedSlotLevels}
            slotElements={displayedSlotElements}
            upgradeBurstSlot={upgradeBurstSlot}
            burstTick={empowerTick}
          />
        </div>

        {phase === 'walking' ? (
          <div className="pixel-overhead-float font-pixel absolute top-2.5 right-3 z-20 text-[11px] font-black text-amber-200 tracking-wider">
            {isVi
              ? `🚶 ĐANG DẠO PHỐ... TÌNH CỜ GẶP ${currentNpc.name.toUpperCase()}!`
              : `🚶 STROLLING... SPOTTED ${currentNpc.name.toUpperCase()}!`}
          </div>
        ) : null}
      </div>

      {/* ================= BALATRO [ +CSC/CHIPS ✖ ×CSN/MULT ] LEDGER & 5 UPGRADEABLE GARMENT JOKER CARDS ================= */}
      <div
        key={`ledger-${xMultFlashTick}`}
        className={`pixel-panel balatro-felt text-white px-3 py-2.5 space-y-1.5 ${
          xMultFlashTick > 0 &&
          (activeStep?.kind === 'item_xmult' ||
            activeStep?.kind === 'csn_chain' ||
            activeStep?.kind === 'item_upgrade')
            ? 'animate-balatro-slam'
            : ''
        }`}
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5">
          {/* LEFT: [ BLUE +CSC / +CHIPS ] X [ RED/GOLD ×CSN / ×MULT ] = [ TOTAL ] */}
          <div className="relative flex items-center gap-1.5 shrink-0">
            {isOverdriveGlowing ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-2.5 inset-x-1 flex justify-around z-0"
              >
                {['#fe5f55', '#f0c040', '#fb923c', '#f0c040', '#fe5f55'].map((c, idx) => (
                  <span
                    key={idx}
                    className="w-2 h-2 rounded-xs animate-ember-rise"
                    style={{
                      backgroundColor: c,
                      animationDelay: `${idx * 130}ms`,
                    }}
                  />
                ))}
              </div>
            ) : null}

            <div
              className={`relative z-10 flex items-center gap-1.5 rounded-sm bg-[#0d101a] px-2 py-1 border-2 border-[#18181b] ${
                isOverdriveGlowing ? 'balatro-fire-box' : ''
              }`}
            >
              {/* Electric Blue CSC / Chips Box */}
              <div
                key={`cbox-${chipsBumpTick}`}
                className={`min-w-16 rounded-xs bg-[#009dff] border-2 border-[#18181b] px-2 py-0.5 text-center shadow-[0_2px_0_#005bb5] ${
                  chipsBumpTick > 0 ? 'animate-box-swell' : ''
                }`}
                title={
                  isVi
                    ? 'Cấp Số Cộng (+CSC): u_n = u_1 + (n-1)d + Đồ +CSC'
                    : 'Arithmetic Chips (+CSC): u_n = u_1 + (n-1)d + Gear Chips'
                }
              >
                <span className="font-pixel block text-[8px] font-black leading-none text-sky-100">
                  +{cscLabel}
                </span>
                <span className="font-pixel block text-sm sm:text-base font-black leading-tight text-white">
                  {shownChips}
                </span>
              </div>

              <span
                className={`font-pixel text-xs sm:text-sm font-black ${
                  finalSlam ? 'text-amber-300 scale-125' : 'text-slate-300'
                }`}
              >
                ✖
              </span>

              {/* Vibrant Crimson / Gold CSN / Mult Box */}
              <div
                key={`mbox-${multBumpTick}`}
                className={`min-w-16 rounded-xs border-2 border-[#18181b] px-2 py-0.5 text-center ${
                  activeStep?.kind === 'item_xmult' || activeStep?.kind === 'csn_chain'
                    ? 'bg-[#f0c040] text-[#18181b] shadow-[0_2px_0_#b45309]'
                    : 'bg-[#fe5f55] text-white shadow-[0_2px_0_#9f1d18]'
                } ${multBumpTick > 0 ? 'animate-box-swell' : ''}`}
                title={
                  isVi
                    ? 'Cấp Số Nhân (×CSN): m_n = q^(n-1) × Đồ ×CSN'
                    : 'Geometric Multiplier (×MULT): m_n = q^(n-1) × Gear Mult'
                }
              >
                <span className="font-pixel block text-[8px] font-black leading-none opacity-90">
                  ×{csnLabel}
                </span>
                <span className="font-pixel block text-sm sm:text-base font-black leading-tight">
                  {shownMult.toFixed(2)}
                </span>
              </div>

              <span className="font-pixel text-xs font-black text-slate-400">=</span>

              {/* Total Product Pill */}
              <div
                key={`res-${finalSlam ? outcomes.length : shownChips}-${shownMult}`}
                className={`min-w-17 rounded-xs border-2 border-[#18181b] px-2 py-0.5 text-center font-pixel ${
                  finalSlam && lastFeedback?.correct
                    ? 'bg-[#f0c040] text-[#18181b] animate-box-swell'
                    : phase === 'feedback' && lastFeedback && !lastFeedback.correct
                      ? 'bg-rose-950 text-rose-300'
                      : 'bg-[#1f263d] text-amber-300'
                }`}
              >
                <span className="block text-[8px] font-black leading-none opacity-80">
                  {finalSlam
                    ? isVi
                      ? 'TỔNG SM'
                      : 'TOTAL'
                    : phase === 'feedback'
                      ? isVi
                        ? 'ĐANG NHÂN'
                        : 'LIVE'
                      : isVi
                        ? 'DỰ KIẾN'
                        : 'EST.'}
                </span>
                <span className="block text-sm sm:text-base font-black leading-tight">
                  {finalSlam && lastFeedback
                    ? lastFeedback.auraDelta >= 0
                      ? `+${lastFeedback.auraDelta}`
                      : `${lastFeedback.auraDelta}`
                    : `+${Math.round(shownChips * shownMult)}`}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: 5 UPGRADEABLE GARMENT JOKER CARDS */}
          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
            {equippedItems.map((item) => {
              const locItem = getLocalizedItem(item, lang);
              const lv = displayedSlotLevels[item.slot] ?? 1;
              const activeElem =
                lv >= 2
                  ? (displayedSlotElements[item.slot] ?? resolveGarmentElement(item, selectedTopic))
                  : undefined;
              const previewElem = activeElem ?? resolveGarmentElement(item, selectedTopic);
              const elemMeta = activeElem ? getLocalizedElement(activeElem, lang) : null;
              const tierMeta = getUpgradeTierMeta(lv);
              const isFiring =
                activeStep?.itemId === item.id ||
                (activeStep?.kind === 'set_bonus' &&
                  equippedItems.filter((x) => x.primaryStyle === item.primaryStyle).length >= 3);
              const isJustForging =
                activeStep?.kind === 'item_upgrade' && activeStep?.itemId === item.id;
              const isPrimed =
                (phase === 'choose' || phase === 'answering') &&
                primedInfo.resonantSlots.includes(item.slot);
              const isHolo = item.rarity === 'rare' || lv >= 3;
              const isInspected = inspectedCardId === item.id;

              return (
                <div key={item.id} className="relative flex flex-col items-center">
                  {lv >= 2 && elemMeta ? (
                    <span
                      className="font-pixel -mb-1 z-30 px-1 rounded-xs border border-[#18181b] text-[7px] font-black text-white shadow-[1px_1px_0_#000]"
                      style={{ backgroundColor: elemMeta.color }}
                    >
                      {elemMeta.icon}
                      {lv >= 4 ? 'MAX' : lv === 3 ? `×${csnLabel}` : elemMeta.short}
                    </span>
                  ) : null}

                  <button
                    key={`card-${item.id}-${isFiring ? cardPopTick : 0}`}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setInspectedCardId((prev) => (prev === item.id ? null : item.id));
                    }}
                    title={`${locItem.name} [${tierMeta.shortTag}]: ${describeJokerPerk(item, lv, lang, previewElem)}`}
                    className={`relative w-13 h-16 sm:w-14 sm:h-18 rounded-xs border-2 bg-[#fffbeb] p-1 flex flex-col items-center justify-between overflow-hidden cursor-pointer transition ${
                      isFiring
                        ? 'border-amber-300 ring-2 ring-amber-300 shadow-[0_0_15px_rgba(250,204,21,0.98)] animate-joker-pop z-20'
                        : lv >= 3
                          ? 'border-amber-300 ring-1 ring-amber-300'
                          : lv === 2
                            ? 'border-cyan-300'
                            : isPrimed
                              ? 'border-cyan-300 ring-2 ring-cyan-400/80 shadow-[0_3px_0_#0891b2] animate-joker-primed'
                              : isInspected
                                ? 'border-amber-300 ring-1 ring-amber-300'
                                : 'border-[#18181b] shadow-[2px_3px_0_#090b11] hover:-translate-y-0.5'
                    }`}
                    style={
                      elemMeta
                        ? {
                            boxShadow: `0 0 ${lv >= 3 ? 11 : 7}px ${elemMeta.glowColor}`,
                          }
                        : undefined
                    }
                  >
                    {isHolo ? (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 balatro-holo z-10"
                      />
                    ) : null}

                    {lv >= 2 && elemMeta ? (
                      <OptionalImg
                        src={elemMeta.cardAsset}
                        alt=""
                        className="pointer-events-none absolute inset-0 w-full h-full object-fill pixelated z-25"
                        fallback={
                          <OptionalImg
                            src={
                              lv >= 3
                                ? '/assets/vfx/card_frame_csn_mythic.png'
                                : '/assets/vfx/card_frame_csc_foil.png'
                            }
                            alt=""
                            className="pointer-events-none absolute inset-0 w-full h-full object-fill pixelated z-25"
                            fallback={null}
                          />
                        }
                      />
                    ) : null}

                    <div className="w-full flex items-center justify-between text-[8px] leading-none font-pixel font-black text-[#18181b] z-20">
                      <span>{SLOT_SHORT_ICON[item.slot]}</span>
                      {elemMeta ? (
                        <span>{elemMeta.icon}</span>
                      ) : item.rarity === 'rare' ? (
                        <span className="text-amber-600">★</span>
                      ) : isPrimed ? (
                        <span className="text-cyan-600">⚡</span>
                      ) : null}
                    </div>

                    <OptionalImg
                      src={`/assets/wardrobe/${item.id}.png`}
                      alt={locItem.name}
                      className="w-9 h-9 sm:w-10 sm:h-10 object-contain pixelated z-20 my-auto"
                      fallback={
                        <OptionalImg
                          src={item.assetPath}
                          alt={locItem.name}
                          className="w-9 h-9 object-contain pixelated z-20 my-auto"
                          fallback={<span className="text-xs">{SLOT_SHORT_ICON[item.slot]}</span>}
                        />
                      }
                    />
                  </button>

                  {isJustForging ? (
                    <div
                      key={`card-forge-${cardPopTick}`}
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-3 z-40 animate-upgrade-burst"
                    >
                      <OptionalImg
                        src="/assets/vfx/vfx_upgrade_anvil_burst.png"
                        alt=""
                        className="w-full h-full object-contain pixelated"
                        fallback={null}
                      />
                    </div>
                  ) : null}

                  {isFiring && locActiveStep && activeStep ? (
                    <span
                      key={`pop-${cardPopTick}`}
                      className="font-pixel pointer-events-none absolute -bottom-3.5 z-30 whitespace-nowrap rounded-xs border-2 border-[#18181b] px-1.5 py-0.5 text-[8px] font-black shadow-[2px_2px_0_#18181b] animate-badge-pop"
                      style={{
                        backgroundColor: activeStep.accentColor,
                        color: activeStep.accentColor === '#f0c040' ? '#18181b' : '#ffffff',
                      }}
                    >
                      {locActiveStep.badgeText}
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Trigger Formula Ticker OR Tap-to-Inspect Card Info */}
        {locActiveStep && activeStep ? (
          <div className="flex items-center justify-between rounded-xs bg-[#0d101a]/90 border border-white/15 px-2.5 py-1 font-pixel text-[10px]">
            <span className="font-black text-amber-300 truncate">⚡ {locActiveStep.label}</span>
            <span
              className="px-1.5 py-0.5 rounded-xs font-black text-[9px]"
              style={{
                backgroundColor: activeStep.accentColor,
                color: activeStep.accentColor === '#f0c040' ? '#18181b' : '#ffffff',
              }}
            >
              {locActiveStep.badgeText}
            </span>
          </div>
        ) : inspectedItem ? (
          <div className="flex items-center justify-between rounded-xs bg-[#0d101a]/90 border border-amber-300/40 px-2.5 py-1 text-[10px]">
            <span className="font-pixel font-black text-amber-200 truncate">
              🃏 {getLocalizedItem(inspectedItem, lang).name} [
              {getUpgradeTierMeta(displayedSlotLevels[inspectedItem.slot] ?? 1).shortTag}]
            </span>
            <span className="font-pixel font-bold text-cyan-300 ml-2 shrink-0">
              {describeJokerPerk(
                inspectedItem,
                displayedSlotLevels[inspectedItem.slot] ?? 1,
                lang,
                displayedSlotElements[inspectedItem.slot] ??
                  resolveGarmentElement(inspectedItem, effectiveTopic)
              )}
            </span>
          </div>
        ) : null}
      </div>

      {/* ================= CHOOSE PANEL: TOPIC + 3 QUIZ MODES ================= */}
      {phase === 'choose' ? (
        <div className="pixel-panel bg-white p-3.5 space-y-3">
          {/* 1. Pick NPC's Specialty Topic Buff (Strictly Restricted to Each NPC's True Domain!) */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-pixel text-[11px] font-black text-[#18181b]">
                  {ui.streetSpecialtyHeader(currentNpc.name)}
                  {primedInfo.synergyCount > 0 ? (
                    <span className="text-cyan-700">
                      {isVi
                        ? `(⚡${primedInfo.synergyCount} ĐỒ HỢP GU)`
                        : `(⚡${primedInfo.synergyCount})`}
                    </span>
                  ) : null}
                </span>
                <span className="font-pixel text-[9px] px-2 py-0.5 rounded-xs border border-[#18181b] bg-emerald-100 text-emerald-950 font-black">
                  {ui.streetRegionBadge(`${regionMeta.flag} ${regionMeta.names[lang]}`)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setShowTopicInfo((v) => !v);
                }}
                className="font-pixel text-[10px] px-2 py-0.5 rounded-xs border border-[#18181b] bg-[#fffbeb] font-black cursor-pointer"
              >
                <span style={{ color: locTopicMeta.vfxColor }}>● {locTopicMeta.buffLabel}</span> ⓘ
              </button>
            </div>

            {showTopicInfo ? (
              <p className="rounded-xs bg-amber-50 border border-[#18181b] px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                {currentNpc.greeting} — {locTopicMeta.summary}
              </p>
            ) : null}

            <div
              className={`grid gap-2 ${
                allowedTopics.length <= 2 ? 'grid-cols-2' : 'grid-cols-3'
              }`}
            >
              {TOPIC_ICONS.filter((t) => allowedTopics.includes(t.id)).map((t) => {
                const active = effectiveTopic === t.id;
                const meta = getLocalizedTopicMeta(t.id, lang);
                const syn = getPrimedJokerSlots(
                  equipped,
                  t.id,
                  quizMode === 'fact' ? selectedDiff : 'medium'
                ).synergyCount;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setSelectedTopic(t.id);
                    }}
                    className={`relative rounded-sm border-2 border-[#18181b] py-2 px-2.5 text-center cursor-pointer transition ${
                      active
                        ? 'bg-indigo-600 text-white shadow-[2px_2px_0_#18181b]'
                        : 'bg-[#fffbeb] hover:bg-amber-100 text-[#18181b]'
                    }`}
                  >
                    {syn > 0 ? (
                      <span
                        className={`font-pixel absolute -top-1.5 -right-1 px-1 rounded-xs border border-[#18181b] text-[8px] font-black ${
                          active ? 'bg-amber-300 text-[#18181b]' : 'bg-cyan-200 text-[#18181b]'
                        }`}
                      >
                        ⚡{syn}
                      </span>
                    ) : null}
                    <div className="flex items-center justify-center gap-1.5">
                      <span className="text-base leading-none">{t.icon}</span>
                      <span className="font-pixel text-[11px] font-black truncate">
                        {ELEMENT_META[TOPIC_ELEMENT_MAP[t.id]].icon} {meta.label}
                      </span>
                    </div>
                    <div
                      className="mx-auto mt-1.5 w-10 h-1 rounded-full"
                      style={{ backgroundColor: meta.vfxColor }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Choose Quiz Format */}
          <div className="space-y-1.5">
            <span className="font-pixel text-[11px] font-black text-[#18181b]">
              {ui.streetPickModeHeader}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {/* Option A: OPEN VIBE QUIZ */}
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setQuizMode('open');
                }}
                className={`rounded-sm border-2 border-[#18181b] p-2.5 text-left cursor-pointer transition ${
                  quizMode === 'open'
                    ? 'bg-emerald-600 text-white shadow-[3px_3px_0_#18181b]'
                    : 'bg-[#ecfdf5] hover:bg-emerald-100 text-[#18181b]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-pixel text-xs font-black">
                    {ui.streetOpenModeTitle}
                  </span>
                  <span className="font-pixel text-[9px] px-1.5 py-0.5 rounded-xs bg-white/90 text-emerald-900 font-black">
                    {isVi ? 'AN TOÀN' : 'SAFE'}
                  </span>
                </div>
                <span className="font-pixel text-[10px] font-bold block mt-1 opacity-95">
                  {ui.streetOpenModeDesc}
                </span>
              </button>

              {/* Option B: RAPID TRUE / FALSE */}
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setQuizMode('true_false');
                }}
                className={`rounded-sm border-2 border-[#18181b] p-2.5 text-left cursor-pointer transition ${
                  quizMode === 'true_false'
                    ? 'bg-[#fe5f55] text-white shadow-[3px_3px_0_#18181b]'
                    : 'bg-rose-50 hover:bg-rose-100 text-[#18181b]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-pixel text-xs font-black">
                    {ui.streetTfModeTitle}
                  </span>
                  <span className="font-pixel text-[9px] px-1.5 py-0.5 rounded-xs bg-amber-300 text-[#18181b] font-black">
                    40% ×{csnLabel}
                  </span>
                </div>
                <span className="font-pixel text-[10px] font-bold block mt-1 opacity-95">
                  {ui.streetTfModeDesc}
                </span>
              </button>

              {/* Option C: 4-CHOICE FACT QUIZ */}
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setQuizMode('fact');
                }}
                className={`rounded-sm border-2 border-[#18181b] p-2.5 text-left cursor-pointer transition ${
                  quizMode === 'fact'
                    ? 'bg-purple-700 text-white shadow-[3px_3px_0_#18181b]'
                    : 'bg-purple-50 hover:bg-purple-100 text-[#18181b]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-pixel text-xs font-black">
                    {ui.streetFactModeTitle}
                  </span>
                  <span className="font-pixel text-[9px] px-1.5 py-0.5 rounded-xs bg-amber-300 text-[#18181b] font-black">
                    {isVi ? 'KHÓ + 3% MŨ!' : '30S • 3% EXP!'}
                  </span>
                </div>
                <span className="font-pixel text-[10px] font-bold block mt-1 opacity-95">
                  {ui.streetFactModeDesc}
                </span>
              </button>
            </div>

            {quizMode === 'fact' ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
                {DIFFS.map((d) => {
                  const diffLabel = getLocalizedDifficulty(d, lang).toUpperCase();
                  const u1 = getBaseChipsForDifficulty(d, 'fact');
                  const q = getCsnRatioForMode(d, 'fact');
                  const chance = getCsnBuffChancePercent(d, 'fact');
                  const active = selectedDiff === d;
                  const isSuper = d === 'super_hard';
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setSelectedDiff(d);
                      }}
                      className={`rounded-xs border-2 border-[#18181b] py-1.5 px-2 text-center cursor-pointer font-pixel text-[9px] sm:text-[10px] font-black ${
                        active
                          ? isSuper
                            ? 'bg-fuchsia-600 text-amber-200 ring-2 ring-amber-300'
                            : 'bg-amber-300 text-[#18181b]'
                          : isSuper
                            ? 'bg-fuchsia-50 text-fuchsia-950 hover:bg-fuchsia-100'
                            : 'bg-white text-slate-700 hover:bg-amber-50'
                      }`}
                    >
                      <span className="block">
                        {isSuper ? `🌌 ${diffLabel}` : diffLabel} ({u1} {cscLabel})
                      </span>
                      <span className="block text-[8px] opacity-90">
                        {isSuper
                          ? isVi
                            ? `×${q}ⁿ + 3% CẤP SỐ MŨ!`
                            : `×${q}ⁿ + 3% EXP!`
                          : chance < 100
                            ? isVi
                              ? `${chance}% tỉ lệ ×${q}ⁿ`
                              : `${chance}% ×${q}ⁿ`
                            : `100% ×${q}ⁿ CSN`}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => dealQuestionForMode(quizMode, 1)}
            className="pixel-btn font-pixel w-full py-2.5 font-black text-xs sm:text-sm bg-emerald-400 hover:bg-emerald-300 text-[#18181b] cursor-pointer"
          >
            {quizMode === 'open'
              ? ui.streetDealOpenBtn
              : quizMode === 'true_false'
                ? ui.streetDealTfBtn(30, comboStreak + 1)
                : ui.streetDealFactBtn(DIFFICULTY_META[selectedDiff].timerSec, comboStreak + 1)}
          </button>
        </div>
      ) : null}

      {/* ================= ANSWERING PHASE A: OPEN VIBE QUIZ ================= */}
      {phase === 'answering' && quizMode === 'open' && locOpenQ ? (
        <div className="pixel-panel bg-[#ecfdf5] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold gap-2">
            <span className="font-pixel px-2 py-0.5 rounded-xs border-2 border-[#18181b] bg-emerald-300 text-[#18181b] text-[10px] font-black">
              {isVi
                ? '💬 QUIZ MỞ • MỌI LỰA CHỌN ĐỀU CỘNG SM'
                : '💬 OPEN VIBE • EVERY CHOICE BOOSTS AURA'}
            </span>
            <span className="font-pixel px-2 py-0.5 rounded-xs border border-[#18181b] bg-white text-emerald-900 text-[10px] font-black">
              {isVi ? `🛡️ GIỮ CHUỖI BẬC ${comboStreak}` : `🛡️ KEEPS TIER ${comboStreak}`}
            </span>
          </div>

          <p className="text-sm sm:text-base font-extrabold text-[#18181b] leading-snug">
            {locOpenQ.prompt}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {locOpenQ.options.map((opt, idx) => {
              const isPicked = chosenOptIdx === idx;
              const locked = chosenOptIdx !== null;
              const matchesFit = equippedItems.some(
                (i) => i.primaryStyle === opt.styleTag || i.secondaryStyle === opt.styleTag
              );
              return (
                <button
                  key={`${locOpenQ.id}_${idx}`}
                  type="button"
                  disabled={locked}
                  onClick={() => submitOpenVibeAnswer(idx)}
                  className={`pixel-btn text-left p-2.5 text-xs sm:text-sm font-bold cursor-pointer transition ${
                    isPicked
                      ? 'bg-emerald-300 text-[#18181b] scale-[1.02]'
                      : locked
                        ? 'bg-white/60 opacity-60'
                        : 'bg-white hover:bg-emerald-100 text-[#18181b]'
                  }`}
                >
                  <span className="font-pixel inline-block w-5 font-black text-emerald-800">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {opt.text}
                  {matchesFit ? (
                    <span className="font-pixel ml-1.5 px-1 py-0.5 rounded-xs bg-cyan-200 border border-[#18181b] text-[8px] font-black">
                      {isVi ? '⚡HỢP ĐỒ' : '⚡FIT MATCH'}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* ================= ANSWERING PHASE B: RAPID TRUE / FALSE CARD ================= */}
      {phase === 'answering' && quizMode === 'true_false' && locTfQ ? (
        <div className="pixel-panel bg-white p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold gap-2">
            <div className="flex items-center gap-1.5">
              <span className="font-pixel px-2 py-0.5 rounded-xs border-2 border-[#18181b] bg-[#fe5f55] text-white text-[10px] font-black">
                {isVi
                  ? `⚡ THẺ ĐÚNG/SAI ${tfDealIndex}/2 • BẬC ${comboStreak + 1}`
                  : `⚡ TRUE/FALSE CARD ${tfDealIndex}/2 • TIER ${comboStreak + 1}`}
              </span>
              <span className="font-pixel hidden sm:inline-block px-2 py-0.5 rounded-xs border border-[#18181b] bg-amber-100 text-[#18181b] text-[9px] font-black">
                {cscLabel} {previewCsc} × {csnLabel} {previewCsn.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {timeLeft >= 2 ? (
                <span className="font-pixel hidden sm:inline-block px-2 py-0.5 rounded-xs border border-[#18181b] bg-[#009dff] text-white text-[9px] font-black">
                  ⚡+{Math.min(5, Math.max(1, Math.floor((timeLeft / 30) * 5.5)))}{' '}
                  {ui.streetSpeedBadge}
                </span>
              ) : null}
              <span
                className={`font-pixel px-2.5 py-0.5 rounded-xs border-2 border-[#18181b] font-black text-xs ${
                  timeLeft <= 3
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'bg-amber-200 text-[#18181b]'
                }`}
              >
                ⏱ {timeLeft}S
              </span>
            </div>
          </div>

          <div className="rounded-sm border-2 border-[#18181b] bg-[#fffbeb] p-3.5 shadow-[2px_2px_0_#18181b]">
            <p className="text-sm sm:text-base font-extrabold text-[#18181b] leading-snug">
              “{locTfQ.statement}”
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              {
                val: true,
                label: ui.streetTrueBtn,
                idleBg: 'bg-emerald-300 hover:bg-emerald-200',
              },
              {
                val: false,
                label: ui.streetFalseBtn,
                idleBg: 'bg-rose-300 hover:bg-rose-200',
              },
            ].map((btn) => {
              const locked = chosenBool !== null;
              const isAnswer = locTfQ.answer === btn.val;
              const isPicked = chosenBool === btn.val;
              const cls = !locked
                ? `${btn.idleBg} text-[#18181b]`
                : isAnswer
                  ? 'bg-emerald-400 text-[#18181b] scale-[1.03] ring-2 ring-[#18181b]'
                  : isPicked
                    ? 'bg-rose-500 text-white'
                    : 'bg-slate-100 opacity-55';
              return (
                <button
                  key={String(btn.val)}
                  type="button"
                  disabled={locked}
                  onClick={() => submitTrueFalseAnswer(btn.val)}
                  className={`pixel-btn font-pixel py-3 px-4 text-center text-xs sm:text-sm font-black cursor-pointer transition ${cls}`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* ================= ANSWERING PHASE C: 4-CHOICE FACT QUIZ ================= */}
      {phase === 'answering' && quizMode === 'fact' && locFactQ ? (
        <div className="pixel-panel bg-white p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold gap-2">
            <span className="font-pixel px-2 py-0.5 rounded-xs border-2 border-[#18181b] bg-purple-200 text-[#18181b] text-[10px] font-black">
              🎯 {locTopicMeta.buffLabel} • {getLocalizedDifficulty(selectedDiff, lang).toUpperCase()}{' '}
              ({isVi ? `BẬC ${comboStreak + 1}` : `TIER ${comboStreak + 1}`})
            </span>
            <div className="flex items-center gap-1.5">
              {timeLeft >= 2 ? (
                <span className="font-pixel hidden sm:inline-block px-2 py-0.5 rounded-xs border border-[#18181b] bg-[#009dff] text-white text-[9px] font-black">
                  ⚡+{Math.min(5, Math.max(1, Math.floor((timeLeft / 30) * 5.5)))}{' '}
                  {ui.streetSpeedBadge}
                </span>
              ) : null}
              <span
                className={`font-pixel px-2.5 py-0.5 rounded-xs border-2 border-[#18181b] font-black text-xs ${
                  timeLeft <= 4
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'bg-amber-200 text-[#18181b]'
                }`}
              >
                ⏱ {timeLeft}S
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-base font-extrabold text-[#18181b] leading-snug">
            {locFactQ.prompt}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {locFactQ.options.map((opt, idx) => {
              const isPicked = chosenOptIdx === idx;
              const isAnswer = locFactQ.correctIndex === idx;
              const locked = chosenOptIdx !== null;
              const stateClass = !locked
                ? 'bg-[#fffbeb] hover:bg-indigo-100 text-[#18181b]'
                : isAnswer
                  ? 'bg-emerald-300 text-[#18181b] scale-[1.02]'
                  : isPicked
                    ? 'bg-rose-300 text-[#18181b]'
                    : 'bg-slate-100 opacity-60';

              return (
                <button
                  key={`${locFactQ.id}_${idx}`}
                  type="button"
                  disabled={locked}
                  onClick={() => submitFactAnswer(idx)}
                  className={`pixel-btn text-left p-2.5 text-xs sm:text-sm font-bold cursor-pointer transition ${stateClass}`}
                >
                  <span className="font-pixel inline-block w-5 font-black text-indigo-800">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* ================= FEEDBACK STRIP: RECEIPT, UPGRADED ITEMS & PUSH-YOUR-LUCK CARD 2 ================= */}
      {phase === 'feedback' && lastFeedback ? (
        <div
          className={`pixel-panel p-3.5 space-y-2.5 ${
            activeTally?.exponentialTriggered
              ? 'bg-fuchsia-100'
              : activeTally?.absurdPenaltyTriggered
                ? 'bg-orange-100'
                : lastFeedback.correct
                  ? activeTally?.overdrive && finalSlam
                    ? 'bg-amber-100'
                    : 'bg-emerald-100'
                  : 'bg-pink-100'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-pixel text-xs sm:text-sm font-black text-[#18181b]">
                {activeTally?.exponentialTriggered
                  ? isVi
                    ? '🌌 NỔ HŨ 3% CẤP SỐ MŨ SIÊU KHÓ!'
                    : '🌌 3% EXPONENTIAL POWER JACKPOT!'
                  : activeTally?.absurdPenaltyTriggered
                    ? isVi
                      ? '💢 TRẢ LỜI ĐÚNG... NHƯNG BỊ TRỪ ĐIỂM VÔ LÝ!'
                      : '💢 RIGHT ANSWER... BUT UNFAIRLY FINED!'
                    : lastFeedback.isOpenMode
                      ? isVi
                        ? '💬 VIBE CỘNG NHẸ & RÈN ĐỒ!'
                        : '💬 VIBE BOOST & GEAR POLISHED!'
                      : lastFeedback.correct
                        ? activeTally?.overdrive
                          ? isVi
                            ? `🔥 CHUỖI BẬC ${comboStreak} OVERDRIVE!`
                            : `🔥 TIER ${comboStreak} OVERDRIVE!`
                          : isVi
                            ? '⚡ ĐÁP ÁN ĐÚNG & RÈN ĐỒ!'
                            : '⚡ RIGHT ANSWER & GEAR FORGED!'
                        : streakBrokeOnMiss
                          ? isVi
                            ? `💔 ĐỨT CHUỖI — NHẬN +${lastFeedback.auraDelta} SM ĐIỂM TÌNH THƯƠNG!`
                            : `💔 STREAK BROKEN — +${lastFeedback.auraDelta} PITY POINTS!`
                          : isVi
                            ? `💝 TRẢ LỜI SAI — NHẬN +${lastFeedback.auraDelta} SM ĐIỂM TÌNH THƯƠNG!`
                            : `💝 WRONG ANSWER — +${lastFeedback.auraDelta} PITY POINTS!`}
              </span>
              {lastFeedback.correct &&
              activeTally &&
              !lastFeedback.isOpenMode &&
              !activeTally.absurdPenaltyTriggered ? (
                <span className="font-pixel px-2 py-0.5 rounded-xs border border-[#18181b] bg-[#151926] text-white text-[10px] font-black">
                  <span className="text-[#38bdf8]">
                    {activeTally.finalChips} {cscLabel}
                  </span>{' '}
                  ✖{' '}
                  <span className="text-[#fe5f55]">
                    {activeTally.finalMult.toFixed(2)} {csnLabel}
                  </span>
                </span>
              ) : null}
              {activeTally && activeTally.upgradedSlots.length > 0 ? (
                <span className="font-pixel px-2 py-0.5 rounded-xs border border-[#18181b] bg-amber-300 text-[#18181b] text-[10px] font-black">
                  {isVi
                    ? `⚒️ RÈN +${activeTally.upgradedSlots.length} ĐỒ!`
                    : `⚒️ FORGED +${activeTally.upgradedSlots.length} GEAR!`}
                </span>
              ) : null}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="font-pixel text-xs font-black text-[#18181b]">
                {lastFeedback.auraDelta >= 0
                  ? `+${lastFeedback.auraDelta} ${auraUnit}`
                  : `${lastFeedback.auraDelta} ${auraUnit}`}{' '}
                • +{lastFeedback.coinsEarned}C
              </span>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setShowFunFact((v) => !v);
                }}
                className="pixel-btn font-pixel px-2 py-0.5 bg-white text-[#18181b] text-[10px] font-black cursor-pointer"
                title={isVi ? 'Xem giải thích thú vị' : 'Inspect trivia note'}
              >
                💡 ⓘ
              </button>
            </div>
          </div>

          {activeTally?.twistReasonVi || activeTally?.twistReasonEn ? (
            <p className="rounded-xs bg-white/90 border-2 border-[#18181b] px-2.5 py-1.5 text-xs font-bold text-[#18181b]">
              🎭 {isVi ? activeTally.twistReasonVi : activeTally.twistReasonEn}
            </p>
          ) : null}

          {activeTally && activeTally.steps.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {activeTally.steps.map((s) => {
                const locS = localizeTallyStep(s, lang);
                return (
                  <span
                    key={s.id}
                    className="font-pixel rounded-xs border border-[#18181b] px-1.5 py-0.5 text-[9px] font-black"
                    style={{
                      backgroundColor: s.accentColor,
                      color: s.accentColor === '#f0c040' ? '#18181b' : '#ffffff',
                    }}
                  >
                    {s.slot ? `${SLOT_SHORT_ICON[s.slot]} ` : ''}
                    {locS.badgeText}
                  </span>
                );
              })}
            </div>
          ) : null}

          {showFunFact && currentFeedbackFunFact ? (
            <p className="rounded-xs bg-white/85 border border-[#18181b] px-2.5 py-1.5 text-xs font-medium text-slate-800">
              💡 {currentFeedbackFunFact}
            </p>
          ) : null}

          {canDealSecondTfCard ? (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <button
                type="button"
                onClick={() => dealQuestionForMode('true_false', 2)}
                className="sm:col-span-8 pixel-btn font-pixel py-2.5 px-3 font-black text-xs bg-[#fe5f55] hover:bg-rose-400 text-white cursor-pointer"
              >
                {isVi
                  ? `🔥 RÚT TIẾP THẺ 2/2 (ĐẨY BẬC ${comboStreak + 1}: +${6 + comboStreak * 2} CSC × ${Math.pow(1.14, comboStreak).toFixed(2)} CSN) →`
                  : `🔥 DEAL CARD 2/2 (PUSH TIER ${comboStreak + 1}: +${6 + comboStreak * 2} CHIPS × ${Math.pow(1.14, comboStreak).toFixed(2)} MULT) →`}
              </button>
              <button
                type="button"
                onClick={handleAdvanceStop}
                className="sm:col-span-4 pixel-btn font-pixel py-2.5 px-3 font-black text-xs bg-[#18181b] hover:bg-slate-800 text-amber-300 cursor-pointer"
              >
                {isVi ? '🛡️ GIỮ CHUỖI →' : '🛡️ BANK STREAK →'}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAdvanceStop}
              className="pixel-btn font-pixel w-full py-2.5 font-black text-xs sm:text-sm bg-[#18181b] hover:bg-slate-800 text-amber-300 cursor-pointer"
            >
              {npcIndex + 1 < encounterNpcs.length
                ? ui.streetNextStopBtn(npcIndex + 2, encounterNpcs.length)
                : ui.streetEnterRunwayBtn}
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
};
