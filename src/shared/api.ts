import type {
  CharacterGender,
  CommunityPulse,
  DailyTheme,
  EquippedOutfit,
  InterventionAction,
  LeaderboardEntry,
  MysteryChestReward,
  OpponentCloneRecord,
  PlayerProfile,
  RunwayResult,
  StreetQuizOutcome,
} from './types';

export type ApiErrorResponse = {
  status: 'error';
  message: string;
};

export type InitResponse = {
  status: 'ok';
  postId: string;
  subredditName: string;
  dailyTheme: DailyTheme;
  profile: PlayerProfile;
  clones: OpponentCloneRecord[];
  leaderboard: LeaderboardEntry[];
  pulse: CommunityPulse;
};

export type BuyItemRequest = {
  itemId: string;
};

export type BuyItemResponse = {
  status: 'ok';
  profile: PlayerProfile;
};

export type SaveOutfitRequest = {
  equipped: EquippedOutfit;
  gender?: CharacterGender;
};

export type SaveOutfitResponse = {
  status: 'ok';
  profile: PlayerProfile;
};

export type CompleteRunRequest = {
  equipped: EquippedOutfit;
  gender?: CharacterGender;
  quizOutcomes: StreetQuizOutcome[];
  intervention?: InterventionAction;
  practiceIndex?: number | null;
  runSeed?: number;
};

export type CompleteRunResponse = {
  status: 'ok';
  result: RunwayResult;
  profile: PlayerProfile;
  leaderboard: LeaderboardEntry[];
  pulse: CommunityPulse;
};

export type ClaimChestRequest = {
  chestIndex: 0 | 1 | 2;
};

export type ClaimChestResponse = {
  status: 'ok';
  chosen: MysteryChestReward;
  allChests: [MysteryChestReward, MysteryChestReward, MysteryChestReward];
  profile: PlayerProfile;
};

export type ShareRunRequest = {
  shareText: string;
  note?: string;
};

export type ShareRunResponse = {
  status: 'ok';
  commentId: string;
  postedTopLevel?: boolean;
  message: string;
};
