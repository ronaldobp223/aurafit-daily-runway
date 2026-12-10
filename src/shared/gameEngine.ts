import {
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
  GarmentElement,
  GarmentUpgradeEvent,
  InterventionAction,
  ItemSlot,
  JudgeProfile,
  JudgeSeatVerdict,
  MysteryChestReward,
  MysteryChestTier,
  OpponentCloneRecord,
  OutfitEvalBreakdown,
  OutfitSlotElements,
  OutfitUpgradeLevels,
  PracticeEditionOption,
  QuizDifficulty,
  QuizFormatMode,
  QuizTallyBreakdown,
  QuizTallyStep,
  QuizTopic,
  RunwayContestant,
  RunwayResult,
  RunwayRoundSummary,
  StreetNpc,
  StreetQuizOutcome,
  StyleTag,
} from './types.ts';

export const DAILY_LIVING_EXPENSE = 20;
export const COFFEE_FEE_COST = 15;
export const STARTING_PLAYER_COINS = 80;

export const STREET_NPCS: StreetNpc[] = [
  {
    id: 'npc_barista',
    name: 'Milo the Barista',
    role: 'Neighborhood Espresso Scout',
    greeting: 'Love the silhouette! Quick café & street-slang check for an Aura boost?',
    assetPath: '/assets/npcs/npc_barista.png',
    animStripPath: '/assets/npcs/anim/npc_barista_strip.png',
    accentColor: '#f59e0b',
    specialtyTopics: ['lifestyle', 'language'],
  },
  {
    id: 'npc_photographer',
    name: 'Zara Lens',
    role: 'Street Style Paparazzi',
    greeting: 'Hold that stride! Nail my fashion & pop-culture lens test for stage glow!',
    assetPath: '/assets/npcs/npc_photographer.png',
    animStripPath: '/assets/npcs/anim/npc_photographer_strip.png',
    accentColor: '#ec4899',
    specialtyTopics: ['fashion', 'pop'],
  },
  {
    id: 'npc_critic',
    name: 'Prof. Hoot',
    role: 'Runway Scholar & Archivist',
    greeting: 'Only sharp minds master Science & World Heritage. Ready for my glowing tome?',
    assetPath: '/assets/npcs/npc_critic.png',
    animStripPath: '/assets/npcs/anim/npc_critic_strip.png',
    accentColor: '#6366f1',
    specialtyTopics: ['science', 'culture'],
  },
  {
    id: 'npc_beggar',
    name: 'Old Beggar Ba',
    role: 'Wandering Sidewalk Sage & Folklorist',
    greeting:
      'Heh heh... Fine threads, youngster! Let us see if your Culture & Street Proverbs match your coat!',
    assetPath: '/assets/npcs/npc_beggar.png',
    animStripPath: '/assets/npcs/anim/npc_beggar_strip.png',
    accentColor: '#d97706',
    specialtyTopics: ['culture', 'language'],
  },
  {
    id: 'npc_billionaire',
    name: 'Tycoon Boss Phat',
    role: 'Big-Bellied Mogul & Haute-Couture Investor',
    greeting:
      'Hahaha! My seconds cost solid gold! Impress me in Luxury Fashion or Tech Math and I might invest!',
    assetPath: '/assets/npcs/npc_billionaire.png',
    animStripPath: '/assets/npcs/anim/npc_billionaire_strip.png',
    accentColor: '#eab308',
    specialtyTopics: ['fashion', 'science'],
  },
  {
    id: 'npc_single_mom',
    name: 'Single Mom Mai & Baby Bo',
    role: 'Multitasking Super-Mom & Nature Lover',
    greeting:
      'Shh, Baby Bo is waving at you! Care for a quick chat on Daily Family Life or Cute Animals?',
    assetPath: '/assets/npcs/npc_single_mom.png',
    animStripPath: '/assets/npcs/anim/npc_single_mom_strip.png',
    accentColor: '#f43f5e',
    specialtyTopics: ['lifestyle', 'animals'],
  },
];

/**
 * Picks 3 distinct Street NPCs encountered naturally along a single street stroll
 * out of the 6 personalities (guaranteeing at least 2 of the newest personalities appear frequently!).
 */
export const pickStreetEncounterNpcs = (seed: number): [StreetNpc, StreetNpc, StreetNpc] => {
  const pool = [...STREET_NPCS];
  let state = (Math.abs(Math.trunc(seed)) + 1) >>> 0;
  for (let i = pool.length - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = pool[i]!;
    pool[i] = pool[j]!;
    pool[j] = tmp;
  }
  return [pool[0]!, pool[1]!, pool[2]!];
};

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
  const { secretVacantR3, judges, roundPanels } = pickDailyJudges(seed);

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
    roundPanels,
  };
};

