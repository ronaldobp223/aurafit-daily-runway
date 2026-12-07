import { context, reddit, redis } from '@devvit/web/server';
import {
  DEFAULT_STARTER_OUTFIT,
  STARTER_ITEM_IDS,
  STYLE_LABELS,
  getFashionItem,
} from '../../shared/fashionCatalog';
import {
  STARTING_PLAYER_COINS,
  applyQuizOutcome,
  buildRunwayOpponents,
  getDailyThemeForDate,
  getPracticeThemeByIndex,
  getUtcDateKey,
  hashString,
  rollThreeVictoryChests,
  simulateRunwayContest,
} from '../../shared/gameEngine';
import type {
  AuraBuff,
  CharacterGender,
  CommunityPulse,
  EquippedOutfit,
  InterventionAction,
  LeaderboardEntry,
  MysteryChestReward,
  OpponentCloneRecord,
  PlayerProfile,
  RunwayResult,
  StreetQuizOutcome,
} from '../../shared/types';
import { POST_META_HASH, ensurePinnedRunwayThread } from './post';

const PROFILES_HASH = 'af:profiles';
const STARTING_COINS = STARTING_PLAYER_COINS;

type StoredProfile = {
  username: string;
  gender: CharacterGender;
  coins: number;
  streak: number;
  bestStreak: number;
  lastCompletedDate: string;
  runsTodayDate: string;
  runsToday: number;
  bestRankToday: number | null;
  bestScoreToday: number;
  unlockedItemIds: string[];
  equipped: EquippedOutfit;
  flairs: string[];
  activeFlair: string | null;
  snoovatarUrl: string | null;
  lastShareText: string;
  pendingChestSeed?: number | null;
};

type LeaderboardMeta = {
  username: string;
  score: number;
  rankPlaced: number;
  dominantStyle: string;
  streak: number;
  snoovatarUrl?: string | null;
};

const isRecord = (val: unknown): val is Record<string, unknown> =>
  typeof val === 'object' && val !== null && !Array.isArray(val);

const toT1 = (id: string): `t1_${string}` | null => (id.startsWith('t1_') ? (id as `t1_${string}`) : null);

export const resolvePostDateKey = async (): Promise<string> => {
  const pd = context.postData;
  if (pd && typeof pd.dateKey === 'string' && pd.dateKey.length === 10) {
    return pd.dateKey;
  }
  if (context.postId) {
    const stored = await redis.hGet(POST_META_HASH, `${context.postId}:dateKey`);
    if (stored && stored.length === 10) {
      return stored;
    }
  }
  return getUtcDateKey();
};

export const getActorKey = (): string => {
  if (context.userId) return `u:${context.userId}`;
  if (context.loid) return `loid:${context.loid}`;
  return 'guest';
};

export const resolveSnoovatarUrl = async (username: string): Promise<string | null> => {
  if (context.snoovatar) return context.snoovatar;
  if (!context.userId || !username || username === 'stylist') return null;
  try {
    return (await reddit.getSnoovatarUrl(username)) ?? null;
  } catch {
    return null;
  }
};

const sanitizeOutfit = (raw: unknown, unlockedSet: Set<string>): EquippedOutfit => {
  if (!isRecord(raw)) return { ...DEFAULT_STARTER_OUTFIT };
  const pick = (slotKey: keyof EquippedOutfit, fallback: string): string => {
    const val = raw[slotKey];
    if (typeof val === 'string' && unlockedSet.has(val) && getFashionItem(val)?.slot === slotKey) {
      return val;
    }
    return fallback;
  };
  return {
    head: pick('head', DEFAULT_STARTER_OUTFIT.head),
    top: pick('top', DEFAULT_STARTER_OUTFIT.top),
    bottom: pick('bottom', DEFAULT_STARTER_OUTFIT.bottom),
    shoes: pick('shoes', DEFAULT_STARTER_OUTFIT.shoes),
    accessory: pick('accessory', DEFAULT_STARTER_OUTFIT.accessory),
  };
};

