export type Language = 'en' | 'vi' | 'es' | 'de' | 'fr' | 'pt' | 'hi' | 'zh';

export type QuizRegion =
  | 'us_uk'
  | 'vn'
  | 'es_latam'
  | 'de_dach'
  | 'fr_franco'
  | 'pt_br'
  | 'in_hi'
  | 'zh_cn';

export type CharacterGender = 'male' | 'female';

export type StyleTag =
  | 'daily'
  | 'vintage'
  | 'hiphop'
  | 'elegant'
  | 'avant_garde'
  | 'cyber'
  | 'y2k'
  | 'cozy';

export type ItemSlot = 'head' | 'top' | 'bottom' | 'shoes' | 'accessory';

export type ItemRarity = 'starter' | 'common' | 'rare';

export type ItemTraitType =
  | 'safe_step'
  | 'finale_ramp'
  | 'aura_amp'
  | 'base_boost'
  | 'wildcard_spike'
  | 'tech_synergy'
  | 'crowd_pop'
  | 'coin_saver';

export type FashionItem = {
  id: string;
  name: string;
  slot: ItemSlot;
  primaryStyle: StyleTag;
  secondaryStyle: StyleTag | null;
  baseScore: number;
  price: number;
  rarity: ItemRarity;
  traitType: ItemTraitType;
  traitLabel: string;
  traitDescription: string;
  assetPath: string;
  palette: {
    primary: string;
    secondary: string;
    accent: string;
  };
};

export type EquippedOutfit = {
  head: string;
  top: string;
  bottom: string;
  shoes: string;
  accessory: string;
};

export type QuizTopic =
  | 'lifestyle'
  | 'culture'
  | 'language'
  | 'science'
  | 'pop'
  | 'animals'
  | 'fashion';

export type QuizDifficulty = 'easy' | 'medium' | 'hard' | 'super_hard';

export type QuizFormatMode = 'open' | 'true_false' | 'fact';

export type OutfitUpgradeLevels = Record<ItemSlot, number>;

export type GarmentElement =
  | 'neon'
  | 'water'
  | 'electric'
  | 'light'
  | 'earth'
  | 'sand'
  | 'leaf'
  | 'creature';

export type OutfitSlotElements = Partial<Record<ItemSlot, GarmentElement>>;

export type GarmentUpgradeEvent = {
  slot: ItemSlot;
  itemId: string;
  itemName: string;
  fromLevel: number;
  toLevel: number;
  tierLabel: string;
  element: GarmentElement;
};

export type OpenVibeOption = {
  text: string;
  styleTag: StyleTag;
  smGain: number;
  note: string;
};

export type OpenVibeQuestion = {
  id: string;
  topic: QuizTopic;
  prompt: string;
  options: [OpenVibeOption, OpenVibeOption, OpenVibeOption, OpenVibeOption];
};

export type TrueFalseQuestion = {
  id: string;
  topic: QuizTopic;
  statement: string;
  answer: boolean;
  funFact: string;
};

export type QuizQuestion = {
  id: string;
  topic: QuizTopic;
  difficulty: QuizDifficulty;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  funFact: string;
};

export type AuraBuffId =
  | 'grounded'
  | 'heritage'
  | 'viral'
  | 'genius'
  | 'spotlight'
  | 'wild'
  | 'iconic';

export type AuraBuff = {
  id: AuraBuffId;
  topic: QuizTopic;
  label: string;
  level: 1 | 2 | 3;
  vfxColor: string;
  boostedStyles: StyleTag[];
};

export type StreetNpc = {
  id: string;
  name: string;
  role: string;
  greeting: string;
  assetPath: string;
  animStripPath: string;
  accentColor: string;
  specialtyTopics: QuizTopic[];
};

export type JudgeId =
  | 'red_tape'
  | 'hoa_brenda'
  | 'moonbeam'
  | 'hr_susan'
  | 'automod'
  | 'bella_ego'
  | 'monsieur_void'
  | 'timmy_rules'
  | 'officer_bob'
  | 'nana_halo';

export type InterventionAction = 'none' | 'appeal' | 'coffee_fee' | 'blame_opponent';

export type JudgeProfile = {
  id: JudgeId;
  name: string;
  title: string;
  paperCriteria: string;
  hintText: string;
  assetPath: string;
  stamps: {
    pass: string;
    fail: string;
  };
  isSecret?: boolean;
};

export type DailyMemo = {
  id: string;
  title: string;
  textEn: string;
};

export type DailyTheme = {
  dateKey: string;
  editionNumber: number;
  title: string;
  subtitle: string;
  targetStyles: [StyleTag, StyleTag];
  luckyStyle: StyleTag;
  cursedStyle: StyleTag;
  regexKeywordStyle: StyleTag;
  stage1Memo: DailyMemo;
  round2Amendment: DailyMemo;
  secretVacantR3: boolean;
  judges: [JudgeProfile, JudgeProfile, JudgeProfile];
  roundPanels?: [
    [JudgeProfile, JudgeProfile, JudgeProfile],
    [JudgeProfile, JudgeProfile, JudgeProfile],
    [JudgeProfile, JudgeProfile, JudgeProfile],
  ];
};

export type QuizTallyTriggerKind =
  | 'base'
  | 'speed'
  | 'combo'
  | 'csc_chain'
  | 'csn_chain'
  | 'item_upgrade'
  | 'item_chips'
  | 'item_mult'
  | 'item_xmult'
  | 'item_coins'
  | 'set_bonus'
  | 'carry_buff'
  | 'open_vibe'
  | 'shield'
  | 'exp_ascension'
  | 'absurd_penalty'
  | 'pity_bonus';

