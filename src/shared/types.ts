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

export type QuizDifficulty = 'easy' | 'medium' | 'hard';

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
  accentColor: string;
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
};

export type RunwayRoundSummary = {
  roundNumber: 1 | 2 | 3;
  roundName: string;
  judge: JudgeProfile;
  remainingBefore: number;
  remainingAfter: number;
  standings: ContestantRoundScore[];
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