const parseProfile = (raw: string | undefined, username: string, todayKey: string): StoredProfile => {
  const defaultUnlocked = [...STARTER_ITEM_IDS];
  const empty: StoredProfile = {
    username,
    gender: 'female',
    coins: STARTING_COINS,
    streak: 0,
    bestStreak: 0,
    lastCompletedDate: '',
    runsTodayDate: todayKey,
    runsToday: 0,
    bestRankToday: null,
    bestScoreToday: 0,
    unlockedItemIds: defaultUnlocked,
    equipped: { ...DEFAULT_STARTER_OUTFIT },
    flairs: [],
    activeFlair: null,
    snoovatarUrl: context.snoovatar ?? null,
    lastShareText: '',
  };
  if (!raw) return empty;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return empty;
    const unlockedRaw = Array.isArray(parsed.unlockedItemIds)
      ? parsed.unlockedItemIds.filter((x): x is string => typeof x === 'string' && Boolean(getFashionItem(x)))
      : [];
    const unlockedSet = new Set<string>([...STARTER_ITEM_IDS, ...unlockedRaw]);
    const flairs = Array.isArray(parsed.flairs)
      ? parsed.flairs.filter((x): x is string => typeof x === 'string')
      : [];
    const sameDay = parsed.runsTodayDate === todayKey;

    return {
      username,
      gender: parsed.gender === 'male' ? 'male' : 'female',
      coins: typeof parsed.coins === 'number' && parsed.coins >= 0 ? Math.round(parsed.coins) : STARTING_COINS,
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      lastCompletedDate:
        typeof parsed.lastCompletedDate === 'string' ? parsed.lastCompletedDate : '',
      runsTodayDate: todayKey,
      runsToday: sameDay && typeof parsed.runsToday === 'number' ? parsed.runsToday : 0,
      bestRankToday:
        sameDay && typeof parsed.bestRankToday === 'number' ? parsed.bestRankToday : null,
      bestScoreToday:
        sameDay && typeof parsed.bestScoreToday === 'number' ? parsed.bestScoreToday : 0,
      unlockedItemIds: Array.from(unlockedSet),
      equipped: sanitizeOutfit(parsed.equipped, unlockedSet),
      flairs,
      activeFlair: typeof parsed.activeFlair === 'string' ? parsed.activeFlair : null,
      snoovatarUrl:
        context.snoovatar ??
        (typeof parsed.snoovatarUrl === 'string' ? parsed.snoovatarUrl : null),
      lastShareText: typeof parsed.lastShareText === 'string' ? parsed.lastShareText : '',
      pendingChestSeed:
        typeof parsed.pendingChestSeed === 'number' ? parsed.pendingChestSeed : null,
    };
  } catch {
    return empty;
  }
};

const loadStoredProfileWithMigration = async (
  actorKey: string,
  username: string,
  dateKey: string
): Promise<StoredProfile> => {
  const raw = await redis.hGet(PROFILES_HASH, actorKey);

  // Seamless anonymous-to-logged-in wardrobe & coin handoff
  if (!raw && context.userId && context.loid) {
    const guestRaw = await redis.hGet(PROFILES_HASH, `loid:${context.loid}`);
    if (guestRaw) {
      const migrated = parseProfile(guestRaw, username, dateKey);
      await redis.hSet(PROFILES_HASH, { [actorKey]: JSON.stringify(migrated) });
      return migrated;
    }
  }

  return parseProfile(raw, username, dateKey);
};

const toPublicProfile = (p: StoredProfile): PlayerProfile => ({
  username: p.username,
  gender: p.gender,
  coins: p.coins,
  streak: p.streak,
  bestStreak: p.bestStreak,
  runsToday: p.runsToday,
  bestRankToday: p.bestRankToday,
  bestScoreToday: p.bestScoreToday,
  unlockedItemIds: p.unlockedItemIds,
  equipped: p.equipped,
  flairs: p.flairs,
  activeFlair: p.activeFlair,
  snoovatarUrl: p.snoovatarUrl,
});

const isYesterday = (prevDate: string, todayDate: string): boolean => {
  if (!prevDate) return false;
  const p = Date.parse(`${prevDate}T00:00:00Z`);
  const t = Date.parse(`${todayDate}T00:00:00Z`);
  if (Number.isNaN(p) || Number.isNaN(t)) return false;
  return Math.round((t - p) / 86400000) === 1;
};

