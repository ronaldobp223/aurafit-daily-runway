import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_CLIENT = path.join(ROOT_DIR, 'dist', 'client');
const STATE_FILE = path.join(os.tmpdir(), 'aurafit-local-playtest-v2.json');

const {
  DEFAULT_FEMALE_OUTFIT,
  FASHION_CATALOG,
  STARTER_ITEM_IDS,
  STYLE_LABELS,
  getFashionItem,
} = await import(pathToFileURL(path.join(ROOT_DIR, 'src/shared/fashionCatalog.ts')).href);

const {
  STARTING_PLAYER_COINS,
  buildRunwayOpponents,
  getDailyThemeForDate,
  getPracticeThemeByIndex,
  getUtcDateKey,
  hashString,
  rollThreeVictoryChests,
  simulateRunwayContest,
} = await import(pathToFileURL(path.join(ROOT_DIR, 'src/shared/gameEngine.ts')).href);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};

const createFreshState = () => {
  const dateKey = getUtcDateKey();
  return {
    dateKey,
    nanaBlessingsToday: 1,
    sharedToday: false,
    profile: {
      username: 'You_Playtester',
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

const sanitizePlaytestOutfit = (raw) => {
  const base = { ...DEFAULT_FEMALE_OUTFIT };
  if (!raw || typeof raw !== 'object') return base;
  const migrated = { ...raw };
  if (migrated.accessory === 'collection_shiba_charms') {
    if (!migrated.shoes || migrated.shoes === DEFAULT_FEMALE_OUTFIT.shoes) {
      migrated.shoes = 'collection_shiba_charms';
    }
    migrated.accessory = DEFAULT_FEMALE_OUTFIT.accessory;
  }
  for (const slot of ['head', 'top', 'bottom', 'shoes', 'accessory']) {
    const id = migrated[slot];
    if (typeof id === 'string' && getFashionItem(id)?.slot === slot) {
      base[slot] = id;
    }
  }
  return base;
};

const loadState = () => {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
      if (parsed && parsed.profile && Array.isArray(parsed.leaderboard)) {
        parsed.profile.equipped = sanitizePlaytestOutfit(parsed.profile.equipped);
        return parsed;
      }
    }
  } catch {
    // Ignore corrupted state file
  }
  return createFreshState();
};

let state = loadState();

const persistState = () => {
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch {
    // Ignore write errors
  }
};

const readJson = (req) =>
  new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });

const sendJson = (res, code, data) => {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
};

const redirect = (res, location) => {
  res.writeHead(302, { Location: location });
  res.end();
};