export const getPracticeThemeByIndex = (index: number): DailyTheme => {
  const safeIdx = ((Math.trunc(index) % THEME_PRESETS.length) + THEME_PRESETS.length) % THEME_PRESETS.length;
  const preset = THEME_PRESETS[safeIdx]!;
  const seed = hashString(`aurafit:practice:${safeIdx}:${preset.title}`);
  const { secretVacantR3, judges, roundPanels } = pickDailyJudges(seed);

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
    roundPanels,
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
      const boost = item.rarity === 'rare' ? 15 : 12;
      traitBonusScore += boost;
      activeTraitNotes.push(`${item.name}: +${boost} Base`);
    } else if (
      item.traitType === 'tech_synergy' &&
      (buffs.some((b) => b.topic === 'science') || hardCorrectCount > 0)
    ) {
      const boost = item.rarity === 'rare' ? 20 : 18;
      traitBonusScore += boost;
      activeTraitNotes.push(`${item.name}: +${boost} Tech Synergy`);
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
      const boost = item.rarity === 'rare' ? 22 : 18;
      traitBonusScore += boost;
      activeTraitNotes.push(`${item.name}: +${boost} Oddball Spike`);
    } else if (
      item.traitType === 'aura_amp' &&
      buffs.some((b) => b.topic === 'language' || b.topic === 'pop')
    ) {
      traitBonusScore += 12;
      activeTraitNotes.push(`${item.name}: +12 Street Hype`);
    } else if (
      item.traitType === 'safe_step' &&
      item.id.startsWith('collection_') &&
      buffs.length > 0
    ) {
      traitBonusScore += 10;
      activeTraitNotes.push(`${item.name}: +10 Steady Stride`);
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

const round2 = (n: number): number => Math.round(n * 100) / 100;

export const DEFAULT_OUTFIT_LEVELS: OutfitUpgradeLevels = {
  head: 1,
  top: 1,
  bottom: 1,
  shoes: 1,
  accessory: 1,
};

export const ELEMENT_META: Record<
  GarmentElement,
  {
    icon: string;
    shortEn: string;
    nameEn: string;
    shortVi: string;
    nameVi: string;
    color: string;
    glowColor: string;
    bodyAsset: string;
    cardAsset: string;
    cscBonus: number;
    csnBonus: number;
    coinsBonus: number;
  }
> = {
  neon: {
    icon: '🌈',
    shortEn: 'NEON',
    nameEn: 'Prism Neon',
    shortVi: 'NEON',
    nameVi: 'Neon Quang Phổ',
    color: '#e11d48',
    glowColor: '#00f0ff',
    bodyAsset: '/assets/vfx/elements/elem_body_neon.png',
    cardAsset: '/assets/vfx/elements/elem_card_neon.png',
    cscBonus: 2,
    csnBonus: 1.06,
    coinsBonus: 0,
  },
  water: {
    icon: '💧',
    shortEn: 'WATER',
    nameEn: 'Tidal Surge',
    shortVi: 'NƯỚC',
    nameVi: 'Thuỷ Triều',
    color: '#0284c7',
    glowColor: '#38bdf8',
    bodyAsset: '/assets/vfx/elements/elem_body_water.png',
    cardAsset: '/assets/vfx/elements/elem_card_water.png',
    cscBonus: 5,
    csnBonus: 1.0,
    coinsBonus: 0,
  },
  electric: {
    icon: '⚡',
    shortEn: 'VOLT',
    nameEn: 'Thunder Volt',
    shortVi: 'ĐIỆN',
    nameVi: 'Lôi Điện',
    color: '#0369a1',
    glowColor: '#facc15',
    bodyAsset: '/assets/vfx/elements/elem_body_electric.png',
    cardAsset: '/assets/vfx/elements/elem_card_electric.png',
    cscBonus: 3,
    csnBonus: 1.05,
    coinsBonus: 0,
  },
  light: {
    icon: '✨',
    shortEn: 'LIGHT',
    nameEn: 'Starlight Halo',
    shortVi: 'SÁNG',
    nameVi: 'Ánh Sáng Tinh Quang',
    color: '#d97706',
    glowColor: '#fef08a',
    bodyAsset: '/assets/vfx/elements/elem_body_light.png',
    cardAsset: '/assets/vfx/elements/elem_card_light.png',
    cscBonus: 3,
    csnBonus: 1.06,
    coinsBonus: 0,
  },
  earth: {
    icon: '🪨',
    shortEn: 'EARTH',
    nameEn: 'Geo Crystal',
    shortVi: 'ĐẤT',
    nameVi: 'Địa Tinh Thể',
    color: '#059669',
    glowColor: '#f59e0b',
    bodyAsset: '/assets/vfx/elements/elem_body_earth.png',
    cardAsset: '/assets/vfx/elements/elem_card_earth.png',
    cscBonus: 6,
    csnBonus: 1.0,
    coinsBonus: 0,
  },
  sand: {
    icon: '⏳',
    shortEn: 'SAND',
    nameEn: 'Golden Dune',
    shortVi: 'CÁT',
    nameVi: 'Bão Cát Hoàng Kim',
    color: '#b45309',
    glowColor: '#eab308',
    bodyAsset: '/assets/vfx/elements/elem_body_sand.png',
    cardAsset: '/assets/vfx/elements/elem_card_sand.png',
    cscBonus: 4,
    csnBonus: 1.0,
    coinsBonus: 3,
  },
  leaf: {
    icon: '🍃',
    shortEn: 'LEAF',
    nameEn: 'Sakura Leaf',
    shortVi: 'LÁ',
    nameVi: 'Lá Ngọc Hoa Đào',
    color: '#16a34a',
    glowColor: '#f472b6',
    bodyAsset: '/assets/vfx/elements/elem_body_leaf.png',
    cardAsset: '/assets/vfx/elements/elem_card_leaf.png',
    cscBonus: 5,
    csnBonus: 1.0,
    coinsBonus: 0,
  },
  creature: {
    icon: '🦋',
    shortEn: 'SPIRIT',
    nameEn: 'Guardian Spirit',
    shortVi: 'LINH VẬT',
    nameVi: 'Sinh Vật Hộ Thể',
    color: '#7e22ce',
    glowColor: '#22d3ee',
    bodyAsset: '/assets/vfx/elements/elem_body_creature.png',
    cardAsset: '/assets/vfx/elements/elem_card_creature.png',
    cscBonus: 2,
    csnBonus: 1.07,
    coinsBonus: 0,
  },
};

export const TOPIC_ELEMENT_MAP: Record<QuizTopic, GarmentElement> = {
  lifestyle: 'water',
  culture: 'earth',
  language: 'neon',
  science: 'electric',
  pop: 'light',
  animals: 'creature',
  fashion: 'sand',
};

export const resolveGarmentElement = (
  item: FashionItem,
  topic?: QuizTopic
): GarmentElement => {
  // Specific thematic signatures across all 85 items
  if (
    item.id.includes('mushroom') ||
    item.id.includes('frog') ||
    item.id.includes('wings') ||
    item.id.includes('cat_phones') ||
    item.id.includes('peacock') ||
    item.id.includes('propeller') ||
    item.id.includes('panda') ||
    item.id.includes('dino') ||
    item.id.includes('cloud_slippers') ||
    item.id.includes('shiba') ||
    item.id.includes('carnival_plume')
  ) {
    return 'creature';
  }
  if (
    item.id.includes('sakura') ||
    item.id.includes('cardigan') ||
    item.id.includes('floral_sunshirt') ||
    item.id.includes('pajama_silk') ||
    item.id.includes('coconut') ||
    item.id === 'bot_cozy_shorts' ||
    item.id === 'head_daily_bob'
  ) {
    return 'leaf';
  }
  if (
    item.primaryStyle === 'cyber' ||
    item.id.includes('gamer_jacket') ||
    item.id.includes('nonla') ||
    item.id.includes('techno_tracht')
  ) {
    return 'electric';
  }
  if (item.primaryStyle === 'elegant') {
    return 'light';
  }
  if (
    item.id === 'bot_hiphop_cargo' ||
    item.id === 'top_hiphop_puffer' ||
    item.id === 'shoes_hiphop_chunky' ||
    item.id === 'shoes_vintage_oxford' ||
    item.id.includes('lederhosen') ||
    item.id.includes('wooden_clogs') ||
    item.id.includes('pretzel')
  ) {
    return 'earth';
  }
  if (item.primaryStyle === 'vintage' || item.id.includes('honeycomb')) {
    return 'sand';
  }
  if (item.id.includes('boba') || item.id.includes('chai') || item.id.includes('flipflops')) {
    return 'water';
  }
  if (
    item.primaryStyle === 'y2k' ||
    item.primaryStyle === 'hiphop' ||
    item.primaryStyle === 'avant_garde'
  ) {
    return 'neon';
  }
  // Neutral daily basics absorb the chosen Quiz Topic's Element!
  if (topic) {
    return TOPIC_ELEMENT_MAP[topic];
  }
  return 'water';
};

export const getUpgradeTierMeta = (
  level: number
): { shortTag: string; fullLabel: string; color: string } => {
  if (level >= 4) {
    return { shortTag: 'LV4 MAX', fullLabel: '👑 MAX CSC×CSN', color: '#a855f7' };
  }
  if (level === 3) {
    return { shortTag: 'LV3 ×CSN', fullLabel: '🔥 MYTHIC ×CSN', color: '#fe5f55' };
  }
  if (level === 2) {
    return { shortTag: 'LV2 +CSC', fullLabel: '🔷 FOIL +CSC', color: '#009dff' };
  }
  return { shortTag: 'LV1', fullLabel: 'STANDARD', color: '#64748b' };
};

const forgeGarmentUpgrades = (
  items: FashionItem[],
  currentLevels: OutfitUpgradeLevels,
  currentElements: OutfitSlotElements,
  topic: QuizTopic,
  boostedStyles: StyleTag[],
  count: number,
  maxAllowedLevel = 4
): {
  nextLevels: OutfitUpgradeLevels;
  nextElements: OutfitSlotElements;
  events: GarmentUpgradeEvent[];
} => {
  const nextLevels: OutfitUpgradeLevels = { ...currentLevels };
  const nextElements: OutfitSlotElements = { ...currentElements };
  const events: GarmentUpgradeEvent[] = [];

  for (let n = 0; n < count; n += 1) {
    const candidates = items.filter((item) => (nextLevels[item.slot] ?? 1) < maxAllowedLevel);
    if (candidates.length === 0) break;

    candidates.sort((a, b) => {
      const aMatch =
        boostedStyles.includes(a.primaryStyle) ||
        (a.secondaryStyle !== null && boostedStyles.includes(a.secondaryStyle))
          ? 0
          : 1;
      const bMatch =
        boostedStyles.includes(b.primaryStyle) ||
        (b.secondaryStyle !== null && boostedStyles.includes(b.secondaryStyle))
          ? 0
          : 1;
      if (aMatch !== bMatch) return aMatch - bMatch;
      return (nextLevels[a.slot] ?? 1) - (nextLevels[b.slot] ?? 1);
    });

    const chosen = candidates[0]!;
    const fromLevel = nextLevels[chosen.slot] ?? 1;
    const toLevel = Math.min(maxAllowedLevel, fromLevel + 1);
    const awakenedElem =
      nextElements[chosen.slot] ?? resolveGarmentElement(chosen, topic);
    nextLevels[chosen.slot] = toLevel;
    nextElements[chosen.slot] = awakenedElem;
    events.push({
      slot: chosen.slot,
      itemId: chosen.id,
      itemName: chosen.name,
      fromLevel,
      toLevel,
      tierLabel: getUpgradeTierMeta(toLevel).shortTag,
      element: awakenedElem,
    });
  }

  return { nextLevels, nextElements, events };
};

export const getPrimedJokerSlots = (
  equipped: EquippedOutfit,
  topic: QuizTopic,
  difficulty: QuizDifficulty
): {
  resonantSlots: ItemSlot[];
  holoSlots: ItemSlot[];
  synergyCount: number;
} => {
  const items = getEquippedItems(equipped);
  const topicMeta = QUIZ_TOPIC_META[topic];
  const distinctStyles = new Set<StyleTag>();
  for (const item of items) {
    distinctStyles.add(item.primaryStyle);
    if (item.secondaryStyle) distinctStyles.add(item.secondaryStyle);
  }

  const resonantSlots: ItemSlot[] = [];
  const holoSlots: ItemSlot[] = [];

  for (const item of items) {
    const matchesTopicStyle =
      topicMeta.boostedStyles.includes(item.primaryStyle) ||
      (item.secondaryStyle !== null && topicMeta.boostedStyles.includes(item.secondaryStyle));
    const matchesTrait =
      (item.traitType === 'tech_synergy' &&
        (topic === 'science' || difficulty === 'hard' || difficulty === 'super_hard')) ||
      (item.traitType === 'crowd_pop' && (topic === 'pop' || topic === 'language')) ||
      (item.traitType === 'wildcard_spike' &&
        (difficulty === 'hard' || difficulty === 'super_hard' || distinctStyles.size >= 3)) ||
      (item.traitType === 'safe_step' && topic === 'lifestyle');

    if (matchesTopicStyle || matchesTrait) {
      resonantSlots.push(item.slot);
    }
    if (item.rarity === 'rare') {
      holoSlots.push(item.slot);
    }
  }

  return {
    resonantSlots,
    holoSlots,
    synergyCount: resonantSlots.length,
  };
};

export const getBaseChipsForDifficulty = (
  difficulty: QuizDifficulty,
  mode: QuizFormatMode = 'fact'
): number => {
  if (mode === 'true_false') return 6;
  if (mode === 'open') return 8;
  if (difficulty === 'super_hard') return 29;
  return difficulty === 'hard' ? 21 : difficulty === 'medium' ? 12 : 7;
};

export const getCscDiffForMode = (
  difficulty: QuizDifficulty,
  mode: QuizFormatMode = 'fact'
): number => {
  if (mode === 'true_false') return 2;
  if (mode === 'open') return 0;
  if (difficulty === 'super_hard') return 8;
  return difficulty === 'hard' ? 6 : difficulty === 'medium' ? 3 : 2;
};

export const getCsnRatioForMode = (
  difficulty: QuizDifficulty,
  mode: QuizFormatMode = 'fact'
): number => {
  if (mode === 'true_false') return 1.14;
  if (mode === 'open') return 1.0;
  if (difficulty === 'super_hard') return 1.5;
  return difficulty === 'hard' ? 1.34 : difficulty === 'medium' ? 1.15 : 1.08;
};

export const getCsnBuffChancePercent = (
  difficulty: QuizDifficulty,
  mode: QuizFormatMode = 'fact'
): number => {
  if (mode === 'open') return 0;
  if (mode === 'true_false') return 40;
  if (difficulty === 'easy') return 20;
  if (difficulty === 'medium') return 42;
  return 100; // Hard & Super Hard guarantee CSN multiplier scaling!
};

const ABSURD_PENALTY_REASONS: Record<string, { en: string; vi: string }> = {
  npc_beggar: {
    en: 'Correct answer, youngster—but you stood in my afternoon sunbeam! Feng-shui tax applied!',
    vi: 'Trả lời đúng phóc, nhưng cháu đứng che mất vệt nắng chiều của lão — trừ điểm phong thuỷ!',
  },
  npc_billionaire: {
    en: 'Right answer! Unfortunately, outsmarting a billionaire violates my ego NDA—royalty fee deducted!',
    vi: 'Đúng bài! Nhưng dám thông minh hơn Tỷ phú là vi phạm điều khoản cái tôi — nộp phí bản quyền trí tuệ!',
  },
  npc_single_mom: {
    en: 'Spot on, except your excited voice startled Baby Bo awake! Deducting volume points!',
    vi: 'Đáp án chuẩn, nhưng bạn hào hứng nói hơi to làm bé Bơ giật mình — trừ điểm tinh tế vô lý!',
  },
  npc_barista: {
    en: 'Technically right, yet your pause let my espresso crema cool by 1.2°C! Vibe fine!',
    vi: 'Chuẩn kiến thức đấy, nhưng bạn suy nghĩ làm nguội lớp crema espresso 1.2°C — phạt vô lý!',
  },
  npc_photographer: {
    en: 'Correct! Too bad you blinked mid-sentence and ruined my candid shot—aura docked!',
    vi: 'Trả lời đúng ngay lúc chớp mắt làm hỏng khung hình street-style của mình — trừ điểm thần thái!',
  },
  npc_critic: {
    en: 'Factually accurate, yet delivered with insufficient academic gravitas! Points deducted!',
    vi: 'Đúng sách giáo khoa, nhưng ngữ điệu thiếu chất hàn lâm — Giáo sư Cú trừ điểm khắt khe!',
  },
};

const PITY_BONUS_REASONS: Record<string, { en: string; vi: string }> = {
  npc_beggar: {
    en: 'Dead wrong, kiddo! Take a few pity points from an old beggar so you do not cry on stage.',
    vi: 'Trật lất rồi cháu ơi! Cầm tạm chút điểm tình thương của lão ăn mày cho đỡ tủi thân nhé.',
  },
  npc_billionaire: {
    en: 'Wrong! Hahaha, write this tiny charity Aura donation off on my taxes!',
    vi: 'Sai bét! Ha ha, cầm lấy chút điểm tình thương từ quỹ từ thiện khấu trừ thuế của ta!',
  },
  npc_single_mom: {
    en: 'Not quite! Baby Bo smiled at your effort though, so here is a warm mom-hug pity boost!',
    vi: 'Chưa đúng rồi! Nhưng bé Bơ cười an ủi bạn kìa, tặng bạn chút điểm tình thương ấm áp nhé!',
  },
  default: {
    en: 'Missed it! Still, your outfit looked earnest—take a tiny pity Aura tip for the road!',
    vi: 'Trả lời sai rồi, nhưng nhìn tội nghiệp quá nên tặng chút điểm tình thương mang đi thi!',
  },
};

export const applyQuizOutcome = (
  currentAura: number,
  currentBuffs: AuraBuff[],
  equipped: EquippedOutfit,
  topic: QuizTopic,
  difficulty: QuizDifficulty,
  isCorrect: boolean,
  options?: {
    comboStreak?: number | undefined;
    timeRemainingSec?: number | undefined;
    mode?: QuizFormatMode | undefined;
    slotLevels?: OutfitUpgradeLevels | undefined;
    slotElements?: OutfitSlotElements | undefined;
    openSmGain?: number | undefined;
    openStyleTag?: StyleTag | undefined;
    rollSeed?: number | undefined;
    npcId?: string | undefined;
  }
): {
  nextAura: number;
  auraDelta: number;
  coinsEarned: number;
  grantedBuff: AuraBuff | null;
  nextBuffs: AuraBuff[];
  nextComboStreak: number;
  nextSlotLevels: OutfitUpgradeLevels;
  nextSlotElements: OutfitSlotElements;
  tally: QuizTallyBreakdown;
} => {
  const mode: QuizFormatMode = options?.mode ?? 'fact';
  const legacyBaselineMode = options === undefined;
  const currentLevels: OutfitUpgradeLevels = options?.slotLevels
    ? { ...options.slotLevels }
    : { ...DEFAULT_OUTFIT_LEVELS };
  const currentElements: OutfitSlotElements = options?.slotElements
    ? { ...options.slotElements }
    : {};
  const diffMeta = DIFFICULTY_META[difficulty];
  const topicMeta = QUIZ_TOPIC_META[topic];
  const items = getEquippedItems(equipped);
  const priorStreak = Math.max(0, Math.trunc(options?.comboStreak ?? 0));

  // ================= MODE A: OPEN VIBE QUIZ ("Quiz Mở — Mọi đáp án hợp lý & cộng nhẹ SM") =================
  if (mode === 'open') {
    const scaledIn = Math.round((options?.openSmGain ?? 18) * 0.45);
    const rawOpen = Math.max(5, Math.min(10, scaledIn));
    const targetStyle = options?.openStyleTag;
    const styleHarmony =
      targetStyle &&
      items.some((i) => i.primaryStyle === targetStyle || i.secondaryStyle === targetStyle)
        ? 2
        : 0;
    const openGain = rawOpen + styleHarmony;
    const coinsEarned = 6;

    // Gently polish 1 Lv.1 garment up to Lv.2 (+CSC Foil) & awaken its Element!
    const { nextLevels, nextElements, events } = forgeGarmentUpgrades(
      items,
      currentLevels,
      currentElements,
      topic,
      targetStyle ? [targetStyle, ...topicMeta.boostedStyles] : topicMeta.boostedStyles,
      1,
      2
    );

    const steps: QuizTallyStep[] = [
      {
        id: 'open_vibe',
        kind: 'open_vibe',
        label: 'OPEN VIBE CHECK',
        badgeText: `+${rawOpen} SM`,
        chipsAfter: rawOpen,
        multAfter: 1,
        coinsDelta: coinsEarned,
        accentColor: '#10b981',
      },
    ];

    if (styleHarmony > 0) {
      steps.push({
        id: 'open_harmony',
        kind: 'item_chips',
        label: 'OUTFIT VIBE MATCH',
        badgeText: `+${styleHarmony} SM`,
        chipsAfter: openGain,
        multAfter: 1,
        coinsDelta: 0,
        accentColor: '#009dff',
      });
    }

    for (const ev of events) {
      const em = ELEMENT_META[ev.element];
      steps.push({
        id: `upg_${ev.itemId}`,
        kind: 'item_upgrade',
        slot: ev.slot,
        itemId: ev.itemId,
        label: `${ev.itemName} ⬆ ${em.icon}${em.shortEn}`,
        badgeText: `${em.icon}${em.shortEn} ${ev.tierLabel}`,
        chipsAfter: openGain,
        multAfter: 1,
        coinsDelta: 0,
        accentColor: em.color,
        upgradedToLevel: ev.toLevel,
        element: ev.element,
      });
    }

    const grantedBuff: AuraBuff = {
      id: topicMeta.buffId,
      topic,
      label: topicMeta.buffLabel,
      level: 1,
      vfxColor: topicMeta.vfxColor,
      boostedStyles: topicMeta.boostedStyles,
    };

    const existingIdx = currentBuffs.findIndex((b) => b.id === grantedBuff.id);
    const nextBuffs = [...currentBuffs];
    if (existingIdx < 0) {
      nextBuffs.push(grantedBuff);
    }

    return {
      nextAura: currentAura + openGain,
      auraDelta: openGain,
      coinsEarned,
      grantedBuff,
      nextBuffs,
      nextComboStreak: priorStreak,
      nextSlotLevels: nextLevels,
      nextSlotElements: nextElements,
      tally: {
        quizMode: 'open',
        baseChips: openGain,
        speedChips: 0,
        finalChips: openGain,
        baseMult: 1,
        finalMult: 1,
        comboStreak: priorStreak,
        cscBaseU1: openGain,
        cscDiffD: 0,
        csnRatioQ: 1,
        upgradedSlots: events,
        overdrive: false,
        steps,
      },
    };
  }

  // ================= MODE B: ĐÚNG / SAI (TRUE/FALSE & 4-CHOICE FACT — CSC × CSN BALATRO) =================
  const safeStepItem = items.find((i) => i.traitType === 'safe_step');

  if (!isCorrect) {
    // Wrong answer resets streak, but grants a small compassionate Pity Bonus (+2..+5 SM)!
    const basePity =
      difficulty === 'super_hard' ? 4 : difficulty === 'hard' ? 3 : 2;
    const pityGain = basePity + (safeStepItem ? 1 : 0);
    const pityCoins = 2;
    const nextAura = currentAura + pityGain;
    const pityFlavor =
      (options?.npcId ? PITY_BONUS_REASONS[options.npcId] : undefined) ??
      PITY_BONUS_REASONS.default!;
    const steps: QuizTallyStep[] = [
      {
        id: 'pity_bonus',
        kind: 'pity_bonus',
        label: 'PITY COMFORT POINTS',
        badgeText: `+${pityGain} SM`,
        chipsAfter: pityGain,
        multAfter: 1,
        coinsDelta: pityCoins,
        accentColor: '#f472b6',
      },
    ];
    return {
      nextAura,
      auraDelta: pityGain,
      coinsEarned: pityCoins,
      grantedBuff: null,
      nextBuffs: currentBuffs,
      nextComboStreak: 0,
      nextSlotLevels: currentLevels,
      nextSlotElements: currentElements,
      tally: {
        quizMode: mode,
        baseChips: pityGain,
        speedChips: 0,
        finalChips: pityGain,
        baseMult: 1,
        finalMult: 1,
        comboStreak: 0,
        cscBaseU1: 0,
        cscDiffD: 0,
        csnRatioQ: 1,
        upgradedSlots: [],
        overdrive: false,
        pityBonusTriggered: true,
        twistReasonEn: pityFlavor.en,
        twistReasonVi: pityFlavor.vi,
        steps,
      },
    };
  }

  // Deterministic per-outcome roll evaluation (csnRoll100, expRoll100, absurdRoll100)
  const hasLiveRoll = options?.rollSeed !== undefined;
  const rollHash = hasLiveRoll ? hashString(`qroll:${options.rollSeed}`) : 0;
  const csnRoll100 = hasLiveRoll ? rollHash % 100 : 10;
  const expRoll100 = hasLiveRoll ? Math.floor(rollHash / 100) % 100 : 50;
  const absurdRoll100 = hasLiveRoll ? Math.floor(rollHash / 10000) % 100 : 50;

  // 3% Exponential Power ("Cấp Số Mũ") exclusively on Super Hard!
  const willTriggerExponential = difficulty === 'super_hard' && expRoll100 < 3;

  // Low-chance (~7%) Absurd Unfair Deduction even when answering CORRECTLY!
  if (hasLiveRoll && !willTriggerExponential && absurdRoll100 < 7) {
    const unfairLoss = 6 + (absurdRoll100 % 6); // -6..-11 SM
    const nextAura = Math.max(0, currentAura - unfairLoss);
    const absurdFlavor =
      (options?.npcId ? ABSURD_PENALTY_REASONS[options.npcId] : undefined) ??
      ABSURD_PENALTY_REASONS.npc_critic!;
    const steps: QuizTallyStep[] = [
      {
        id: 'absurd_tax',
        kind: 'absurd_penalty',
        label: 'ABSURD NITPICK PENALTY!',
        badgeText: `-${unfairLoss} SM`,
        chipsAfter: 0,
        multAfter: 0,
        coinsDelta: 3,
        accentColor: '#f43f5e',
      },
    ];
    return {
      nextAura,
      auraDelta: -unfairLoss,
      coinsEarned: 3,
      grantedBuff: null,
      nextBuffs: currentBuffs,
      nextComboStreak: priorStreak,
      nextSlotLevels: currentLevels,
      nextSlotElements: currentElements,
      tally: {
        quizMode: mode,
        baseChips: 0,
        speedChips: 0,
        finalChips: 0,
        baseMult: 0,
        finalMult: 0,
        comboStreak: priorStreak,
        cscBaseU1: 0,
        cscDiffD: 0,
        csnRatioQ: 1,
        upgradedSlots: [],
        overdrive: false,
        absurdPenaltyTriggered: true,
        twistReasonEn: absurdFlavor.en,
        twistReasonVi: absurdFlavor.vi,
        steps,
      },
    };
  }

  const csnBuffChance = getCsnBuffChancePercent(difficulty, mode);
  const csnBuffActive = csnRoll100 < csnBuffChance;

  const nextComboStreak = priorStreak + 1;
  const maxTimer = mode === 'true_false' ? 30 : diffMeta.timerSec;
  const clampedTime = Math.max(
    0,
    Math.min(maxTimer, Math.floor(options?.timeRemainingSec ?? 0))
  );

  // Forge / Upgrade Equipped Garments on Right Hit (only Hard/Super-Hard or high streak unlock Lv.3/4 ×CSN!)
  const forgeCount = legacyBaselineMode
    ? 0
    : mode === 'true_false'
      ? nextComboStreak >= 3
        ? 2
        : 1
      : difficulty === 'easy'
        ? csnBuffActive
          ? 1
          : 0
        : difficulty === 'medium'
          ? 1
          : 2;
  const maxForgeLv =
    difficulty === 'hard' || difficulty === 'super_hard' || nextComboStreak >= 3 ? 4 : 2;
  const { nextLevels, nextElements, events: upgradedSlots } = forgeGarmentUpgrades(
    items,
    currentLevels,
    currentElements,
    topic,
    topicMeta.boostedStyles,
    forgeCount,
    maxForgeLv
  );
  const newlyUpgradedBySlot = new Map<ItemSlot, GarmentUpgradeEvent>(
    upgradedSlots.map((ev) => [ev.slot, ev])
  );

  const cscBaseU1 = getBaseChipsForDifficulty(difficulty, mode);
  const cscDiffD = getCscDiffForMode(difficulty, mode);
  const csnRatioQ = getCsnRatioForMode(difficulty, mode);

  const baseMult = 1.0;
  let chips = cscBaseU1;
  let mult = baseMult;
  let coinsEarned = mode === 'true_false' ? 12 : diffMeta.coinsWin;

  const steps: QuizTallyStep[] = [
    {
      id: 'base',
      kind: 'base',
      label: mode === 'true_false' ? 'TRUE/FALSE HIT (u₁)' : `${diffMeta.label.toUpperCase()} HIT (u₁)`,
      badgeText: `+${cscBaseU1} CSC`,
      chipsAfter: chips,
      multAfter: mult,
      coinsDelta: coinsEarned,
      accentColor: '#009dff',
    },
  ];

  // 1. CSC Arithmetic Progression Step: u_n = u_1 + (n - 1)*d
  if (nextComboStreak >= 2 && cscDiffD > 0) {
    const cscStepAdd = (nextComboStreak - 1) * cscDiffD;
    chips += cscStepAdd;
    steps.push({
      id: 'csc_chain',
      kind: 'csc_chain',
      label: `CSC TIER ${nextComboStreak} (+${nextComboStreak - 1}×${cscDiffD})`,
      badgeText: `+${cscStepAdd} CSC`,
      chipsAfter: chips,
      multAfter: mult,
      coinsDelta: 0,
      accentColor: '#009dff',
    });
  }

  // 2. Fast-Draw Speed CSC (proportional across the 30s timer, capped at +5 CSC)
  const speedChips =
    clampedTime >= 2
      ? Math.min(5, Math.max(1, Math.floor((clampedTime / Math.max(1, maxTimer)) * 5.5)))
      : 0;
  if (speedChips > 0) {
    chips += speedChips;
    steps.push({
      id: 'speed',
      kind: 'speed',
      label: `FAST ${clampedTime}S`,
      badgeText: `+${speedChips} CSC`,
      chipsAfter: chips,
      multAfter: mult,
      coinsDelta: 0,
      accentColor: '#38bdf8',
    });
  }

  // 3. CSN Geometric Progression Step: m_n = q^(n - 1) (gated by difficulty CSN buff chance!)
  if (csnBuffActive && (nextComboStreak >= 2 || difficulty === 'hard' || difficulty === 'super_hard') && csnRatioQ > 1) {
    const expPower = Math.max(1, nextComboStreak - 1);
    const rawFactor =
      nextComboStreak >= 2
        ? Math.pow(csnRatioQ, expPower)
        : difficulty === 'super_hard'
          ? 1.24
          : difficulty === 'hard'
            ? 1.14
            : 1.0;
    const csnFactor = round2(rawFactor);
    if (csnFactor > 1.0) {
      const comboCoins = Math.max(0, nextComboStreak - 1) * 3;
      mult = round2(mult * csnFactor);
      coinsEarned += comboCoins;
      steps.push({
        id: 'csn_chain',
        kind: 'csn_chain',
        label:
          nextComboStreak >= 2
            ? `CSN TIER ${nextComboStreak} (×${csnRatioQ}^${expPower})`
            : `CSN ${diffMeta.label.toUpperCase()} BOOST`,
        badgeText: `×${csnFactor.toFixed(2)} CSN!`,
        chipsAfter: chips,
        multAfter: mult,
        coinsDelta: comboCoins,
        accentColor: '#fe5f55',
      });
    }
  }

  // 4. Left-to-Right 5-Card "Fashion Joker" & Upgraded Garment Cascade
  const styleCounts = new Map<StyleTag, number>();
  const distinctStyles = new Set<StyleTag>();
  for (const item of items) {
    styleCounts.set(item.primaryStyle, (styleCounts.get(item.primaryStyle) ?? 0) + 1);
    distinctStyles.add(item.primaryStyle);
    if (item.secondaryStyle) distinctStyles.add(item.secondaryStyle);
  }

  for (const item of items) {
    const upgEv = newlyUpgradedBySlot.get(item.slot);
    const lv = nextLevels[item.slot] ?? 1;
    const slotElem =
      nextElements[item.slot] ?? (lv >= 2 ? resolveGarmentElement(item, topic) : undefined);
    const elemMeta = slotElem ? ELEMENT_META[slotElem] : null;

    // Visual Elemental Garment Forge Burst when this slot just leveled up!
    if (upgEv) {
      const em = ELEMENT_META[upgEv.element];
      steps.push({
        id: `upg_${item.id}`,
        kind: 'item_upgrade',
        slot: item.slot,
        itemId: item.id,
        label: `${item.name} ⬆ ${em.icon}${em.nameEn}`,
        badgeText: `${em.icon}${em.shortEn} ${upgEv.tierLabel}!`,
        chipsAfter: chips,
        multAfter: mult,
        coinsDelta: 0,
        accentColor: em.color,
        upgradedToLevel: upgEv.toLevel,
        element: upgEv.element,
      });
    }

    // Upgraded Elemental Garment Power (+CSC, ×CSN & Elemental Infusion!)
    if (!legacyBaselineMode && lv >= 2) {
      const eCsc = elemMeta ? elemMeta.cscBonus : 0;
      const eCsn = elemMeta ? elemMeta.csnBonus : 1.0;
      const eCash = elemMeta ? elemMeta.coinsBonus : 0;
      const eTag = elemMeta ? `${elemMeta.icon}${elemMeta.shortEn}` : 'UPG';
      coinsEarned += eCash;

      if (lv === 2) {
        const addCsc = 6 + eCsc;
        chips += addCsc;
        if (eCsn > 1.0) {
          mult = round2(mult * eCsn);
        }
        steps.push({
          id: `lv_${item.id}`,
          kind: eCsn > 1.0 ? 'item_xmult' : 'item_chips',
          slot: item.slot,
          itemId: item.id,
          label: `${item.name} [${eTag} LV2]`,
          badgeText:
            eCsn > 1.0
              ? `${eTag} +${addCsc}C ×${eCsn.toFixed(2)}`
              : `${eTag} +${addCsc} CSC`,
          chipsAfter: chips,
          multAfter: mult,
          coinsDelta: eCash,
          accentColor: elemMeta?.color ?? '#009dff',
          ...(slotElem ? { element: slotElem } : {}),
        });
      } else if (lv === 3) {
        const addCsc = 8 + eCsc;
        const mulCsn = round2(1.14 * eCsn);
        chips += addCsc;
        mult = round2(mult * mulCsn);
        steps.push({
          id: `lv_${item.id}`,
          kind: 'item_xmult',
          slot: item.slot,
          itemId: item.id,
          label: `${item.name} [${eTag} LV3]`,
          badgeText: `${eTag} +${addCsc}C ×${mulCsn.toFixed(2)}!`,
          chipsAfter: chips,
          multAfter: mult,
          coinsDelta: eCash,
          accentColor: '#f0c040',
          ...(slotElem ? { element: slotElem } : {}),
        });
      } else {
        const addCsc = 12 + eCsc;
        const mulCsn = round2(1.22 * eCsn);
        chips += addCsc;
        mult = round2(mult * mulCsn);
        steps.push({
          id: `lv_${item.id}`,
          kind: 'item_xmult',
          slot: item.slot,
          itemId: item.id,
          label: `${item.name} [${eTag} MAX]`,
          badgeText: `${eTag} +${addCsc}C ×${mulCsn.toFixed(2)}!`,
          chipsAfter: chips,
          multAfter: mult,
          coinsDelta: eCash,
          accentColor: '#f0c040',
          ...(slotElem ? { element: slotElem } : {}),
        });
      }
    }

    const matchesTopicStyle =
      topicMeta.boostedStyles.includes(item.primaryStyle) ||
      (item.secondaryStyle !== null && topicMeta.boostedStyles.includes(item.secondaryStyle));

    if (matchesTopicStyle) {
      chips += 3;
      if (csnBuffActive) {
        mult = round2(mult + 0.08);
      }
      steps.push({
        id: `style_${item.id}`,
        kind: csnBuffActive ? 'item_mult' : 'item_chips',
        slot: item.slot,
        itemId: item.id,
        label: item.name,
        badgeText: csnBuffActive ? '+3C +0.08M' : '+3 CSC',
        chipsAfter: chips,
        multAfter: mult,
        coinsDelta: 0,
        accentColor: topicMeta.vfxColor,
      });
    }

    if (item.traitType === 'base_boost') {
      chips += 3;
      steps.push({
        id: `trait_${item.id}`,
        kind: 'item_chips',
        slot: item.slot,
        itemId: item.id,
        label: item.name,
        badgeText: '+3 CSC',
        chipsAfter: chips,
        multAfter: mult,
        coinsDelta: 0,
        accentColor: '#009dff',
      });
    } else if (item.traitType === 'finale_ramp') {
      chips += 3;
      steps.push({
        id: `trait_${item.id}`,
        kind: 'item_chips',
        slot: item.slot,
        itemId: item.id,
        label: item.name,
        badgeText: '+3 STAGE',
        chipsAfter: chips,
        multAfter: mult,
        coinsDelta: 0,
        accentColor: '#009dff',
      });
    } else if (item.traitType === 'aura_amp' && csnBuffActive) {
      mult = round2(mult + 0.12);
      steps.push({
        id: `trait_${item.id}`,
        kind: 'item_mult',
        slot: item.slot,
        itemId: item.id,
        label: item.name,
        badgeText: '+0.12 MULT',
        chipsAfter: chips,
        multAfter: mult,
        coinsDelta: 0,
        accentColor: '#fe5f55',
      });
    } else if (item.traitType === 'coin_saver') {
      coinsEarned += 4;
      steps.push({
        id: `trait_${item.id}`,
        kind: 'item_coins',
        slot: item.slot,
        itemId: item.id,
        label: item.name,
        badgeText: '+$4 CASH',
        chipsAfter: chips,
        multAfter: mult,
        coinsDelta: 4,
        accentColor: '#f0c040',
      });
    } else if (
      item.traitType === 'tech_synergy' &&
      (topic === 'science' || difficulty === 'hard' || difficulty === 'super_hard')
    ) {
      chips += 6;
      steps.push({
        id: `trait_${item.id}`,
        kind: 'item_chips',
        slot: item.slot,
        itemId: item.id,
        label: item.name,
        badgeText: '+6 TECH',
        chipsAfter: chips,
        multAfter: mult,
        coinsDelta: 0,
        accentColor: '#009dff',
      });
    } else if (
      item.traitType === 'crowd_pop' &&
      (topic === 'pop' || topic === 'language')
    ) {
      chips += 4;
      if (csnBuffActive) {
        mult = round2(mult + 0.08);
      }
      steps.push({
        id: `trait_${item.id}`,
        kind: csnBuffActive ? 'item_mult' : 'item_chips',
        slot: item.slot,
        itemId: item.id,
        label: item.name,
        badgeText: csnBuffActive ? '+4C +0.08M' : '+4 CSC',
        chipsAfter: chips,
        multAfter: mult,
        coinsDelta: 0,
        accentColor: '#ec4899',
      });
    } else if (
      item.traitType === 'wildcard_spike' &&
      csnBuffActive &&
      (difficulty === 'hard' || difficulty === 'super_hard' || distinctStyles.size >= 3)
    ) {
      mult = round2(mult * 1.1);
      steps.push({
        id: `trait_${item.id}`,
        kind: 'item_xmult',
        slot: item.slot,
        itemId: item.id,
        label: item.name,
        badgeText: '×1.10 CSN!',
        chipsAfter: chips,
        multAfter: mult,
        coinsDelta: 0,
        accentColor: '#f0c040',
      });
    } else if (item.traitType === 'safe_step') {
      const bonus = topic === 'lifestyle' ? 3 : 2;
      chips += bonus;
      steps.push({
        id: `trait_${item.id}`,
        kind: 'item_chips',
        slot: item.slot,
        itemId: item.id,
        label: item.name,
        badgeText: `+${bonus} STEADY`,
        chipsAfter: chips,
        multAfter: mult,
        coinsDelta: 0,
        accentColor: '#38bdf8',
      });
    }

    // Native Rare Garments multiply ×1.06 CSN only when CSN buff is active!
    if (item.rarity === 'rare' && csnBuffActive) {
      mult = round2(mult * 1.06);
      steps.push({
        id: `holo_${item.id}`,
        kind: 'item_xmult',
        slot: item.slot,
        itemId: item.id,
        label: `${item.name} ★`,
        badgeText: '×1.06 HOLO!',
        chipsAfter: chips,
        multAfter: mult,
        coinsDelta: 0,
        accentColor: '#f0c040',
      });
    }
  }

  // 5. 3+ Piece Style Set Bonus Trigger
  let maxStyleCount = 0;
  let dominantStyle: StyleTag | null = null;
  for (const [tag, count] of styleCounts.entries()) {
    if (count > maxStyleCount) {
      maxStyleCount = count;
      dominantStyle = tag;
    }
  }
  if (maxStyleCount >= 3 && dominantStyle !== null) {
    mult = round2(mult + 0.1);
    steps.push({
      id: 'set_bonus',
      kind: 'set_bonus',
      label: `${maxStyleCount}PC ${(STYLE_LABELS[dominantStyle].name.split(' ')[0] ?? 'SET').toUpperCase()}`,
      badgeText: '+0.10 MULT',
      chipsAfter: chips,
      multAfter: mult,
      coinsDelta: 0,
      accentColor: '#fe5f55',
    });
  }

  // 6. Carry-Over Street Buff Compounding (+CSC & ×CSN when CSN active)
  for (const buff of currentBuffs) {
    const buffChips = 2 * buff.level;
    const buffCsn = csnBuffActive ? round2(1 + 0.05 * buff.level) : 1.0;
    chips += buffChips;
    if (buffCsn > 1.0) {
      mult = round2(mult * buffCsn);
    }
    steps.push({
      id: `carry_${buff.id}`,
      kind: 'carry_buff',
      label: `${buff.label} L${buff.level}`,
      badgeText: buffCsn > 1.0 ? `+${buffChips}C ×${buffCsn.toFixed(2)}` : `+${buffChips} CSC`,
      chipsAfter: chips,
      multAfter: mult,
      coinsDelta: 0,
      accentColor: buff.vfxColor,
    });
  }

  // 7. Super-Hard 3% Exponential Ascension ("Cấp Số Mũ" Jackpot!)
  if (willTriggerExponential) {
    mult = round2(Math.min(11.5, Math.pow(Math.max(1.75, mult), 2.08)));
    coinsEarned += 25;
    steps.push({
      id: 'exp_ascension',
      kind: 'exp_ascension',
      label: 'EXP POWER (3% JACKPOT!)',
      badgeText: `🌌 ^2.08 => ×${mult.toFixed(2)}!`,
      chipsAfter: chips,
      multAfter: mult,
      coinsDelta: 25,
      accentColor: '#e879f9',
    });
  }

  const auraGain = Math.round(chips * mult);
  const overdrive =
    willTriggerExponential || auraGain >= 42 || mult >= 1.55 || nextComboStreak >= 2;
  const level: 1 | 2 | 3 =
    mode === 'true_false'
      ? nextComboStreak >= 3
        ? 3
        : 2
      : difficulty === 'hard' || difficulty === 'super_hard'
        ? 3
        : difficulty === 'medium'
          ? 2
          : 1;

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
    nextComboStreak,
    nextSlotLevels: nextLevels,
    nextSlotElements: nextElements,
    tally: {
      quizMode: mode,
      baseChips: cscBaseU1,
      speedChips,
      finalChips: chips,
      baseMult,
      finalMult: mult,
      comboStreak: nextComboStreak,
      cscBaseU1,
      cscDiffD,
      csnRatioQ,
      upgradedSlots,
      overdrive,
      ...(willTriggerExponential
        ? {
            exponentialTriggered: true,
            twistReasonEn: '3% EXPONENTIAL POWER JACKPOT! Your multiplier exploded by ^2.08!',
            twistReasonVi: 'NỔ HŨ 3% CẤP SỐ MŨ! Hệ số nhân bùng nổ theo luỹ thừa ^2.08!',
          }
        : {}),
      steps,
    },
  };
};