export const getPlayerProfile = async (
  actorKey: string,
  username: string,
  dateKey: string
): Promise<PlayerProfile> => {
  const profile = await loadStoredProfileWithMigration(actorKey, username, dateKey);
  if (!profile.snoovatarUrl) {
    profile.snoovatarUrl = await resolveSnoovatarUrl(username);
  }
  return toPublicProfile(profile);
};

export const buyFashionItem = async (
  actorKey: string,
  username: string,
  dateKey: string,
  itemId: string
): Promise<PlayerProfile> => {
  const item = getFashionItem(itemId);
  if (!item) {
    throw new Error('Item not found in catalog');
  }
  const profile = await loadStoredProfileWithMigration(actorKey, username, dateKey);

  if (profile.unlockedItemIds.includes(item.id)) {
    throw new Error('You already own this item');
  }
  if (profile.coins < item.price) {
    throw new Error('Not enough coins! Win street quizzes or runway shows first.');
  }

  profile.coins -= item.price;
  profile.unlockedItemIds.push(item.id);
  profile.equipped = {
    ...profile.equipped,
    [item.slot]: item.id,
  };

  await redis.hSet(PROFILES_HASH, {
    [actorKey]: JSON.stringify(profile),
  });

  return toPublicProfile(profile);
};

export const saveEquippedOutfit = async (
  actorKey: string,
  username: string,
  dateKey: string,
  equipped: EquippedOutfit,
  gender?: CharacterGender
): Promise<PlayerProfile> => {
  const profile = await loadStoredProfileWithMigration(actorKey, username, dateKey);
  const unlockedSet = new Set(profile.unlockedItemIds);
  profile.equipped = sanitizeOutfit(equipped, unlockedSet);
  if (gender === 'male' || gender === 'female') {
    profile.gender = gender;
  }

  await redis.hSet(PROFILES_HASH, {
    [actorKey]: JSON.stringify(profile),
  });
  return toPublicProfile(profile);
};

export const getDailyClones = async (dateKey: string): Promise<OpponentCloneRecord[]> => {
  const key = `af:clones:${dateKey}`;
  const all = await redis.hGetAll(key);
  const list: OpponentCloneRecord[] = [];
  for (const val of Object.values(all)) {
    try {
      const parsed = JSON.parse(val) as OpponentCloneRecord;
      if (parsed && typeof parsed.username === 'string' && parsed.equipped) {
        list.push(parsed);
      }
    } catch {
      // Ignore malformed clone entry
    }
  }
  list.sort((a, b) => b.totalScore - a.totalScore);
  return list.slice(0, 12);
};

export const getDailyLeaderboard = async (dateKey: string): Promise<LeaderboardEntry[]> => {
  const lbKey = `af:lb:${dateKey}`;
  const metaKey = `af:lb_meta:${dateKey}`;
  const rows = await redis.zRange(lbKey, 0, 9, { by: 'rank', reverse: true });
  if (rows.length === 0) return [];

  const members = rows.map((r) => r.member);
  const metas = await redis.hMGet(metaKey, members);

  return rows.map((row, idx) => {
    const rawMeta = metas[idx];
    let meta: LeaderboardMeta = {
      username: row.member,
      score: Math.round(row.score),
      rankPlaced: 1,
      dominantStyle: 'Daily / Casual',
      streak: 1,
      snoovatarUrl: null,
    };
    if (rawMeta) {
      try {
        const parsed = JSON.parse(rawMeta) as Partial<LeaderboardMeta>;
        meta = {
          username: typeof parsed.username === 'string' ? parsed.username : row.member,
          score: Math.round(row.score),
          rankPlaced: typeof parsed.rankPlaced === 'number' ? parsed.rankPlaced : 1,
          dominantStyle:
            typeof parsed.dominantStyle === 'string' ? parsed.dominantStyle : 'Daily / Casual',
          streak: typeof parsed.streak === 'number' ? parsed.streak : 1,
          snoovatarUrl: typeof parsed.snoovatarUrl === 'string' ? parsed.snoovatarUrl : null,
        };
      } catch {
        // Fallback to default meta
      }
    }
    return {
      rank: idx + 1,
      username: meta.username,
      score: meta.score,
      rankPlaced: meta.rankPlaced,
      dominantStyle: meta.dominantStyle,
      streak: meta.streak,
      snoovatarUrl: meta.snoovatarUrl ?? null,
    };
  });
};

