import type {
  BuyItemResponse,
  ClaimChestResponse,
  CompleteRunResponse,
  InitResponse,
  SaveOutfitResponse,
  ShareRunResponse,
} from '../../shared/api';
import {
  DEFAULT_FEMALE_OUTFIT,
  FASHION_CATALOG,
  STARTER_ITEM_IDS,
  STYLE_LABELS,
  getFashionItem,
} from '../../shared/fashionCatalog';
import {
  STARTING_PLAYER_COINS,
  buildRunwayOpponents,
  getDailyThemeForDate,
  getPracticeThemeByIndex,
  getUtcDateKey,
  hashString,
  rollThreeVictoryChests,
  simulateRunwayContest,
} from '../../shared/gameEngine';
import type {
  CharacterGender,
  CommunityPulse,
  EquippedOutfit,
  InterventionAction,
  LeaderboardEntry,
  OpponentCloneRecord,
  PlayerProfile,
  StreetQuizOutcome,
} from '../../shared/types';

const STORAGE_KEY = 'aurafit:gh_pages_save_v1';

let assetShimInstalled = false;

const normalizeBaseUrl = (rawBase: string | undefined): string => {
  if (!rawBase || rawBase === '/') return '/';
  const withLead = rawBase.startsWith('/') ? rawBase : `/${rawBase}`;
  return withLead.endsWith('/') ? withLead : `${withLead}/`;
};

const rewriteRootAssetUrl = (rawUrl: string, base: string): string => {
  if (base === '/' || !rawUrl) return rawUrl;
  if (
    rawUrl.startsWith('/assets/') ||
    rawUrl === '/snoo.png' ||
    rawUrl === '/favicon.png'
  ) {
    return `${base}${rawUrl.slice(1)}`;
  }
  return rawUrl;
};

/**
 * When hosted on a GitHub Pages subpath (e.g. `/aurafit-daily-runway/`), transparently prefixes
 * root-relative `/assets/...` and `/snoo.png` image URLs with `import.meta.env.BASE_URL`.
 * No-op when `BASE_URL === '/'` (Devvit & local playtest).
 */
export const installPagesAssetBaseShim = (): void => {
  if (assetShimInstalled || typeof window === 'undefined') return;
  const base = normalizeBaseUrl(import.meta.env.BASE_URL);
  if (base === '/') return;
  assetShimInstalled = true;

  const srcDesc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  if (srcDesc && typeof srcDesc.set === 'function' && typeof srcDesc.get === 'function') {
    const origSet = srcDesc.set;
    const origGet = srcDesc.get;
    Object.defineProperty(HTMLImageElement.prototype, 'src', {
      configurable: true,
      enumerable: srcDesc.enumerable ?? true,
      get() {
        return origGet.call(this);
      },
      set(val: string) {
        origSet.call(this, typeof val === 'string' ? rewriteRootAssetUrl(val, base) : val);
      },
    });
  }

  const origSetAttr = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function patchedSetAttribute(name: string, value: string): void {
    if (this instanceof HTMLImageElement && name.toLowerCase() === 'src') {
      origSetAttr.call(this, name, rewriteRootAssetUrl(value, base));
      return;
    }
    origSetAttr.call(this, name, value);
  };
};

export const isStaticPagesMode = (): boolean =>
  import.meta.env.VITE_STATIC_PAGES === 'true';

type StaticPagesState = {
  dateKey: string;
  nanaBlessingsToday: number;
  sharedToday: boolean;
  profile: PlayerProfile;
  pendingChestSeed: number | null;
  clones: OpponentCloneRecord[];
  leaderboard: LeaderboardEntry[];
};

const sanitizeOutfit = (raw: unknown): EquippedOutfit => {
  const base: EquippedOutfit = { ...DEFAULT_FEMALE_OUTFIT };
  if (!raw || typeof raw !== 'object') return base;
  const rec = raw as Record<string, unknown>;
  const migrated: Record<string, unknown> = { ...rec };
  if (migrated.accessory === 'collection_shiba_charms') {
    if (!migrated.shoes || migrated.shoes === DEFAULT_FEMALE_OUTFIT.shoes) {
      migrated.shoes = 'collection_shiba_charms';
    }
    migrated.accessory = DEFAULT_FEMALE_OUTFIT.accessory;
  }
  const slots: Array<keyof EquippedOutfit> = ['head', 'top', 'bottom', 'shoes', 'accessory'];
  for (const slot of slots) {
    const id = migrated[slot];
    if (typeof id === 'string' && getFashionItem(id)?.slot === slot) {
      base[slot] = id;
    }
  }
  return base;
};

