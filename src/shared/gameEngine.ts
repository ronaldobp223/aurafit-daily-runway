import {
  DEFAULT_STARTER_OUTFIT,
  FASHION_CATALOG,
  STYLE_LABELS,
  getFashionItem,
} from './fashionCatalog.ts';
import {
  DAILY_MEMOS,
  NANA_HALO_JUDGE,
  ROUND2_AMENDMENTS,
  evalMemoImpact,
  evaluateJudgeVerdict,
  getOutfitItemsTotalCost,
  pickDailyJudges,
  shouldTriggerNanaHaloCoup,
} from './judgeEngine.ts';
import { DIFFICULTY_META, QUIZ_TOPIC_META } from './quizBank.ts';
import type {
  AuraBuff,
  CharacterGender,
  ContestantRoundScore,
  DailyTheme,
  EquippedOutfit,
  FashionItem,
  InterventionAction,
  JudgeProfile,
  OpponentCloneRecord,
  OutfitEvalBreakdown,
  PracticeEditionOption,
  QuizDifficulty,
  QuizTopic,
  RunwayContestant,
  RunwayResult,
  RunwayRoundSummary,
  StreetNpc,
  StreetQuizOutcome,
  StyleTag,
} from './types.ts';

export const DAILY_LIVING_EXPENSE = 35;
export const COFFEE_FEE_COST = 15;

export const STREET_NPCS: StreetNpc[] = [
  {
    id: 'npc_barista',
    name: 'Milo the Barista',
    role: 'Neighborhood Espresso Scout',
    greeting: 'Love the silhouette! Quick quiz for an Aura boost before the show?',
    assetPath: '/assets/npcs/npc_barista.png',
    accentColor: '#f59e0b',
  },
  {
    id: 'npc_photographer',
    name: 'Zara Lens',
    role: 'Street Style Paparazzi',
    greeting: 'Hold that stride! Answer this and I will light up your outfit!',
    assetPath: '/assets/npcs/npc_photographer.png',
    accentColor: '#ec4899',
  },
  {
    id: 'npc_critic',
    name: 'Prof. Hoot',
    role: 'Runway Gatekeeper',
    greeting: 'Only sharp minds shine under stage spotlights. Ready for my question?',
    assetPath: '/assets/npcs/npc_critic.png',
    accentColor: '#6366f1',
  },
];

const ALL_STYLES: StyleTag[] = [
  'daily',
  'vintage',
  'hiphop',
  'elegant',
  'avant_garde',
  'cyber',
  'y2k',
  'cozy',
];

type ThemePreset = {
  title: string;
  subtitle: string;
  targetStyles: [StyleTag, StyleTag];
};

const THEME_PRESETS: ThemePreset[] = [
  {
    title: '90s Retro Street Gala',
    subtitle: 'Blend throwback nostalgia with crisp street swagger.',
    targetStyles: ['vintage', 'hiphop'],
  },
  {
    title: 'Neon Cyber Idol',
    subtitle: 'Futuristic circuits meet bright stage pop.',
    targetStyles: ['cyber', 'y2k'],
  },
  {
    title: 'Cozy Sunday Avant-Garde',
    subtitle: 'Soft comfort twisted into bold museum silhouettes.',
    targetStyles: ['cozy', 'avant_garde'],
  },
  {
    title: 'Midnight Couture Pulse',
    subtitle: 'Velvet luxury charged with electric street aura.',
    targetStyles: ['elegant', 'hiphop'],
  },
  {
    title: 'Everyday Chic Eccentric',
    subtitle: 'Make daily basics look weirdly unforgettable.',
    targetStyles: ['daily', 'avant_garde'],
  },
  {
    title: 'Starlight Vintage Ball',
    subtitle: 'Timeless silhouettes glowing under Y2K flashbulbs.',
    targetStyles: ['elegant', 'y2k'],
  },
  {
    title: 'Coffeehouse Indie Poet',
    subtitle: 'Earth-tone knits, spectacles, and espresso warmth.',
    targetStyles: ['cozy', 'vintage'],
  },
  {
    title: 'Cyberpunk Subway Circuit',
    subtitle: 'Tactical hardware and bold beat-drop streetwear.',
    targetStyles: ['cyber', 'hiphop'],
  },
  {
    title: 'Gallery Opening Chaos',
    subtitle: 'Silk couture collided with sculptural avant-garde.',
    targetStyles: ['avant_garde', 'elegant'],
  },
  {
    title: 'Weekend Market Pop',
    subtitle: 'Clean daily essentials brightened with pastel cottage charm.',
    targetStyles: ['daily', 'cozy'],
  },
  {
    title: 'Meme Museum Gala',
    subtitle: 'Duct-taped bananas, Deal-With-It shades, and viral runway chaos.',
    targetStyles: ['avant_garde', 'y2k'],
  },
  {
    title: 'Esports Worlds Afterparty',
    subtitle: 'Championship pro jackets colliding with midnight streetwear.',
    targetStyles: ['cyber', 'hiphop'],
  },
  {
    title: 'Heritage Night Market',
    subtitle: 'Peacock floral classics paired with breezy boba-walk comfort.',
    targetStyles: ['vintage', 'daily'],
  },
  {
    title: '3AM Convenience Store Core',
    subtitle: 'Slides with socks, oversized puffers, and zero-effort aura.',
    targetStyles: ['cozy', 'hiphop'],
  },
];