export const getCommunityPulse = async (
  dateKey: string,
  leaderboard?: LeaderboardEntry[]
): Promise<CommunityPulse> => {
  const lb = leaderboard ?? (await getDailyLeaderboard(dateKey));
  const lbKey = `af:lb:${dateKey}`;
  const pulseKey = `af:pulse:${dateKey}`;

  const [stylistsCount, nanaRaw] = await Promise.all([
    redis.zCard(lbKey),
    redis.hGet(pulseKey, 'nanaBlessings'),
  ]);

  const top = lb[0];
  return {
    stylistsToday: Math.max(stylistsCount, lb.length),
    nanaBlessingsToday: nanaRaw ? Number.parseInt(nanaRaw, 10) || 0 : 0,
    topStylist: top ? top.username : null,
    topScore: top ? top.score : 0,
  };
};

const formatSubredditFlair = (
  finalRank: number,
  nanaHaloTriggered: boolean,
  streak: number
): string => {
  const title =
    finalRank === 1
      ? '👑 Runway Sovereign'
      : nanaHaloTriggered
        ? '✨ Blessed by Nana Halo'
        : finalRank <= 3
          ? '💃 Runway Finalist'
          : '🧵 Street Stylist';
  return streak >= 2 ? `${title} • 🔥${streak}d` : title;
};