export type QuizTallyStep = {
  id: string;
  kind: QuizTallyTriggerKind;
  slot?: ItemSlot;
  itemId?: string;
  label: string;
  badgeText: string;
  chipsAfter: number;
  multAfter: number;
  coinsDelta: number;
  accentColor: string;
  upgradedToLevel?: number;
  element?: GarmentElement;
};

export type QuizTallyBreakdown = {
  quizMode: QuizFormatMode;
  baseChips: number;
  speedChips: number;
  finalChips: number;
  baseMult: number;
  finalMult: number;
  comboStreak: number;
  cscBaseU1: number;
  cscDiffD: number;
  csnRatioQ: number;
  upgradedSlots: GarmentUpgradeEvent[];
  overdrive: boolean;
  exponentialTriggered?: boolean;
  absurdPenaltyTriggered?: boolean;
  pityBonusTriggered?: boolean;
  twistReasonEn?: string;
  twistReasonVi?: string;
  steps: QuizTallyStep[];
};

export type StreetQuizOutcome = {
  npcId: string;
  topic: QuizTopic;
  difficulty: QuizDifficulty;
  questionId: string;
  correct: boolean;
  auraDelta: number;
  coinsEarned: number;
  grantedBuff: AuraBuff | null;
  timeRemainingSec?: number;
  mode?: QuizFormatMode;
  openSmGain?: number;
  openStyleTag?: StyleTag;
  outcomeRollSeed?: number;
};

export type OutfitEvalBreakdown = {
  baseOutfitScore: number;
  themeMatchScore: number;
  setBonusScore: number;
  dominantStyle: StyleTag | null;
  hasFullSetBonus: boolean;
  traitBonusScore: number;
  activeTraitNotes: string[];
  totalOutfitCost: number;
};

export type RunwayContestant = {
  id: string;
  name: string;
  gender: CharacterGender;
  isPlayer: boolean;
  isRedditClone: boolean;
  tierLabel: string;
  equipped: EquippedOutfit;
  auraPoints: number;
  buffs: AuraBuff[];
  hardCorrectCount: number;
  hardAttemptCount: number;
  easyOnlyCount: number;
  wrongQuizCount: number;
  slotLevels?: OutfitUpgradeLevels;
  slotElements?: OutfitSlotElements;
};

export type JudgeSeatVerdict = {
  judgeId: JudgeId;
  judgeName: string;
  judgeDelta: number;
  stamp: string;
  verdictLine: string;
};

export type ContestantRoundScore = {
  contestantId: string;
  name: string;
  isPlayer: boolean;
  isRedditClone: boolean;
  tierLabel: string;
  roundScore: number;
  judgeDelta: number;
  cumulativeScore: number;
  eliminated: boolean;
  stamp: string;
  verdictLine: string;
  panelVerdicts?: [JudgeSeatVerdict, JudgeSeatVerdict, JudgeSeatVerdict];
};

export type RunwayRoundSummary = {
  roundNumber: 1 | 2 | 3;
  roundName: string;
  judge: JudgeProfile;
  judges?: [JudgeProfile, JudgeProfile, JudgeProfile];
  remainingBefore: number;
  remainingAfter: number;
  standings: ContestantRoundScore[];
};

export type MysteryChestTier = 'common' | 'rare' | 'mythic';

export type MysteryChestReward = {
  chestIndex: 0 | 1 | 2;
  tier: MysteryChestTier;
  dropOddsPercent: number;
  item: FashionItem | null;
  bonusCoins: number;
};

export type RunwayResult = {
  finalRank: number;
  totalContestants: number;
  totalScore: number;
  outfitBreakdown: OutfitEvalBreakdown;
  auraScore: number;
  intervention: InterventionAction;
  nanaHaloTriggered: boolean;
  flairUnlocked: string | null;
  rounds: [RunwayRoundSummary, RunwayRoundSummary, RunwayRoundSummary];
  prizeCoins: number;
  streetCoins: number;
  bribeCostCoins: number;
  bribeRefundCoins: number;
  livingExpense: number;
  netCoinsChange: number;
  droppedItem: FashionItem | null;
  victoryChestPending?: boolean;
  slotLevels?: OutfitUpgradeLevels;
  slotElements?: OutfitSlotElements;
  shareText: string;
};

export type OpponentCloneRecord = {
  username: string;
  gender?: CharacterGender;
  equipped: EquippedOutfit;
  auraPoints: number;
  buffs: AuraBuff[];
  hardCorrectCount: number;
  hardAttemptCount?: number;
  wrongQuizCount?: number;
  totalScore: number;
  dateKey: string;
};

export type PlayerProfile = {
  username: string;
  gender: CharacterGender;
  coins: number;
  streak: number;
  bestStreak: number;
  runsToday: number;
  bestRankToday: number | null;
  bestScoreToday: number;
  unlockedItemIds: string[];
  equipped: EquippedOutfit;
  flairs: string[];
  activeFlair?: string | null;
  snoovatarUrl?: string | null;
};

export type LeaderboardEntry = {
  rank: number;
  username: string;
  score: number;
  rankPlaced: number;
  dominantStyle: string;
  streak: number;
  snoovatarUrl?: string | null;
};

export type CommunityPulse = {
  stylistsToday: number;
  nanaBlessingsToday: number;
  topStylist: string | null;
  topScore: number;
};

export type PracticeEditionOption = {
  index: number;
  title: string;
  subtitle: string;
  targetStyles: [StyleTag, StyleTag];
};