const createFreshPagesState = (): StaticPagesState => {
  const dateKey = getUtcDateKey();
  return {
    dateKey,
    nanaBlessingsToday: 1,
    sharedToday: false,
    profile: {
      username: 'Stylist_Web',
      gender: 'female',
      coins: STARTING_PLAYER_COINS,
      streak: 1,
      bestStreak: 1,
      runsToday: 0,
      bestRankToday: null,
      bestScoreToday: 0,
      unlockedItemIds: [...STARTER_ITEM_IDS],
      equipped: { ...DEFAULT_FEMALE_OUTFIT },
      flairs: [],
      activeFlair: null,
      snoovatarUrl: '/snoo.png',
    },
    pendingChestSeed: null,
    clones: [
      {
        username: 'NguyenVanHung',
        gender: 'male',
        equipped: {
          head: 'head_meme_nonla',
          top: 'top_gamer_jacket',
          bottom: 'bot_heritage_peacock',
          shoes: 'shoes_daily_sandals',
          accessory: 'acc_meme_boba_banana',
        },
        auraPoints: 85,
        buffs: [],
        hardCorrectCount: 1,
        hardAttemptCount: 2,
        wrongQuizCount: 0,
        totalScore: 228,
        dateKey,
      },
      {
        username: 'SnooCouture',
        gender: 'female',
        equipped: {
          head: 'head_y2k_cat_phones',
          top: 'top_cozy_sakura',
          bottom: 'bot_y2k_skirt',
          shoes: 'shoes_cyber_boots',
          accessory: 'acc_y2k_wings',
        },
        auraPoints: 70,
        buffs: [],
        hardCorrectCount: 1,
        hardAttemptCount: 1,
        wrongQuizCount: 0,
        totalScore: 204,
        dateKey,
      },
    ],
    leaderboard: [
      {
        rank: 1,
        username: 'NguyenVanHung',
        score: 228,
        rankPlaced: 2,
        dominantStyle: 'Avant-Garde / Odd',
        streak: 3,
        snoovatarUrl: '/snoo.png',
      },
      {
        rank: 2,
        username: 'SnooCouture',
        score: 204,
        rankPlaced: 3,
        dominantStyle: 'Y2K / Pop Idol',
        streak: 2,
        snoovatarUrl: '/snoo.png',
      },
    ],
  };
};

const persistState = (state: StaticPagesState): void => {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage quota restrictions
  }
};

const applyUrlCheatParams = (state: StaticPagesState): StaticPagesState => {
  if (typeof window === 'undefined') return state;
  const params = new URLSearchParams(window.location.search);
  let mutated = false;
  if (params.get('reset') === '1') {
    state = createFreshPagesState();
    mutated = true;
  }
  if (params.get('unlock') === 'all') {
    state.profile.unlockedItemIds = FASHION_CATALOG.map((item) => item.id);
    state.profile.coins = Math.max(state.profile.coins, 2000);
    mutated = true;
  }
  const addCoins = Number(params.get('coins'));
  if (Number.isFinite(addCoins) && addCoins > 0) {
    state.profile.coins += Math.min(100_000, Math.floor(addCoins));
    mutated = true;
  }
  if (mutated) {
    persistState(state);
    try {
      const cleanUrl = `${window.location.pathname}${window.location.hash}`;
      window.history.replaceState(null, '', cleanUrl);
    } catch {
      // Ignore history errors
    }
  }
  return state;
};

const loadState = (): StaticPagesState => {
  let state: StaticPagesState | null = null;
  try {
    if (typeof window !== 'undefined') {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StaticPagesState>;
        if (parsed && parsed.profile && Array.isArray(parsed.leaderboard)) {
          const fresh = createFreshPagesState();
          state = {
            ...fresh,
            ...parsed,
            profile: {
              ...fresh.profile,
              ...parsed.profile,
              equipped: sanitizeOutfit(parsed.profile.equipped),
              unlockedItemIds: Array.isArray(parsed.profile.unlockedItemIds)
                ? parsed.profile.unlockedItemIds.filter((id): id is string => typeof id === 'string')
                : [...STARTER_ITEM_IDS],
            },
          };
        }
      }
    }
  } catch {
    state = null;
  }
  const resolved = applyUrlCheatParams(state ?? createFreshPagesState());
  persistState(resolved);
  return resolved;
};

const buildPulse = (state: StaticPagesState): CommunityPulse => ({
  stylistsToday: state.leaderboard.length,
  nanaBlessingsToday: state.nanaBlessingsToday,
  topStylist: state.leaderboard[0]?.username ?? null,
  topScore: state.leaderboard[0]?.score ?? 0,
});