export const PRACTICE_EDITION_OPTIONS: PracticeEditionOption[] = THEME_PRESETS.map((p, index) => ({
  index,
  title: p.title,
  subtitle: p.subtitle,
  targetStyles: p.targetStyles,
}));

export const getUtcDateKey = (now = new Date()): string => now.toISOString().slice(0, 10);

export const hashString = (input: string): number => {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

export const getDailyThemeForDate = (dateKey: string): DailyTheme => {
  const seed = hashString(`aurafit:${dateKey}`);
  const preset = THEME_PRESETS[seed % THEME_PRESETS.length]!;
  const { secretVacantR3, judges } = pickDailyJudges(seed);

  const luckyStyle = ALL_STYLES[(seed + 3) % ALL_STYLES.length]!;
  const cursedIdx = (seed + 5) % ALL_STYLES.length;
  const cursedStyle =
    ALL_STYLES[cursedIdx] === luckyStyle
      ? ALL_STYLES[(cursedIdx + 1) % ALL_STYLES.length]!
      : ALL_STYLES[cursedIdx]!;
  const regexKeywordStyle = preset.targetStyles[seed % 2]!;
  const stage1Memo = DAILY_MEMOS[seed % DAILY_MEMOS.length]!;
  const round2Amendment = ROUND2_AMENDMENTS[(seed >> 2) % ROUND2_AMENDMENTS.length]!;

  const baseEpoch = Date.UTC(2026, 11, 6);
  const parts = dateKey.split('-').map(Number);
  const currentEpoch = Date.UTC(parts[0] ?? 2026, (parts[1] ?? 12) - 1, parts[2] ?? 6);
  const editionNumber = Math.max(1, Math.floor((currentEpoch - baseEpoch) / 86400000) + 1);

  return {
    dateKey,
    editionNumber,
    title: preset.title,
    subtitle: preset.subtitle,
    targetStyles: preset.targetStyles,
    luckyStyle,
    cursedStyle,
    regexKeywordStyle,
    stage1Memo,
    round2Amendment,
    secretVacantR3,
    judges,
  };
};

export const getPracticeThemeByIndex = (index: number): DailyTheme => {
  const safeIdx = ((Math.trunc(index) % THEME_PRESETS.length) + THEME_PRESETS.length) % THEME_PRESETS.length;
  const preset = THEME_PRESETS[safeIdx]!;
  const seed = hashString(`aurafit:practice:${safeIdx}:${preset.title}`);
  const { secretVacantR3, judges } = pickDailyJudges(seed);

  const luckyStyle = ALL_STYLES[(seed + 3) % ALL_STYLES.length]!;
  const cursedIdx = (seed + 5) % ALL_STYLES.length;
  const cursedStyle =
    ALL_STYLES[cursedIdx] === luckyStyle
      ? ALL_STYLES[(cursedIdx + 1) % ALL_STYLES.length]!
      : ALL_STYLES[cursedIdx]!;
  const regexKeywordStyle = preset.targetStyles[seed % 2]!;
  const stage1Memo = DAILY_MEMOS[safeIdx % DAILY_MEMOS.length]!;
  const round2Amendment = ROUND2_AMENDMENTS[safeIdx % ROUND2_AMENDMENTS.length]!;

  return {
    dateKey: `practice-${safeIdx + 1}`,
    editionNumber: 101 + safeIdx,
    title: preset.title,
    subtitle: preset.subtitle,
    targetStyles: preset.targetStyles,
    luckyStyle,
    cursedStyle,
    regexKeywordStyle,
    stage1Memo,
    round2Amendment,
    secretVacantR3,
    judges,
  };
};

export const getEquippedItems = (equipped: EquippedOutfit): FashionItem[] => {
  const slots = [equipped.head, equipped.top, equipped.bottom, equipped.shoes, equipped.accessory];
  const resolved: FashionItem[] = [];
  for (const id of slots) {
    const item = getFashionItem(id);
    if (item) resolved.push(item);
  }
  return resolved;
};

export const evaluateOutfitStats = (
  equipped: EquippedOutfit,
  dailyTheme: DailyTheme,
  buffs: AuraBuff[] = [],
  hardCorrectCount = 0
): OutfitEvalBreakdown => {
  const items = getEquippedItems(equipped);
  const styleCounts = new Map<StyleTag, number>();
  const distinctStyles = new Set<StyleTag>();
  let baseOutfitScore = 0;
  let themeMatchScore = 0;
  let traitBonusScore = 0;
  const activeTraitNotes: string[] = [];

  for (const item of items) {
    baseOutfitScore += item.baseScore;
    styleCounts.set(item.primaryStyle, (styleCounts.get(item.primaryStyle) ?? 0) + 1);
    distinctStyles.add(item.primaryStyle);
    if (item.secondaryStyle) {
      distinctStyles.add(item.secondaryStyle);
    }

    if (dailyTheme.targetStyles.includes(item.primaryStyle)) {
      themeMatchScore += 10;
    } else if (item.secondaryStyle && dailyTheme.targetStyles.includes(item.secondaryStyle)) {
      themeMatchScore += 5;
    }

    if (item.traitType === 'base_boost') {
      traitBonusScore += 12;
      activeTraitNotes.push(`${item.name}: +12 Base`);
    } else if (item.traitType === 'tech_synergy' && buffs.some((b) => b.topic === 'science')) {
      traitBonusScore += 18;
      activeTraitNotes.push(`${item.name}: +18 Science Synergy`);
    } else if (
      item.traitType === 'crowd_pop' &&
      buffs.some((b) => b.topic === 'pop' || b.topic === 'language')
    ) {
      traitBonusScore += 14;
      activeTraitNotes.push(`${item.name}: +14 Crowd Pop`);
    } else if (
      item.traitType === 'wildcard_spike' &&
      (distinctStyles.size >= 3 || hardCorrectCount > 0)
    ) {
      traitBonusScore += 16;
      activeTraitNotes.push(`${item.name}: +16 Oddball Spike`);
    }
  }

  let dominantStyle: StyleTag | null = null;
  let maxCount = 0;
  for (const [tag, count] of styleCounts.entries()) {
    if (count > maxCount) {
      maxCount = count;
      dominantStyle = tag;
    }
  }

  const hasFullSetBonus = maxCount >= 3 && dominantStyle !== null;
  let setBonusScore = hasFullSetBonus ? 24 + (maxCount - 3) * 8 : 0;

  if (hasFullSetBonus && buffs.some((b) => b.id === 'iconic')) {
    setBonusScore = Math.round(setBonusScore * 1.5);
    activeTraitNotes.push('Fashion Buff: 1.5x Set Synergy');
  }

  return {
    baseOutfitScore,
    themeMatchScore,
    setBonusScore,
    dominantStyle,
    hasFullSetBonus,
    traitBonusScore,
    activeTraitNotes,
    totalOutfitCost: getOutfitItemsTotalCost(equipped),
  };
};

export const applyQuizOutcome = (
  currentAura: number,
  currentBuffs: AuraBuff[],
  equipped: EquippedOutfit,
  topic: QuizTopic,
  difficulty: QuizDifficulty,
  isCorrect: boolean
): {
  nextAura: number;
  auraDelta: number;
  coinsEarned: number;
  grantedBuff: AuraBuff | null;
  nextBuffs: AuraBuff[];
} => {
  const diffMeta = DIFFICULTY_META[difficulty];
  const topicMeta = QUIZ_TOPIC_META[topic];
  const items = getEquippedItems(equipped);

  const hasCalmFocus = items.some((i) => i.traitType === 'safe_step');
  const auraAmpCount = items.filter((i) => i.traitType === 'aura_amp').length;
  const coinSaverCount = items.filter((i) => i.traitType === 'coin_saver').length;

  if (!isCorrect) {
    const penalty =
      hasCalmFocus && diffMeta.auraLose > 0
        ? Math.max(0, diffMeta.auraLose - 5)
        : diffMeta.auraLose;
    const nextAura = Math.max(0, currentAura - penalty);
    return {
      nextAura,
      auraDelta: -penalty,
      coinsEarned: 0,
      grantedBuff: null,
      nextBuffs: currentBuffs,
    };
  }

  const multiplier = 1 + auraAmpCount * 0.1;
  const auraGain = Math.round(diffMeta.auraWin * multiplier);
  const coinsEarned = diffMeta.coinsWin + coinSaverCount * 5;
  const level: 1 | 2 | 3 = difficulty === 'hard' ? 3 : difficulty === 'medium' ? 2 : 1;

  const grantedBuff: AuraBuff = {
    id: topicMeta.buffId,
    topic,
    label: topicMeta.buffLabel,
    level,
    vfxColor: topicMeta.vfxColor,
    boostedStyles: topicMeta.boostedStyles,
  };

  const existingIndex = currentBuffs.findIndex((b) => b.id === grantedBuff.id);
  const nextBuffs = [...currentBuffs];
  if (existingIndex >= 0) {
    const existing = nextBuffs[existingIndex]!;
    nextBuffs[existingIndex] = {
      ...grantedBuff,
      level: Math.max(existing.level, level) as 1 | 2 | 3,
    };
  } else {
    nextBuffs.push(grantedBuff);
  }

  return {
    nextAura: currentAura + auraGain,
    auraDelta: auraGain,
    coinsEarned,
    grantedBuff,
    nextBuffs,
  };
};

const NPC_RIVAL_PRESETS: Array<{
  name: string;
  tierLabel: string;
  equipped: EquippedOutfit;
  auraPoints: number;
  buffTopics: QuizTopic[];
  hardCorrectCount: number;
}> = [
  {
    name: 'Nora Novice',
    tierLabel: 'Tier 1 Rookie',
    equipped: DEFAULT_STARTER_OUTFIT,
    auraPoints: 15,
    buffTopics: ['lifestyle'],
    hardCorrectCount: 0,
  },
  {
    name: 'Sammy Thrift',
    tierLabel: 'Tier 2 Casual',
    equipped: {
      head: 'head_daily_messy',
      top: 'top_cozy_cardigan',
      bottom: 'bot_cozy_shorts',
      shoes: 'shoes_daily_sneakers',
      accessory: 'acc_daily_tote',
    },
    auraPoints: 30,
    buffTopics: ['lifestyle', 'animals'],
    hardCorrectCount: 0,
  },
  {
    name: 'DJ Trix',
    tierLabel: 'Tier 3 Street',
    equipped: {
      head: 'head_hiphop_cap',
      top: 'top_hiphop_hoodie',
      bottom: 'bot_daily_jeans',
      shoes: 'shoes_hiphop_chunky',
      accessory: 'acc_hiphop_shades',
    },
    auraPoints: 45,
    buffTopics: ['language', 'pop'],
    hardCorrectCount: 0,
  },
  {
    name: 'Clara Sepia',
    tierLabel: 'Tier 4 Vintage',
    equipped: {
      head: 'head_vintage_beret',
      top: 'top_vintage_jacket',
      bottom: 'bot_vintage_flare',
      shoes: 'shoes_vintage_oxford',
      accessory: 'acc_vintage_glasses',
    },
    auraPoints: 50,
    buffTopics: ['culture'],
    hardCorrectCount: 1,
  },
  {
    name: 'Mina Star',
    tierLabel: 'Tier 5 Idol',
    equipped: {
      head: 'head_y2k_cat_phones',
      top: 'top_hiphop_hoodie',
      bottom: 'bot_y2k_skirt',
      shoes: 'shoes_hiphop_chunky',
      accessory: 'acc_y2k_wings',
    },
    auraPoints: 65,
    buffTopics: ['pop', 'language'],
    hardCorrectCount: 1,
  },
  {
    name: 'Hex Circuit',
    tierLabel: 'Tier 6 Cyber',
    equipped: {
      head: 'head_y2k_cat_phones',
      top: 'top_cyber_vest',
      bottom: 'bot_hiphop_cargo',
      shoes: 'shoes_cyber_boots',
      accessory: 'acc_cyber_visor',
    },
    auraPoints: 75,
    buffTopics: ['science', 'language'],
    hardCorrectCount: 1,
  },
  {
    name: 'Lady Aurelia',
    tierLabel: 'Tier 7 Gala',
    equipped: {
      head: 'head_elegant_pearl',
      top: 'top_elegant_velvet',
      bottom: 'bot_elegant_silk',
      shoes: 'shoes_elegant_crystal',
      accessory: 'acc_vintage_glasses',
    },
    auraPoints: 80,
    buffTopics: ['culture', 'fashion'],
    hardCorrectCount: 1,
  },
  {
    name: 'Pixel Oddball',
    tierLabel: 'Tier 8 Oddity',
    equipped: {
      head: 'head_odd_mushroom',
      top: 'top_odd_asymmetric',
      bottom: 'bot_odd_prism',
      shoes: 'shoes_odd_springs',
      accessory: 'acc_y2k_wings',
    },
    auraPoints: 90,
    buffTopics: ['animals', 'fashion'],
    hardCorrectCount: 2,
  },
  {
    name: 'Vesper Luxe',
    tierLabel: 'Tier 9 Elite',
    equipped: {
      head: 'head_elegant_pearl',
      top: 'top_elegant_velvet',
      bottom: 'bot_elegant_silk',
      shoes: 'shoes_elegant_crystal',
      accessory: 'acc_elegant_clutch',
    },
    auraPoints: 105,
    buffTopics: ['culture', 'pop', 'fashion'],
    hardCorrectCount: 2,
  },
  {
    name: 'Nova Supreme',
    tierLabel: 'Tier 10 Boss',
    equipped: {
      head: 'head_odd_mushroom',
      top: 'top_cyber_vest',
      bottom: 'bot_odd_prism',
      shoes: 'shoes_cyber_boots',
      accessory: 'acc_cyber_visor',
    },
    auraPoints: 120,
    buffTopics: ['science', 'animals', 'fashion'],
    hardCorrectCount: 2,
  },
];

export const buildRunwayOpponents = (
  clones: OpponentCloneRecord[],
  excludeUsername?: string
): RunwayContestant[] => {
  const usableClones = clones
    .filter((c) => !excludeUsername || c.username.toLowerCase() !== excludeUsername.toLowerCase())
    .slice(0, 4);

  const cloneContestants: RunwayContestant[] = usableClones.map((c, idx) => ({
    id: `clone_${idx}_${c.username}`,
    name: `u/${c.username}`,
    gender: c.gender ?? 'female',
    isPlayer: false,
    isRedditClone: true,
    tierLabel: 'Reddit Challenger',
    equipped: c.equipped,
    auraPoints: c.auraPoints,
    buffs: c.buffs,
    hardCorrectCount: c.hardCorrectCount,
    hardAttemptCount: c.hardAttemptCount ?? c.hardCorrectCount,
    easyOnlyCount: 0,
    wrongQuizCount: c.wrongQuizCount ?? 0,
  }));

  const neededNpcs = 10 - cloneContestants.length;
  const npcSlice = NPC_RIVAL_PRESETS.slice(0, neededNpcs).map((preset, idx) => ({
    id: `npc_rival_${idx}`,
    name: preset.name,
    gender: idx % 2 === 0 ? ('female' as const) : ('male' as const),
    isPlayer: false,
    isRedditClone: false,
    tierLabel: preset.tierLabel,
    equipped: preset.equipped,
    auraPoints: preset.auraPoints,
    buffs: preset.buffTopics.map((topic) => {
      const m = QUIZ_TOPIC_META[topic];
      return {
        id: m.buffId,
        topic,
        label: m.buffLabel,
        level: 2 as const,
        vfxColor: m.vfxColor,
        boostedStyles: m.boostedStyles,
      };
    }),
    hardCorrectCount: preset.hardCorrectCount,
    hardAttemptCount: preset.hardCorrectCount,
    easyOnlyCount: preset.hardCorrectCount === 0 ? 2 : 0,
    wrongQuizCount: idx % 3 === 0 ? 1 : 0,
  }));

  return [...npcSlice, ...cloneContestants];
};

export const simulateRunwayContest = (params: {
  playerUsername: string;
  playerGender?: CharacterGender;
  equipped: EquippedOutfit;
  quizOutcomes: StreetQuizOutcome[];
  opponents: RunwayContestant[];
  dailyTheme: DailyTheme;
  unlockedItemIds: string[];
  currentCoins: number;
  intervention?: InterventionAction;
}): RunwayResult => {
  let auraPoints = 0;
  let streetCoins = 0;
  let buffs: AuraBuff[] = [];
  let hardCorrectCount = 0;
  let hardAttemptCount = 0;
  let easyOnlyCount = 0;
  let wrongQuizCount = 0;

  for (const outcome of params.quizOutcomes) {
    const applied = applyQuizOutcome(
      auraPoints,
      buffs,
      params.equipped,
      outcome.topic,
      outcome.difficulty,
      outcome.correct
    );
    auraPoints = applied.nextAura;
    buffs = applied.nextBuffs;
    streetCoins += applied.coinsEarned;
    if (outcome.difficulty === 'hard') hardAttemptCount += 1;
    if (outcome.difficulty === 'easy') easyOnlyCount += 1;
    if (outcome.correct && outcome.difficulty === 'hard') hardCorrectCount += 1;
    if (!outcome.correct) wrongQuizCount += 1;
  }

  // Only allow Coffee Fee (-15c) if player can afford it from currentCoins + streetCoins
  const requestedIntervention = params.intervention ?? 'none';
  const effectiveIntervention: InterventionAction =
    requestedIntervention === 'coffee_fee' && params.currentCoins + streetCoins < COFFEE_FEE_COST
      ? 'none'
      : requestedIntervention;

  const bribeCostCoins = effectiveIntervention === 'coffee_fee' ? COFFEE_FEE_COST : 0;
  const blameAuraDrain = effectiveIntervention === 'blame_opponent' ? 15 : 0;

  const playerContestant: RunwayContestant = {
    id: 'player',
    name: params.playerUsername === 'anonymous' ? 'You' : `u/${params.playerUsername}`,
    gender: params.playerGender ?? 'female',
    isPlayer: true,
    isRedditClone: false,
    tierLabel: 'Your Look',
    equipped: params.equipped,
    auraPoints: Math.max(0, auraPoints - blameAuraDrain),
    buffs,
    hardCorrectCount,
    hardAttemptCount,
    easyOnlyCount,
    wrongQuizCount,
  };

  let activePool: RunwayContestant[] = [playerContestant, ...params.opponents.slice(0, 10)];
  const cumulativeById = new Map<string, number>();
  const priorRankById = new Map<string, number>();
  const penaltySumById = new Map<string, number>();
  let totalBribeRefundCoins = 0;
  let playerExtraAuraDelta = 0;

  const scoreOneRound = (
    roundNumber: 1 | 2 | 3,
    roundName: string,
    judge: JudgeProfile,
    keepCount: number
  ): RunwayRoundSummary => {
    const scored: ContestantRoundScore[] = activePool.map((c, idx) => {
      const items = getEquippedItems(c.equipped);
      const breakdown = evaluateOutfitStats(
        c.equipped,
        params.dailyTheme,
        c.buffs,
        c.hardCorrectCount
      );
      const buffIds = new Set(c.buffs.map((b) => b.id));
      const adjacent = activePool[(idx + 1) % activePool.length]?.equipped ?? null;

      const verdict = evaluateJudgeVerdict({
        contestant: c,
        judge,
        roundNumber,
        dailyTheme: params.dailyTheme,
        breakdown,
        items,
        priorRankInPrevRound: priorRankById.get(c.id) ?? null,
        adjacentRivalEquipped: adjacent,
        intervention: c.isPlayer ? effectiveIntervention : 'none',
        accumulatedPenaltyBeforeR3: penaltySumById.get(c.id) ?? 0,
        spentBribeCoins: c.isPlayer && bribeCostCoins > 0,
      });

      if (verdict.judgeDelta < 0) {
        penaltySumById.set(c.id, (penaltySumById.get(c.id) ?? 0) + verdict.judgeDelta);
      }
      if (c.isPlayer) {
        totalBribeRefundCoins += verdict.bribeRefundCoins;
        playerExtraAuraDelta += verdict.auraDelta;
      }

      const memoRes =
        roundNumber === 1
          ? evalMemoImpact(
              params.dailyTheme.stage1Memo,
              c.equipped,
              items,
              buffIds,
              c.hardCorrectCount
            )
          : roundNumber === 2
            ? evalMemoImpact(
                params.dailyTheme.round2Amendment,
                c.equipped,
                items,
                buffIds,
                c.hardCorrectCount
              )
            : { delta: 0, note: null };

      let buffScore = 0;
      for (const buff of c.buffs) {
        const matchingItems = items.filter((i) => buff.boostedStyles.includes(i.primaryStyle)).length;
        buffScore += buff.level * 4 + matchingItems * buff.level * 3;
      }

      let baseRound: number;
      if (roundNumber === 1) {
        baseRound =
          breakdown.baseOutfitScore +
          breakdown.themeMatchScore +
          Math.round(breakdown.setBonusScore * 0.7) +
          Math.round(c.auraPoints * 0.35);
      } else if (roundNumber === 2) {
        baseRound =
          Math.round(breakdown.baseOutfitScore * 0.45) +
          buffScore +
          breakdown.traitBonusScore;
      } else {
        const finaleItems = items.filter((i) => i.traitType === 'finale_ramp').length * 10;
        baseRound =
          breakdown.baseOutfitScore +
          breakdown.themeMatchScore +
          breakdown.setBonusScore +
          breakdown.traitBonusScore +
          Math.max(0, c.auraPoints + (c.isPlayer ? playerExtraAuraDelta : 0)) +
          buffScore +
          finaleItems;
      }

      const roundScore = Math.max(0, baseRound + verdict.judgeDelta + memoRes.delta);
      const prev = cumulativeById.get(c.id) ?? 0;
      const cumulative = roundNumber === 3 ? roundScore : prev + roundScore;
      cumulativeById.set(c.id, cumulative);

      return {
        contestantId: c.id,
        name: c.name,
        isPlayer: c.isPlayer,
        isRedditClone: c.isRedditClone,
        tierLabel: c.tierLabel,
        roundScore,
        judgeDelta: verdict.judgeDelta + memoRes.delta,
        cumulativeScore: cumulative,
        eliminated: false,
        stamp: verdict.stamp,
        verdictLine: memoRes.note ? `${verdict.verdictLine} [${memoRes.note}]` : verdict.verdictLine,
      };
    });

    scored.sort((a, b) => b.cumulativeScore - a.cumulativeScore);
    const standings = scored.map((entry, idx) => {
      priorRankById.set(entry.contestantId, idx + 1);
      return {
        ...entry,
        eliminated: idx >= keepCount,
      };
    });

    const survivors = new Set(standings.slice(0, keepCount).map((s) => s.contestantId));
    const remainingBefore = activePool.length;
    activePool = activePool.filter((c) => survivors.has(c.id));

    return {
      roundNumber,
      roundName,
      judge,
      remainingBefore,
      remainingAfter: activePool.length,
      standings,
    };
  };

  const r1 = scoreOneRound(
    1,
    'Round 1: Permit Check (11 → 7)',
    params.dailyTheme.judges[0],
    7
  );
  const r2 = scoreOneRound(
    2,
    'Round 2: Judge Twist (7 → 3)',
    params.dailyTheme.judges[1],
    3
  );

  // Check Secret Judge #10: Nana Halo Coup!
  const playerCost = getOutfitItemsTotalCost(params.equipped);
  const playerPenaltySum = penaltySumById.get('player') ?? 0;
  const dateSeed = hashString(`nana:${params.dailyTheme.dateKey}:${params.playerUsername}`);
  const nanaTriggers = shouldTriggerNanaHaloCoup({
    secretVacantR3: params.dailyTheme.secretVacantR3,
    accumulatedPenaltyBeforeR3: playerPenaltySum,
    totalOutfitCost: playerCost,
    hardCorrectCount,
    dateSeed,
  });

  // If Nana Halo launches a Merciful Coup while player was eliminated in R2 solely from fines, pull player back into R3!
  if (nanaTriggers && !activePool.some((c) => c.isPlayer)) {
    activePool = [playerContestant, ...activePool.slice(0, 2)];
  }

  const r3Judge = nanaTriggers ? NANA_HALO_JUDGE : params.dailyTheme.judges[2];
  const r3 = scoreOneRound(3, 'Round 3: Grand Finale (3 → 1)', r3Judge, 1);

  let finalRank = 11;
  const r3Idx = r3.standings.findIndex((s) => s.isPlayer);
  const r2Idx = r2.standings.findIndex((s) => s.isPlayer);
  const r1Idx = r1.standings.findIndex((s) => s.isPlayer);
  if (r3Idx >= 0) finalRank = r3Idx + 1;
  else if (r2Idx >= 0) finalRank = r2Idx + 1;
  else if (r1Idx >= 0) finalRank = r1Idx + 1;

  const playerR3 = r3.standings.find((s) => s.isPlayer);
  const playerR2 = r2.standings.find((s) => s.isPlayer);
  const playerR1 = r1.standings.find((s) => s.isPlayer);
  const totalScore =
    playerR3?.cumulativeScore ?? playerR2?.cumulativeScore ?? playerR1?.cumulativeScore ?? 0;

  let prizeCoins = 15;
  if (finalRank === 1) prizeCoins = 180;
  else if (finalRank <= 3) prizeCoins = 100;
  else if (finalRank <= 7) prizeCoins = 45;

  const equippedItems = getEquippedItems(params.equipped);
  const coinSaverDiscount = equippedItems.some((i) => i.traitType === 'coin_saver') ? 10 : 0;
  const livingExpense = Math.max(15, DAILY_LIVING_EXPENSE - coinSaverDiscount);

  let droppedItem: FashionItem | null = null;
  const lockedItems = FASHION_CATALOG.filter((item) => !params.unlockedItemIds.includes(item.id));
  if (lockedItems.length > 0 && finalRank <= 3) {
    const preferredRarity = finalRank === 1 ? 'rare' : 'common';
    const matchingPool = lockedItems.filter((i) => i.rarity === preferredRarity);
    const pool = matchingPool.length > 0 ? matchingPool : lockedItems;
    const pickIdx = (totalScore + params.dailyTheme.editionNumber) % pool.length;
    droppedItem = pool[pickIdx] ?? null;
  }

  const rawNet =
    streetCoins + prizeCoins + totalBribeRefundCoins - bribeCostCoins - livingExpense;
  const nextCoins = Math.max(0, params.currentCoins + rawNet);
  const netCoinsChange = nextCoins - params.currentCoins;

  const outfitBreakdown = evaluateOutfitStats(
    params.equipped,
    params.dailyTheme,
    buffs,
    hardCorrectCount
  );
  const finalAura = Math.max(0, auraPoints - blameAuraDrain + playerExtraAuraDelta);

  const flairUnlocked =
    nanaTriggers && finalRank <= 3
      ? '✨ Blessed by Nana Halo'
      : finalRank === 1
        ? `👑 #${params.dailyTheme.editionNumber} Runway Champion`
        : null;

  const fitNames = equippedItems.map((i) => i.name).join(' + ');
  const buffNames = buffs.map((b) => b.label).join(', ') || 'None';
  const verdictBullets = [
    playerR1
      ? `• ${r1.judge.name} [${playerR1.judgeDelta >= 0 ? `+${playerR1.judgeDelta}` : playerR1.judgeDelta}]: "${playerR1.verdictLine}" (${playerR1.stamp})`
      : null,
    playerR2
      ? `• ${r2.judge.name} [${playerR2.judgeDelta >= 0 ? `+${playerR2.judgeDelta}` : playerR2.judgeDelta}]: "${playerR2.verdictLine}" (${playerR2.stamp})`
      : null,
    playerR3
      ? `• ${r3.judge.name}${r3.judge.isSecret ? ' (SECRET!)' : ''} [${playerR3.judgeDelta >= 0 ? `+${playerR3.judgeDelta}` : playerR3.judgeDelta}]: "${playerR3.verdictLine}" (${playerR3.stamp})`
      : null,
  ]
    .filter(Boolean)
    .join('\n');

  const styleName = outfitBreakdown.dominantStyle
    ? STYLE_LABELS[outfitBreakdown.dominantStyle].name
    : 'Eclectic Mix';
  const shareText = [
    `⚖️ AURAFIT RUNWAY COURT TRANSCRIPT — #${params.dailyTheme.editionNumber} (${params.dailyTheme.title})`,
    `👤 ${playerContestant.name} | 🏆 Rank: #${finalRank}/11 (${totalScore} Pts) | ✨ ${flairUnlocked ?? styleName}`,
    `👗 Fit: ${fitNames}`,
    `⚡ Quiz Aura: +${finalAura} (${buffNames})`,
    verdictBullets,
  ].join('\n');

  return {
    finalRank,
    totalContestants: 11,
    totalScore,
    outfitBreakdown,
    auraScore: finalAura,
    intervention: effectiveIntervention,
    nanaHaloTriggered: nanaTriggers,
    flairUnlocked,
    rounds: [r1, r2, r3],
    prizeCoins,
    streetCoins,
    bribeCostCoins,
    bribeRefundCoins: totalBribeRefundCoins,
    livingExpense,
    netCoinsChange,
    droppedItem,
    shareText,
  };
};