const NPC_RIVAL_PRESETS: Array<{
  name: string;
  tierLabel: string;
  equipped: EquippedOutfit;
  auraPoints: number;
  buffTopics: QuizTopic[];
  hardCorrectCount: number;
  upgradeLevel: number;
}> = [
  {
    name: 'Nora Novice',
    tierLabel: 'Tier 1 Campus',
    equipped: {
      head: 'collection_khaki_bucket',
      top: 'collection_navy_polo',
      bottom: 'collection_denim_shorts',
      shoes: 'shoes_daily_sneakers',
      accessory: 'collection_canvas_tote',
    },
    auraPoints: 44,
    buffTopics: ['lifestyle'],
    hardCorrectCount: 0,
    upgradeLevel: 1,
  },
  {
    name: 'Sammy Thrift',
    tierLabel: 'Tier 2 Cottage',
    equipped: {
      head: 'head_cozy_frog',
      top: 'top_cozy_cardigan',
      bottom: 'bot_cozy_shorts',
      shoes: 'collection_tan_slippers',
      accessory: 'acc_daily_tote',
    },
    auraPoints: 58,
    buffTopics: ['lifestyle', 'animals'],
    hardCorrectCount: 1,
    upgradeLevel: 2,
  },
  {
    name: 'DJ Trix',
    tierLabel: 'Tier 3 Street',
    equipped: {
      head: 'head_hiphop_cap',
      top: 'top_hiphop_hoodie',
      bottom: 'bot_daily_jeans',
      shoes: 'shoes_hiphop_chunky',
      accessory: 'collection_black_sling',
    },
    auraPoints: 72,
    buffTopics: ['language', 'pop'],
    hardCorrectCount: 1,
    upgradeLevel: 2,
  },
  {
    name: 'Clara Sepia',
    tierLabel: 'Tier 4 Vintage',
    equipped: {
      head: 'head_vintage_beret',
      top: 'top_vintage_jacket',
      bottom: 'bot_vintage_flare',
      shoes: 'collection_brown_loafers',
      accessory: 'acc_vintage_glasses',
    },
    auraPoints: 86,
    buffTopics: ['culture', 'fashion'],
    hardCorrectCount: 1,
    upgradeLevel: 2,
  },
  {
    name: 'Mina Star',
    tierLabel: 'Tier 5 Idol',
    equipped: {
      head: 'head_y2k_cat_phones',
      top: 'top_cozy_sakura',
      bottom: 'bot_y2k_skirt',
      shoes: 'shoes_hiphop_chunky',
      accessory: 'acc_y2k_wings',
    },
    auraPoints: 98,
    buffTopics: ['pop', 'language'],
    hardCorrectCount: 1,
    upgradeLevel: 3,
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
    auraPoints: 112,
    buffTopics: ['science', 'language'],
    hardCorrectCount: 2,
    upgradeLevel: 3,
  },
  {
    name: 'Bao Heritage',
    tierLabel: 'Tier 7 Fusion',
    equipped: {
      head: 'head_meme_nonla',
      top: 'top_hiphop_puffer',
      bottom: 'bot_heritage_peacock',
      shoes: 'shoes_daily_sandals',
      accessory: 'acc_meme_boba_banana',
    },
    auraPoints: 124,
    buffTopics: ['culture', 'lifestyle', 'fashion'],
    hardCorrectCount: 2,
    upgradeLevel: 3,
  },
  {
    name: 'Pixel Oddball',
    tierLabel: 'Tier 8 Oddity',
    equipped: {
      head: 'head_odd_propeller',
      top: 'top_meme_jersey',
      bottom: 'bot_meme_boxers',
      shoes: 'shoes_odd_chickens',
      accessory: 'acc_hiphop_shades',
    },
    auraPoints: 136,
    buffTopics: ['animals', 'language', 'pop'],
    hardCorrectCount: 2,
    upgradeLevel: 3,
  },
  {
    name: 'Vesper Luxe',
    tierLabel: 'Tier 9 Gala Boss',
    equipped: {
      head: 'head_elegant_pearl',
      top: 'top_elegant_velvet',
      bottom: 'bot_elegant_silk',
      shoes: 'shoes_elegant_crystal',
      accessory: 'acc_elegant_clutch',
    },
    auraPoints: 152,
    buffTopics: ['culture', 'pop', 'fashion'],
    hardCorrectCount: 3,
    upgradeLevel: 4,
  },
  {
    name: 'Nova Supreme',
    tierLabel: 'Tier 10 Grand Boss',
    equipped: {
      head: 'head_odd_mushroom',
      top: 'top_gamer_jacket',
      bottom: 'bot_odd_prism',
      shoes: 'shoes_odd_springs',
      accessory: 'acc_cyber_visor',
    },
    auraPoints: 168,
    buffTopics: ['science', 'animals', 'fashion'],
    hardCorrectCount: 3,
    upgradeLevel: 4,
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
    auraPoints: Math.max(c.auraPoints, 68 + idx * 18),
    buffs: c.buffs,
    hardCorrectCount: Math.max(1, c.hardCorrectCount),
    hardAttemptCount: Math.max(1, c.hardAttemptCount ?? c.hardCorrectCount),
    easyOnlyCount: 0,
    wrongQuizCount: c.wrongQuizCount ?? 0,
    slotLevels: { head: 2, top: 2, bottom: 2, shoes: 2, accessory: 2 },
  }));

  const neededNpcs = 10 - cloneContestants.length;
  // Always keep the strongest upper-tier NPC rivals when clones fill the lower slots!
  const npcSlice = NPC_RIVAL_PRESETS.slice(Math.max(0, NPC_RIVAL_PRESETS.length - neededNpcs)).map(
    (preset, idx) => {
      const lv = preset.upgradeLevel;
      const buffLv: 2 | 3 = lv >= 3 ? 3 : 2;
      return {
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
            level: buffLv,
            vfxColor: m.vfxColor,
            boostedStyles: m.boostedStyles,
          };
        }),
        hardCorrectCount: preset.hardCorrectCount,
        hardAttemptCount: preset.hardCorrectCount,
        easyOnlyCount: preset.hardCorrectCount === 0 ? 2 : 0,
        wrongQuizCount: idx % 4 === 0 ? 1 : 0,
        slotLevels: { head: lv, top: lv, bottom: lv, shoes: lv, accessory: lv },
      };
    }
  );

  return [...npcSlice, ...cloneContestants];
};