export const staticPagesApi = {
  init(): InitResponse {
    const state = loadState();
    const dateKey = getUtcDateKey();
    return {
      status: 'ok',
      postId: 'gh-pages-web',
      subredditName: 'AuraFit_Web',
      dailyTheme: getDailyThemeForDate(dateKey),
      profile: state.profile,
      clones: state.clones,
      leaderboard: state.leaderboard,
      pulse: buildPulse(state),
    };
  },

  buyItem(itemId: string): BuyItemResponse {
    const state = loadState();
    const item = getFashionItem(itemId);
    if (!item) throw new Error('Item not found');
    if (state.profile.unlockedItemIds.includes(item.id)) {
      throw new Error('You already own this item');
    }
    if (state.profile.coins < item.price) {
      throw new Error('Not enough coins! Win street quizzes or runway shows first.');
    }
    state.profile.coins -= item.price;
    state.profile.unlockedItemIds.push(item.id);
    state.profile.equipped = {
      ...state.profile.equipped,
      [item.slot]: item.id,
    };
    persistState(state);
    return { status: 'ok', profile: state.profile };
  },

  saveOutfit(equipped: EquippedOutfit, gender?: CharacterGender): SaveOutfitResponse {
    const state = loadState();
    state.profile.equipped = sanitizeOutfit(equipped);
    if (gender === 'male' || gender === 'female') {
      state.profile.gender = gender;
    }
    persistState(state);
    return { status: 'ok', profile: state.profile };
  },

  completeRun(params: {
    equipped: EquippedOutfit;
    gender?: CharacterGender | undefined;
    quizOutcomes: StreetQuizOutcome[];
    intervention: InterventionAction;
    practiceIndex: number | null;
    runSeed?: number | undefined;
  }): CompleteRunResponse {
    const state = loadState();
    const dateKey = getUtcDateKey();
    const isPractice = typeof params.practiceIndex === 'number';
    const activeTheme =
      typeof params.practiceIndex === 'number'
        ? getPracticeThemeByIndex(params.practiceIndex)
        : getDailyThemeForDate(dateKey);
    const playerGender: CharacterGender = params.gender === 'male' ? 'male' : 'female';
    const equipped = sanitizeOutfit(params.equipped);
    state.profile.gender = playerGender;
    state.profile.equipped = equipped;

    const opponents = buildRunwayOpponents(state.clones, state.profile.username);
    const result = simulateRunwayContest({
      playerUsername: state.profile.username,
      playerGender,
      equipped,
      quizOutcomes: params.quizOutcomes,
      opponents,
      dailyTheme: activeTheme,
      unlockedItemIds: state.profile.unlockedItemIds,
      currentCoins: state.profile.coins,
      intervention: params.intervention,
      ...(typeof params.runSeed === 'number' ? { runSeed: params.runSeed } : {}),
    });

    state.profile.coins = Math.max(0, state.profile.coins + result.netCoinsChange);
    state.profile.runsToday += 1;
    state.profile.bestScoreToday = Math.max(state.profile.bestScoreToday, result.totalScore);
    state.profile.bestRankToday =
      state.profile.bestRankToday === null
        ? result.finalRank
        : Math.min(state.profile.bestRankToday, result.finalRank);

    if (result.victoryChestPending) {
      state.pendingChestSeed = hashString(
        `web_chest:${dateKey}:${state.profile.runsToday}:${result.totalScore}:${params.quizOutcomes.length}`
      );
    } else {
      state.pendingChestSeed = null;
      if (result.droppedItem) {
        if (!state.profile.unlockedItemIds.includes(result.droppedItem.id)) {
          state.profile.unlockedItemIds.push(result.droppedItem.id);
        }
      }
    }

    if (result.nanaHaloTriggered) state.nanaBlessingsToday += 1;

    if (!isPractice) {
      const styleLabel = result.outfitBreakdown.dominantStyle
        ? (STYLE_LABELS[result.outfitBreakdown.dominantStyle]?.name ?? 'Daily / Basic')
        : 'Daily / Basic';
      const existing = state.leaderboard.find((e) => e.username === state.profile.username);
      if (existing) {
        existing.score = Math.max(existing.score, result.totalScore);
        existing.rankPlaced = Math.min(existing.rankPlaced, result.finalRank);
        existing.dominantStyle = styleLabel;
      } else {
        state.leaderboard.push({
          rank: 1,
          username: state.profile.username,
          score: result.totalScore,
          rankPlaced: result.finalRank,
          dominantStyle: styleLabel,
          streak: state.profile.streak,
          snoovatarUrl: state.profile.snoovatarUrl ?? null,
        });
      }
      state.leaderboard.sort((a, b) => b.score - a.score);
      state.leaderboard.forEach((e, idx) => {
        e.rank = idx + 1;
      });
    }

    persistState(state);
    return {
      status: 'ok',
      result,
      profile: state.profile,
      leaderboard: state.leaderboard,
      pulse: buildPulse(state),
    };
  },

  claimChest(chestIndex: 0 | 1 | 2): ClaimChestResponse {
    const state = loadState();
    const seed =
      state.pendingChestSeed ?? hashString(`web_fallback:${state.profile.runsToday}:${Date.now()}`);
    const allChests = rollThreeVictoryChests(state.profile.unlockedItemIds, seed);
    const chosen = allChests[chestIndex] ?? allChests[0];

    state.pendingChestSeed = null;
    if (chosen.item) {
      if (!state.profile.unlockedItemIds.includes(chosen.item.id)) {
        state.profile.unlockedItemIds.push(chosen.item.id);
      }
    }
    if (chosen.bonusCoins > 0) {
      state.profile.coins += chosen.bonusCoins;
    }

    persistState(state);
    return { status: 'ok', chosen, allChests, profile: state.profile };
  },

  async shareRun(shareText: string): Promise<ShareRunResponse> {
    const state = loadState();
    state.sharedToday = true;
    persistState(state);
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
    } catch {
      // Clipboard optional in non-secure contexts
    }
    return {
      status: 'ok',
      commentId: 'web-clipboard',
      message: 'Copied Runway Court Transcript to clipboard!',
    };
  },
};