export const completeRunAndPersist = async (params: {
  actorKey: string;
  username: string;
  dateKey: string;
  equipped: EquippedOutfit;
  gender?: CharacterGender;
  quizOutcomes: StreetQuizOutcome[];
  intervention?: InterventionAction;
  practiceIndex?: number | null;
  runSeed?: number;
}): Promise<{
  result: RunwayResult;
  profile: PlayerProfile;
  leaderboard: LeaderboardEntry[];
  pulse: CommunityPulse;
}> => {
  const profile = await loadStoredProfileWithMigration(
    params.actorKey,
    params.username,
    params.dateKey
  );
  const unlockedSet = new Set(profile.unlockedItemIds);
  const safeEquipped = sanitizeOutfit(params.equipped, unlockedSet);
  const activeGender: CharacterGender =
    params.gender === 'male' || params.gender === 'female' ? params.gender : profile.gender;
  profile.gender = activeGender;
  const safeOutcomes = params.quizOutcomes.slice(0, 8);
  const intervention: InterventionAction =
    params.intervention === 'appeal' ||
    params.intervention === 'coffee_fee' ||
    params.intervention === 'blame_opponent'
      ? params.intervention
      : 'none';

  const isPractice = typeof params.practiceIndex === 'number';
  const activeTheme = isPractice
    ? getPracticeThemeByIndex(params.practiceIndex!)
    : getDailyThemeForDate(params.dateKey);

  const clones = await getDailyClones(params.dateKey);
  const opponents = buildRunwayOpponents(clones, params.username);

  const result = simulateRunwayContest({
    playerUsername: params.username,
    playerGender: activeGender,
    equipped: safeEquipped,
    quizOutcomes: safeOutcomes,
    opponents,
    dailyTheme: activeTheme,
    unlockedItemIds: profile.unlockedItemIds,
    currentCoins: profile.coins,
    intervention,
    ...(typeof params.runSeed === 'number' ? { runSeed: params.runSeed } : {}),
  });

  // Always grant coins, save equipped fit, and stage 3-Chest Victory pick when finalRank === 1!
  profile.coins = Math.max(0, profile.coins + result.netCoinsChange);
  profile.equipped = safeEquipped;
  profile.lastShareText = result.shareText;
  if (result.finalRank === 1) {
    profile.pendingChestSeed = hashString(
      `chest:${params.dateKey}:${params.username}:${profile.runsToday}:${Date.now()}`
    );
  } else {
    profile.pendingChestSeed = null;
  }

  if (result.droppedItem && !profile.unlockedItemIds.includes(result.droppedItem.id)) {
    profile.unlockedItemIds.push(result.droppedItem.id);
  }
  if (result.flairUnlocked && !profile.flairs.includes(result.flairUnlocked)) {
    profile.flairs.push(result.flairUnlocked);
  }

  const snoovatarUrl = (await resolveSnoovatarUrl(params.username)) ?? profile.snoovatarUrl;
  profile.snoovatarUrl = snoovatarUrl;

  if (!isPractice) {
    profile.runsToday += 1;
    profile.bestScoreToday = Math.max(profile.bestScoreToday, result.totalScore);
    profile.bestRankToday =
      profile.bestRankToday === null
        ? result.finalRank
        : Math.min(profile.bestRankToday, result.finalRank);

    if (profile.lastCompletedDate !== params.dateKey) {
      profile.streak = isYesterday(profile.lastCompletedDate, params.dateKey)
        ? profile.streak + 1
        : 1;
      profile.bestStreak = Math.max(profile.bestStreak, profile.streak);
      profile.lastCompletedDate = params.dateKey;
    }

    // Award genuine Reddit Subreddit User Flair when signed in
    if (context.subredditName && context.userId && params.username && params.username !== 'stylist') {
      const flairText = formatSubredditFlair(
        profile.bestRankToday ?? result.finalRank,
        result.nanaHaloTriggered,
        profile.streak
      );
      try {
        await reddit.setUserFlair({
          subredditName: context.subredditName,
          username: params.username,
          text: flairText,
        });
        profile.activeFlair = flairText;
      } catch (flairErr) {
        console.warn('Could not set subreddit user flair (non-fatal):', flairErr);
      }
    }

    // Reconstruct buffs & quiz stats for Reddit Opponent Clone record
    let auraPts = 0;
    let buffs: AuraBuff[] = [];
    let hardCount = 0;
    let hardAttemptCount = 0;
    let wrongQuizCount = 0;
    for (const q of safeOutcomes) {
      const out = applyQuizOutcome(auraPts, buffs, safeEquipped, q.topic, q.difficulty, q.correct);
      auraPts = out.nextAura;
      buffs = out.nextBuffs;
      if (q.difficulty === 'hard') hardAttemptCount += 1;
      if (q.correct && q.difficulty === 'hard') hardCount += 1;
      if (!q.correct) wrongQuizCount += 1;
    }

    const dominantLabel = result.outfitBreakdown.dominantStyle
      ? STYLE_LABELS[result.outfitBreakdown.dominantStyle].name
      : 'Eclectic Mix';

    const cloneRecord: OpponentCloneRecord = {
      username: params.username,
      gender: activeGender,
      equipped: safeEquipped,
      auraPoints: auraPts,
      buffs,
      hardCorrectCount: hardCount,
      hardAttemptCount,
      wrongQuizCount,
      totalScore: result.totalScore,
      dateKey: params.dateKey,
    };

    const lbKey = `af:lb:${params.dateKey}`;
    const metaKey = `af:lb_meta:${params.dateKey}`;
    const cloneKey = `af:clones:${params.dateKey}`;
    const pulseKey = `af:pulse:${params.dateKey}`;

    const writes: Promise<unknown>[] = [
      redis.hSet(PROFILES_HASH, { [params.actorKey]: JSON.stringify(profile) }),
      redis.hSet(cloneKey, { [params.actorKey]: JSON.stringify(cloneRecord) }),
      redis.zAdd(lbKey, { member: params.actorKey, score: profile.bestScoreToday }),
      redis.hSet(metaKey, {
        [params.actorKey]: JSON.stringify({
          username: params.username,
          score: profile.bestScoreToday,
          rankPlaced: profile.bestRankToday ?? result.finalRank,
          dominantStyle: dominantLabel,
          streak: profile.streak,
          snoovatarUrl,
        }),
      }),
    ];
    if (result.nanaHaloTriggered) {
      writes.push(redis.hIncrBy(pulseKey, 'nanaBlessings', 1));
    }
    await Promise.all(writes);
  } else {
    await redis.hSet(PROFILES_HASH, { [params.actorKey]: JSON.stringify(profile) });
  }

  const leaderboard = await getDailyLeaderboard(params.dateKey);
  const pulse = await getCommunityPulse(params.dateKey, leaderboard);
  return {
    result,
    profile: toPublicProfile(profile),
    leaderboard,
    pulse,
  };
};