/**
 * Roll 3 Mystery Victory Chests with distinct weighted drop probabilities:
 * - Common Boutique (55%): entry/mid items (price < 580) or +45C fallback
 * - Rare Designer (33%): high-tier rare items (580 <= price < 800) or +85C fallback
 * - Mythic Couture (12%): top signature couture & grail items (price >= 800) or +150C fallback
 */
export const rollThreeVictoryChests = (
  unlockedItemIds: string[],
  seed: number
): [MysteryChestReward, MysteryChestReward, MysteryChestReward] => {
  const owned = new Set(unlockedItemIds);
  const locked = FASHION_CATALOG.filter((i) => !owned.has(i.id) && i.rarity !== 'starter');
  const commonPool = locked.filter((i) => i.price < 580);
  const rarePool = locked.filter((i) => i.price >= 580 && i.price < 800);
  const mythicPool = locked.filter((i) => i.price >= 800);

  const usedItemIds = new Set<string>();
  let state = (seed >>> 0) || 1337;
  const nextRand = (): number => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state;
  };

  const buildOne = (chestIndex: 0 | 1 | 2): MysteryChestReward => {
    const roll100 = nextRand() % 100;
    let tier: MysteryChestTier;
    let odds: number;
    let primaryPool: FashionItem[];
    let fallbackCoins: number;

    if (roll100 < 12) {
      tier = 'mythic';
      odds = 12;
      primaryPool = mythicPool;
      fallbackCoins = 150;
    } else if (roll100 < 45) {
      tier = 'rare';
      odds = 33;
      primaryPool = rarePool;
      fallbackCoins = 85;
    } else {
      tier = 'common';
      odds = 55;
      primaryPool = commonPool;
      fallbackCoins = 45;
    }

    const availPrimary = primaryPool.filter((i) => !usedItemIds.has(i.id));
    const availAny = locked.filter((i) => !usedItemIds.has(i.id));
    const pool = availPrimary.length > 0 ? availPrimary : availAny;

    if (pool.length > 0) {
      const picked = pool[nextRand() % pool.length]!;
      usedItemIds.add(picked.id);
      return {
        chestIndex,
        tier,
        dropOddsPercent: odds,
        item: picked,
        bonusCoins: 0,
      };
    }

    return {
      chestIndex,
      tier,
      dropOddsPercent: odds,
      item: null,
      bonusCoins: fallbackCoins,
    };
  };

  return [buildOne(0), buildOne(1), buildOne(2)];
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
  runSeed?: number;
}): RunwayResult => {
  let auraPoints = 0;
  let streetCoins = 0;
  let buffs: AuraBuff[] = [];
  let comboStreak = 0;
  let slotLevels: OutfitUpgradeLevels = { ...DEFAULT_OUTFIT_LEVELS };
  let slotElements: OutfitSlotElements = {};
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
      outcome.correct,
      {
        comboStreak,
        timeRemainingSec: outcome.timeRemainingSec,
        mode: outcome.mode,
        slotLevels,
        slotElements,
        openSmGain: outcome.openSmGain,
        openStyleTag: outcome.openStyleTag,
        rollSeed: outcome.outcomeRollSeed,
        npcId: outcome.npcId,
      }
    );
    auraPoints = applied.nextAura;
    buffs = applied.nextBuffs;
    comboStreak = applied.nextComboStreak;
    slotLevels = applied.nextSlotLevels;
    slotElements = applied.nextSlotElements;
    streetCoins += applied.coinsEarned;
    if (outcome.mode !== 'open') {
      const isHardOrAbove =
        outcome.difficulty === 'hard' || outcome.difficulty === 'super_hard';
      if (isHardOrAbove) hardAttemptCount += 1;
      if (outcome.difficulty === 'easy') easyOnlyCount += 1;
      if (outcome.correct && isHardOrAbove) hardCorrectCount += 1;
      if (!outcome.correct) wrongQuizCount += 1;
    }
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
    slotLevels,
    slotElements,
  };

  let activePool: RunwayContestant[] = [playerContestant, ...params.opponents.slice(0, 10)];
  const cumulativeById = new Map<string, number>();
  const priorRankById = new Map<string, number>();
  const penaltySumById = new Map<string, number>();
  let totalBribeRefundCoins = 0;
  let playerExtraAuraDelta = 0;

  // Resolve 3x3 disjoint judge panels (9 distinct judges across Round 1, Round 2, and Round 3 Finale!)
  const dynamicSeed =
    params.runSeed !== undefined
      ? hashString(`aurafit:match:${params.dailyTheme.dateKey}:${params.runSeed}`)
      : hashString(`aurafit:${params.dailyTheme.dateKey}`);
  const pickedPanels =
    params.runSeed !== undefined
      ? pickDailyJudges(dynamicSeed).roundPanels
      : (params.dailyTheme.roundPanels ?? pickDailyJudges(dynamicSeed).roundPanels);

  const scoreOneRound = (
    roundNumber: 1 | 2 | 3,
    roundName: string,
    panel: [JudgeProfile, JudgeProfile, JudgeProfile],
    keepCount: number
  ): RunwayRoundSummary => {
    const leadJudge = panel[0];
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

      // Evaluate ALL 3 judges on this round's panel independently!
      const seatVerdicts: JudgeSeatVerdict[] = [];
      let rawPanelDeltaSum = 0;

      for (let sIdx = 0; sIdx < 3; sIdx += 1) {
        const seatJudge = panel[sIdx]!;
        const v = evaluateJudgeVerdict({
          contestant: c,
          judge: seatJudge,
          roundNumber,
          dailyTheme: params.dailyTheme,
          breakdown,
          items,
          priorRankInPrevRound: priorRankById.get(c.id) ?? null,
          adjacentRivalEquipped: adjacent,
          intervention: c.isPlayer && sIdx === 0 ? effectiveIntervention : 'none',
          accumulatedPenaltyBeforeR3: penaltySumById.get(c.id) ?? 0,
          spentBribeCoins: c.isPlayer && bribeCostCoins > 0 && sIdx === 0,
        });
        const scaledSeatDelta = seatJudge.isSecret ? v.judgeDelta : Math.round(v.judgeDelta * 0.52);
        rawPanelDeltaSum += scaledSeatDelta;
        seatVerdicts.push({
          judgeId: seatJudge.id,
          judgeName: seatJudge.name,
          judgeDelta: scaledSeatDelta,
          stamp: v.stamp,
          verdictLine: v.verdictLine,
        });
        if (scaledSeatDelta < 0) {
          penaltySumById.set(c.id, (penaltySumById.get(c.id) ?? 0) + scaledSeatDelta);
        }
        if (c.isPlayer) {
          totalBribeRefundCoins += v.bribeRefundCoins;
          playerExtraAuraDelta += v.auraDelta;
        }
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

      let upgradeStageBonus = 0;
      if (c.slotLevels) {
        for (const lv of Object.values(c.slotLevels)) {
          if (lv >= 4) upgradeStageBonus += 12;
          else if (lv === 3) upgradeStageBonus += 7;
          else if (lv === 2) upgradeStageBonus += 3;
        }
      }

      let baseRound: number;
      if (roundNumber === 1) {
        baseRound =
          breakdown.baseOutfitScore +
          breakdown.themeMatchScore +
          Math.round(breakdown.setBonusScore * 0.7) +
          Math.round(c.auraPoints * 0.35) +
          Math.round(upgradeStageBonus * 0.5);
      } else if (roundNumber === 2) {
        const spotlightItems = items.filter((i) => i.traitType === 'crowd_pop').length * 15;
        baseRound =
          Math.round(breakdown.baseOutfitScore * 0.45) +
          buffScore +
          breakdown.traitBonusScore +
          spotlightItems +
          upgradeStageBonus;
      } else {
        const finaleItems = items.reduce(
          (sum, i) =>
            i.traitType === 'finale_ramp' ? sum + (i.rarity === 'rare' ? 18 : 14) : sum,
          0
        );
        baseRound =
          breakdown.baseOutfitScore +
          breakdown.themeMatchScore +
          breakdown.setBonusScore +
          breakdown.traitBonusScore +
          Math.max(0, c.auraPoints + (c.isPlayer ? playerExtraAuraDelta : 0)) +
          buffScore +
          finaleItems +
          upgradeStageBonus;
      }

      const totalJudgeAndMemoDelta = rawPanelDeltaSum + memoRes.delta;
      const roundScore = Math.max(0, baseRound + totalJudgeAndMemoDelta);
      const prev = cumulativeById.get(c.id) ?? 0;
      const cumulative = roundNumber === 3 ? roundScore : prev + roundScore;
      cumulativeById.set(c.id, cumulative);

      const leadV = seatVerdicts[0]!;
      const tupleVerdicts = [
        memoRes.note
          ? { ...leadV, judgeDelta: leadV.judgeDelta + memoRes.delta, verdictLine: `${leadV.verdictLine} [${memoRes.note}]` }
          : leadV,
        seatVerdicts[1]!,
        seatVerdicts[2]!,
      ] as [JudgeSeatVerdict, JudgeSeatVerdict, JudgeSeatVerdict];

      return {
        contestantId: c.id,
        name: c.name,
        isPlayer: c.isPlayer,
        isRedditClone: c.isRedditClone,
        tierLabel: c.tierLabel,
        roundScore,
        judgeDelta: totalJudgeAndMemoDelta,
        cumulativeScore: cumulative,
        eliminated: false,
        stamp: tupleVerdicts[0].stamp,
        verdictLine: tupleVerdicts[0].verdictLine,
        panelVerdicts: tupleVerdicts,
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
      judge: leadJudge,
      judges: panel,
      remainingBefore,
      remainingAfter: activePool.length,
      standings,
    };
  };

  const r1 = scoreOneRound(
    1,
    'Round 1: Opening Catwalk (11 → 7)',
    pickedPanels[0],
    7
  );
  const r2 = scoreOneRound(
    2,
    'Round 2: Semi-Final Twist (7 → 3)',
    pickedPanels[1],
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

  if (nanaTriggers && !activePool.some((c) => c.isPlayer)) {
    activePool = [playerContestant, ...activePool.slice(0, 2)];
  }

  const r3Panel: [JudgeProfile, JudgeProfile, JudgeProfile] = nanaTriggers
    ? [NANA_HALO_JUDGE, pickedPanels[2][0], pickedPanels[2][1]]
    : pickedPanels[2];
  const r3 = scoreOneRound(3, 'Round 3: Grand Finale (3 → 1)', r3Panel, 1);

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

  // Balanced 5-match grind economy (Win #1 ~92C, Draw/Podium #2-#3 ~64C, R2 Loss #4-#7 ~42C, R1 Loss #8-#11 ~28C)
  let prizeCoins = 28;
  if (finalRank === 1) prizeCoins = 92;
  else if (finalRank <= 3) prizeCoins = 64;
  else if (finalRank <= 7) prizeCoins = 42;

  const equippedItems = getEquippedItems(params.equipped);
  const coinSaverDiscount = equippedItems.some((i) => i.traitType === 'coin_saver') ? 10 : 0;
  const livingExpense = Math.max(10, DAILY_LIVING_EXPENSE - coinSaverDiscount);

  // Victory (#1) does NOT auto-open loot immediately — player picks 1 of 3 Mystery Chests!
  const victoryChestPending = finalRank === 1;
  const droppedItem: FashionItem | null = null;

  const rawNet =
    streetCoins + prizeCoins + totalBribeRefundCoins - bribeCostCoins - livingExpense;
  // Guarantee positive grind progress (>= +15C without bribe, >= +5C with bribe) so losses/draws always build toward shop purchases!
  const minFloor = bribeCostCoins > 0 ? 5 : 15;
  const effectiveDelta = Math.max(minFloor, rawNet);
  const nextCoins = Math.max(0, params.currentCoins + effectiveDelta);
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
    victoryChestPending,
    slotLevels,
    slotElements,
    shareText,
  };
};