const buildPulse = () => ({
  stylistsToday: state.leaderboard.length,
  nanaBlessingsToday: state.nanaBlessingsToday,
  topStylist: state.leaderboard[0]?.username ?? null,
  topScore: state.leaderboard[0]?.score ?? 0,
});

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  const dateKey = getUtcDateKey();

  // Handy local playtest shortcuts
  if (urlPath === '/reset') {
    state = createFreshState();
    persistState();
    return redirect(res, '/game.html');
  }
  if (urlPath === '/cheat/coins') {
    state.profile.coins += 1000;
    persistState();
    return redirect(res, '/game.html');
  }
  if (urlPath === '/cheat/unlock-all') {
    state.profile.unlockedItemIds = FASHION_CATALOG.map((i) => i.id);
    state.profile.coins += 500;
    persistState();
    return redirect(res, '/game.html');
  }

  if (urlPath === '/api/init' && req.method === 'GET') {
    return sendJson(res, 200, {
      status: 'ok',
      postId: 't3_local_playtest',
      subredditName: 'AuraFitPlaytest',
      dailyTheme: getDailyThemeForDate(dateKey),
      profile: state.profile,
      clones: state.clones,
      leaderboard: state.leaderboard,
      pulse: buildPulse(),
    });
  }

  if (urlPath === '/api/shop/buy' && req.method === 'POST') {
    const body = await readJson(req);
    const item = getFashionItem(body.itemId);
    if (!item) return sendJson(res, 400, { status: 'error', message: 'Item not found' });
    if (state.profile.unlockedItemIds.includes(item.id)) {
      return sendJson(res, 400, { status: 'error', message: 'You already own this item' });
    }
    if (state.profile.coins < item.price) {
      return sendJson(res, 400, {
        status: 'error',
        message: 'Not enough coins! Win street quizzes or runway shows first.',
      });
    }
    state.profile.coins -= item.price;
    state.profile.unlockedItemIds.push(item.id);
    state.profile.equipped = {
      ...state.profile.equipped,
      [item.slot]: item.id,
    };
    persistState();
    return sendJson(res, 200, { status: 'ok', profile: state.profile });
  }

  if (urlPath === '/api/outfit/save' && req.method === 'POST') {
    const body = await readJson(req);
    if (body.equipped) state.profile.equipped = body.equipped;
    if (body.gender === 'male' || body.gender === 'female') {
      state.profile.gender = body.gender;
    }
    persistState();
    return sendJson(res, 200, { status: 'ok', profile: state.profile });
  }

  if (urlPath === '/api/run/complete' && req.method === 'POST') {
    const body = await readJson(req);
    const isPractice = typeof body.practiceIndex === 'number';
    const activeTheme = isPractice
      ? getPracticeThemeByIndex(body.practiceIndex)
      : getDailyThemeForDate(dateKey);
    const playerGender = body.gender === 'male' ? 'male' : 'female';
    const equipped = body.equipped || state.profile.equipped;
    state.profile.gender = playerGender;
    state.profile.equipped = equipped;

    const opponents = buildRunwayOpponents(state.clones, state.profile.username);
    const result = simulateRunwayContest({
      playerUsername: state.profile.username,
      playerGender,
      equipped,
      quizOutcomes: body.quizOutcomes || [],
      opponents,
      dailyTheme: activeTheme,
      unlockedItemIds: state.profile.unlockedItemIds,
      currentCoins: state.profile.coins,
      intervention: body.intervention || 'none',
      ...(typeof body.runSeed === 'number' ? { runSeed: body.runSeed } : {}),
    });

    state.profile.coins = Math.max(0, state.profile.coins + result.netCoinsChange);
    if (result.finalRank === 1) {
      state.pendingChestSeed = hashString(`local-chest:${Date.now()}:${state.profile.runsToday}`);
    } else {
      state.pendingChestSeed = null;
    }
    if (result.flairUnlocked && !state.profile.flairs.includes(result.flairUnlocked)) {
      state.profile.flairs.push(result.flairUnlocked);
    }

    if (!isPractice) {
      state.profile.runsToday += 1;
      state.profile.bestRankToday =
        state.profile.bestRankToday === null
          ? result.finalRank
          : Math.min(state.profile.bestRankToday, result.finalRank);
      state.profile.bestScoreToday = Math.max(state.profile.bestScoreToday, result.totalScore);

      const rankForFlair = state.profile.bestRankToday ?? result.finalRank;
      const baseTitle =
        rankForFlair === 1
          ? '👑 Runway Sovereign'
          : result.nanaHaloTriggered
            ? '✨ Blessed by Nana Halo'
            : rankForFlair <= 3
              ? '💃 Runway Finalist'
              : '🧵 Street Stylist';
      state.profile.activeFlair = `${baseTitle} • 🔥${state.profile.streak}d`;
      if (result.nanaHaloTriggered) state.nanaBlessingsToday += 1;

      const styleName = result.outfitBreakdown.dominantStyle
        ? STYLE_LABELS[result.outfitBreakdown.dominantStyle].name
        : 'Eclectic Mix';
      const existing = state.leaderboard.find((l) => l.username === state.profile.username);
      if (existing) {
        existing.score = state.profile.bestScoreToday;
        existing.rankPlaced = state.profile.bestRankToday;
        existing.dominantStyle = styleName;
      } else {
        state.leaderboard.push({
          rank: 1,
          username: state.profile.username,
          score: state.profile.bestScoreToday,
          rankPlaced: state.profile.bestRankToday,
          dominantStyle: styleName,
          streak: state.profile.streak,
          snoovatarUrl: '/snoo.png',
        });
      }
      state.leaderboard.sort((a, b) => b.score - a.score);
      state.leaderboard.forEach((l, idx) => {
        l.rank = idx + 1;
      });
    }

    persistState();
    return sendJson(res, 200, {
      status: 'ok',
      result,
      profile: state.profile,
      leaderboard: state.leaderboard,
      pulse: buildPulse(),
    });
  }

  if (urlPath === '/api/run/claim-chest' && req.method === 'POST') {
    const body = await readJson(req);
    const seed =
      state.pendingChestSeed || hashString(`local-chest-fallback:${Date.now()}`);
    const allChests = rollThreeVictoryChests(state.profile.unlockedItemIds, seed);
    const idx =
      body.chestIndex === 0 || body.chestIndex === 1 || body.chestIndex === 2
        ? body.chestIndex
        : 0;
    const chosen = allChests[idx];
    if (chosen.item && !state.profile.unlockedItemIds.includes(chosen.item.id)) {
      state.profile.unlockedItemIds.push(chosen.item.id);
    }
    if (chosen.bonusCoins > 0) {
      state.profile.coins += chosen.bonusCoins;
    }
    state.pendingChestSeed = null;
    persistState();
    return sendJson(res, 200, {
      status: 'ok',
      chosen,
      allChests,
      profile: state.profile,
    });
  }

  if (urlPath === '/api/share' && req.method === 'POST') {
    const body = await readJson(req);
    const hasNote = Boolean(body.note && String(body.note).trim().length > 0);
    return sendJson(res, 200, {
      status: 'ok',
      commentId: 't1_local_preview',
      postedTopLevel: hasNote,
      message: hasNote
        ? 'Local Playtest: Would post your Transcript + note top-level on Reddit!'
        : 'Local Playtest: Would post your Transcript under the pinned Debrief comment!',
    });
  }

  const safePath = urlPath === '/' ? 'splash.html' : urlPath.replace(/^\/+/, '');
  const fullPath = path.join(DIST_CLIENT, safePath);
  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
    const ext = path.extname(fullPath);
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    });
    fs.createReadStream(fullPath).pipe(res);
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

const port = Number(process.env.PORT || 4179);
server.listen(port, '127.0.0.1', () => {
  console.log(`\n✨ AuraFit Local Playtest Server is LIVE!`);
  console.log(`   👉 Splash Feed Card:  http://localhost:${port}/`);
  console.log(`   👉 Direct Game View:  http://localhost:${port}/game.html`);
  console.log(`   💰 Cheat +1000 Coins: http://localhost:${port}/cheat/coins`);
  console.log(`   🧥 Unlock All ${FASHION_CATALOG.length}: http://localhost:${port}/cheat/unlock-all`);
  console.log(`   🔄 Reset Fresh Save:  http://localhost:${port}/reset\n`);
});