export const claimVictoryChest = async (params: {
  actorKey: string;
  username: string;
  dateKey: string;
  chestIndex: 0 | 1 | 2;
}): Promise<{
  chosen: MysteryChestReward;
  allChests: [MysteryChestReward, MysteryChestReward, MysteryChestReward];
  profile: PlayerProfile;
}> => {
  const profile = await loadStoredProfileWithMigration(
    params.actorKey,
    params.username,
    params.dateKey
  );
  const seed =
    profile.pendingChestSeed ??
    hashString(`chest-fallback:${params.dateKey}:${params.username}:${Date.now()}`);
  const allChests = rollThreeVictoryChests(profile.unlockedItemIds, seed);
  const safeIdx: 0 | 1 | 2 =
    params.chestIndex === 0 || params.chestIndex === 1 || params.chestIndex === 2
      ? params.chestIndex
      : 0;
  const chosen = allChests[safeIdx];

  if (chosen.item && !profile.unlockedItemIds.includes(chosen.item.id)) {
    profile.unlockedItemIds.push(chosen.item.id);
  }
  if (chosen.bonusCoins > 0) {
    profile.coins += chosen.bonusCoins;
  }
  profile.pendingChestSeed = null;

  await redis.hSet(PROFILES_HASH, {
    [params.actorKey]: JSON.stringify(profile),
  });

  return {
    chosen,
    allChests,
    profile: toPublicProfile(profile),
  };
};

export const shareRunComment = async (params: {
  shareText: string;
  note?: string;
}): Promise<{ commentId: string; postedTopLevel: boolean; message: string }> => {
  if (!context.postId) {
    throw new Error('Missing post context.');
  }
  if (!context.userId) {
    throw new Error('Sign in to Reddit to post your Runway Court Transcript to the comments.');
  }

  const alreadyShared = await redis.hGet(`af:shared:${context.postId}`, context.userId);
  if (alreadyShared) {
    throw new Error('You already shared your Runway Court Transcript on this post!');
  }

  const dateKey = await resolvePostDateKey();
  const dailyTheme = getDailyThemeForDate(dateKey);
  const username = context.username ?? (await reddit.getCurrentUsername()) ?? 'stylist';
  const profile = await loadStoredProfileWithMigration(getActorKey(), username, dateKey);

  const baseTranscript =
    profile.lastShareText.trim().length > 0
      ? profile.lastShareText.trim()
      : params.shareText.trim().slice(0, 600);
  if (!baseTranscript) {
    throw new Error('Finish a Runway show first before sharing your transcript!');
  }

  const cleanNote = params.note?.trim().slice(0, 220) ?? '';
  const hasNote = cleanNote.length > 0;
  const commentBody = hasNote ? `${baseTranscript}\n\n💬 ${cleanNote}` : baseTranscript;

  let targetId: `t1_${string}` | `t3_${string}` = context.postId;
  if (!hasNote) {
    const pinnedRaw = await ensurePinnedRunwayThread(
      context.postId,
      dailyTheme.editionNumber,
      dailyTheme.title
    );
    const t1 = pinnedRaw ? toT1(pinnedRaw) : null;
    if (!t1) {
      throw new Error(
        'Debrief thread is initializing — add a short note above to post a top-level comment!'
      );
    }
    targetId = t1;
  }

  const comment = await reddit.submitComment({
    id: targetId,
    text: commentBody,
    runAs: 'USER',
  });

  await redis.hSet(`af:shared:${context.postId}`, {
    [context.userId]: comment.id,
  });

  return {
    commentId: comment.id,
    postedTopLevel: hasNote,
    message: hasNote
      ? 'Posted your Runway Court Transcript & note to the thread!'
      : 'Posted your Runway Court Transcript under the pinned Debrief thread!',
  };
};
