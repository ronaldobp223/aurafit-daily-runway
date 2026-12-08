import { DEFAULT_STARTER_OUTFIT, getFashionItem } from './fashionCatalog.ts';
import type {
  DailyMemo,
  DailyTheme,
  EquippedOutfit,
  FashionItem,
  InterventionAction,
  JudgeId,
  JudgeProfile,
  OutfitEvalBreakdown,
  RunwayContestant,
  StyleTag,
} from './types.ts';

export const JUDGES_COUNCIL: JudgeProfile[] = [
  {
    id: 'red_tape',
    name: 'Commissioner Red-Tape',
    title: 'Director of Runway Permits & Fire Safety',
    paperCriteria: 'Theme Alignment & Set Completeness',
    hintText: 'Treats runway like City Hall: loves totes/Grounded, hates 3+ mixed styles, accepts Coffee Fee.',
    assetPath: '/assets/npcs/judge_red_tape.png',
    stamps: { pass: 'NOTARIZED', fail: 'FORM MISSING' },
  },
  {
    id: 'hoa_brenda',
    name: 'HOA President Brenda',
    title: 'Self-Appointed Neighborhood Watch',
    paperCriteria: 'Approachability & Budget Harmony',
    hintText: 'Rewards frugal looks (<=400c), fines luxury flexing (>=1100c) unless Spotlight. NEVER bribe her!',
    assetPath: '/assets/npcs/judge_hoa_brenda.png',
    stamps: { pass: 'GOOD NEIGHBOR', fail: 'HOA FINED' },
  },
  {
    id: 'moonbeam',
    name: 'Mystic Moonbeam',
    title: 'Mercury Retrograde Consultant',
    paperCriteria: 'Cosmic Alignment & Spiritual Vibes',
    hintText: 'Picks a Lucky & Cursed style daily; loves Wild/Cozy, terrified of Science (Genius) appeals!',
    assetPath: '/assets/npcs/judge_moonbeam.png',
    stamps: { pass: 'NAMASTE', fail: 'BAD VIBES' },
  },
  {
    id: 'hr_susan',
    name: 'VP Susan (HR & KPIs)',
    title: 'Chief Synergy Officer',
    paperCriteria: 'Growth Mindset & Runway ROI',
    hintText: 'Penalizes Easy-only quizzes, promotes anyone who attempts a Hard quiz! Loves Blame Opponent.',
    assetPath: '/assets/npcs/judge_hr_susan.png',
    stamps: { pass: 'PROMOTED', fail: 'PIP ISSUED' },
  },
  {
    id: 'automod',
    name: 'AutoMod-9000',
    title: 'Glitchy Subreddit Moderation Bot',
    paperCriteria: 'Algorithmic Compliance & Originality',
    hintText: 'Shadowbans starter/repost gear, pins Cyber & daily keyword matches. Crashes on Viral/Genius Appeal!',
    assetPath: '/assets/npcs/judge_automod.png',
    stamps: { pass: 'PINNED', fail: 'SHADOWBANNED' },
  },
  {
    id: 'bella_ego',
    name: 'Bella Von Ego',
    title: 'Bitter Ex-Champion Turned Gatekeeper',
    paperCriteria: 'Star Power & Camera Magnetism',
    hintText: 'Envies Round 1–2 leaders (-20), flips to +32 for Y2K/Elegant + Spotlight or Espresso Tribute.',
    assetPath: '/assets/npcs/judge_bella_ego.png',
    stamps: { pass: 'ICONIC', fail: 'UPSTAGED' },
  },
  {
    id: 'monsieur_void',
    name: 'Monsieur Void',
    title: 'Starving Post-Modern Art Critic',
    paperCriteria: 'Avant-Garde Disruption & Depth',
    hintText: 'Hates uniform 4+ sets, worships chaotic 3+ style mixes with Odd items. Despises Blame Opponent!',
    assetPath: '/assets/npcs/judge_monsieur_void.png',
    stamps: { pass: 'MASTERPIECE', fail: 'DERIVATIVE' },
  },
  {
    id: 'timmy_rules',
    name: 'Rules Lawyer Timmy',
    title: 'Pedantic Hall-Monitor & Tax Auditor',
    paperCriteria: 'Technical Accuracy & Asset-to-Aura Ratio',
    hintText: 'Audits high Aura on cheap outfits, fines mismatched weather gear, rewards honest Quiz misses!',
    assetPath: '/assets/npcs/judge_timmy_rules.png',
    stamps: { pass: 'HONESTY PASS', fail: 'AUDITED' },
  },
  {
    id: 'officer_bob',
    name: 'Officer Bob',
    title: 'Night-Shift Mall Security',
    paperCriteria: 'Venue Security & Conduct',
    hintText: 'Suspects masks/shades without Grounded; loves wholesome Daily/Cozy fits & Iced Coffee.',
    assetPath: '/assets/npcs/judge_officer_bob.png',
    stamps: { pass: 'CLEARED', fail: 'DETAINED' },
  },
];

export const NANA_HALO_JUDGE: JudgeProfile = {
  id: 'nana_halo',
  name: 'Nana Halo — The Living Saint',
  title: 'Emergency Runway Guardian (SECRET)',
  paperCriteria: 'Kindness, Grit & Underdog Spirit',
  hintText: 'Wipes all Round 1–2 bureaucratic fines, refunds bribes +10c, and blesses budget/gritty fits!',
  assetPath: '/assets/npcs/judge_nana_halo.png',
  stamps: { pass: 'BLESSED', fail: 'ABSOLVED' },
  isSecret: true,
};

export const DAILY_MEMOS: DailyMemo[] = [
  {
    id: 'memo_sunglasses',
    title: 'Directive 01-B',
    textEn: 'No sunglasses or visors indoors unless paired with a hat/beret (-12 pts).',
  },
  {
    id: 'memo_luxury_audit',
    title: 'Luxury Audit',
    textEn: 'Outfits with 2+ Rare items pay a -10 pt Flex Tax unless holding Spotlight.',
  },
  {
    id: 'memo_scholar_fasttrack',
    title: 'Scholar Fast-Track',
    textEn: 'Answering 1+ Hard Quiz correctly grants +15 pts on Round 1 check-in.',
  },
];

export const ROUND2_AMENDMENTS: DailyMemo[] = [
  {
    id: 'amend_waxed_floor',
    title: '3-Minute Amendment: Waxed Floor',
    textEn: 'Stage floor was just waxed—Crystal Heels & Spring Boots pay -10 pt slip insurance!',
  },
  {
    id: 'amend_casual_reversal',
    title: 'Executive Order: Vibe Reversal',
    textEn: 'The VIP lounge smiled too loudly. Granting +20 pts to Casual/Cozy outfits this round!',
  },
];

const JUDGE_BY_ID = new Map<JudgeId, JudgeProfile>(
  [...JUDGES_COUNCIL, NANA_HALO_JUDGE].map((j) => [j.id, j])
);

export const getJudgeById = (id: JudgeId): JudgeProfile | undefined => JUDGE_BY_ID.get(id);

export const pickDailyJudges = (seed: number): {
  secretVacantR3: boolean;
  judges: [JudgeProfile, JudgeProfile, JudgeProfile];
  roundPanels: [
    [JudgeProfile, JudgeProfile, JudgeProfile],
    [JudgeProfile, JudgeProfile, JudgeProfile],
    [JudgeProfile, JudgeProfile, JudgeProfile],
  ];
} => {
  // Deterministic Fisher-Yates shuffle of ALL 9 regular judges -> 3 disjoint 3-judge panels (R1, R2, R3)!
  const pool = [...JUDGES_COUNCIL];
  let state = seed || 1;
  for (let i = pool.length - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = pool[i]!;
    pool[i] = pool[j]!;
    pool[j] = tmp;
  }

  const secretVacantR3 = seed % 10 === 0;
  const r1Panel: [JudgeProfile, JudgeProfile, JudgeProfile] = [pool[0]!, pool[1]!, pool[2]!];
  const r2Panel: [JudgeProfile, JudgeProfile, JudgeProfile] = [pool[3]!, pool[4]!, pool[5]!];
  const r3Panel: [JudgeProfile, JudgeProfile, JudgeProfile] = [
    pool[6]!,
    pool[7]!,
    secretVacantR3 ? NANA_HALO_JUDGE : pool[8]!,
  ];

  return {
    secretVacantR3,
    judges: [r1Panel[0], r2Panel[0], secretVacantR3 ? NANA_HALO_JUDGE : r3Panel[0]],
    roundPanels: [r1Panel, r2Panel, r3Panel],
  };
};

export const evalMemoImpact = (
  memo: DailyMemo,
  equipped: EquippedOutfit,
  items: FashionItem[],
  buffIds: Set<string>,
  hardCorrectCount: number
): { delta: number; note: string | null } => {
  if (memo.id === 'memo_sunglasses') {
    const hasShades =
      equipped.accessory === 'acc_hiphop_shades' ||
      equipped.accessory === 'acc_vintage_glasses' ||
      equipped.accessory === 'acc_cyber_visor' ||
      equipped.head === 'head_meme_nonla' ||
      equipped.head === 'head_vn_ninja_lead';
    const nonHatHeadIds = new Set([
      'head_daily_messy',
      'head_daily_bob',
      'head_y2k_cat_phones',
      'head_elegant_pearl',
    ]);
    const hasHat = !nonHatHeadIds.has(equipped.head);
    if (hasShades && !hasHat) {
      return { delta: -12, note: 'Directive 01-B: Shades without hat (-12)' };
    }
  } else if (memo.id === 'memo_luxury_audit') {
    const rareCount = items.filter((i) => i.rarity === 'rare').length;
    if (rareCount >= 2 && !buffIds.has('spotlight')) {
      return { delta: -10, note: 'Luxury Audit Flex Tax (-10)' };
    }
  } else if (memo.id === 'memo_scholar_fasttrack') {
    if (hardCorrectCount >= 1) {
      return { delta: 15, note: 'Scholar Fast-Track (+15)' };
    }
  } else if (memo.id === 'amend_waxed_floor') {
    if (
      equipped.shoes === 'shoes_elegant_crystal' ||
      equipped.shoes === 'shoes_odd_springs'
    ) {
      return { delta: -10, note: 'Waxed Floor Slip Insurance (-10)' };
    }
  } else if (memo.id === 'amend_casual_reversal') {
    const hasCasualCozy = items.some(
      (i) => i.primaryStyle === 'daily' || i.primaryStyle === 'cozy'
    );
    if (hasCasualCozy) {
      return { delta: 20, note: 'Executive Order Casual/Cozy (+20)' };
    }
  }
  return { delta: 0, note: null };
};

export const evaluateJudgeVerdict = (params: {
  contestant: RunwayContestant;
  judge: JudgeProfile;
  roundNumber: 1 | 2 | 3;
  dailyTheme: DailyTheme;
  breakdown: OutfitEvalBreakdown;
  items: FashionItem[];
  priorRankInPrevRound: number | null;
  adjacentRivalEquipped: EquippedOutfit | null;
  intervention: InterventionAction;
  accumulatedPenaltyBeforeR3: number;
  spentBribeCoins: boolean;
}): {
  judgeDelta: number;
  stamp: string;
  verdictLine: string;
  bribeRefundCoins: number;
  auraDelta: number;
} => {
  const {
    contestant,
    judge,
    roundNumber,
    dailyTheme,
    breakdown,
    items,
    priorRankInPrevRound,
    adjacentRivalEquipped,
    intervention,
    accumulatedPenaltyBeforeR3,
    spentBribeCoins,
  } = params;

  const buffIds = new Set(contestant.buffs.map((b) => b.id));
  const distinctStyles = new Set(items.map((i) => i.primaryStyle));
  const styleCounts = new Map<StyleTag, number>();
  for (const it of items) {
    styleCounts.set(it.primaryStyle, (styleCounts.get(it.primaryStyle) ?? 0) + 1);
  }
  const maxSameStyle = Math.max(0, ...Array.from(styleCounts.values()));

  let delta = 0;
  let passed = true;
  let line = 'Approved with standard marks.';
  let bribeRefundCoins = 0;
  let auraDelta = 0;

  switch (judge.id) {
    case 'red_tape': {
      if (!contestant.equipped.accessory) {
        delta -= 18;
        passed = false;
        line = 'No briefcase, no folder? Incomplete Form 404-B! Rejected!';
      } else if (distinctStyles.size >= 3) {
        delta -= 15;
        passed = false;
        line = 'Cross-departmental aesthetic mismatch. Resubmit in triplicate.';
      } else if (
        contestant.equipped.accessory === 'acc_daily_tote' ||
        buffIds.has('grounded')
      ) {
        delta += 25;
        line = 'A proper file-carrying citizen with valid residency!';
      } else {
        delta += 6;
        line = 'Paperwork mostly in order.';
      }
      break;
    }

    case 'hoa_brenda': {
      if (breakdown.totalOutfitCost >= 1100 && !buffIds.has('spotlight')) {
        delta -= 24;
        passed = false;
        line = 'Designer flex on a Tuesday? Violating HOA Bylaw #12!';
      } else if (breakdown.totalOutfitCost <= 400) {
        delta += 26;
        line = "So polite, so affordable! I'm baking you cookies.";
      } else if (
        items.some((i) => i.primaryStyle === 'avant_garde') &&
        contestant.hardCorrectCount === 0
      ) {
        delta -= 15;
        passed = false;
        line = 'Weird outfit with zero Hard trivia credentials. Fined!';
      } else {
        delta += 8;
        line = 'Acceptable curb appeal for the cul-de-sac.';
      }
      break;
    }

    case 'moonbeam': {
      const hasLucky = items.some((i) => i.primaryStyle === dailyTheme.luckyStyle);
      const hasCursed = items.some((i) => i.primaryStyle === dailyTheme.cursedStyle);
      const hasCozyItem = items.some((i) => i.primaryStyle === 'cozy');
      if (hasCursed) {
        delta -= 20;
        passed = false;
        line = "Your aura is jamming the venue's chakra during Mercury retrograde!";
      } else if (hasLucky || buffIds.has('wild') || hasCozyItem) {
        delta += hasLucky ? 28 : 20;
        line = 'Pure cosmic frequency. The universe approves this silhouette!';
      } else {
        delta += 5;
        line = 'Neutral vibrations, crystals remain calm.';
      }
      break;
    }

    case 'hr_susan': {
      const wearsCozySlippersOrShorts =
        contestant.equipped.bottom === 'bot_cozy_shorts' ||
        (contestant.equipped.shoes === 'shoes_daily_sneakers' && !buffIds.has('grounded'));
      if (contestant.hardAttemptCount > 0) {
        delta += 24;
        line = 'Love the proactive risk-taking and fail-fast synergy!';
      } else if (contestant.easyOnlyCount >= 2) {
        delta -= 22;
        passed = false;
        line = "Zero stretch goals! You're quiet-quitting on my runway!";
      } else if (wearsCozySlippersOrShorts) {
        delta -= 15;
        passed = false;
        line = 'This is a hybrid workplace, not your couch!';
      } else {
        delta += 6;
        line = 'Meets baseline Q4 runway expectations.';
      }
      break;
    }

    case 'automod': {
      const isFullStarter =
        contestant.equipped.head === DEFAULT_STARTER_OUTFIT.head &&
        contestant.equipped.top === DEFAULT_STARTER_OUTFIT.top &&
        contestant.equipped.bottom === DEFAULT_STARTER_OUTFIT.bottom &&
        contestant.equipped.shoes === DEFAULT_STARTER_OUTFIT.shoes;

      let sharedWithRival = 0;
      if (adjacentRivalEquipped) {
        if (adjacentRivalEquipped.head === contestant.equipped.head) sharedWithRival += 1;
        if (adjacentRivalEquipped.top === contestant.equipped.top) sharedWithRival += 1;
        if (adjacentRivalEquipped.bottom === contestant.equipped.bottom) sharedWithRival += 1;
      }

      const regexMatches = items.filter(
        (i) => i.primaryStyle === dailyTheme.regexKeywordStyle
      ).length;

      if (isFullStarter || sharedWithRival >= 2) {
        delta -= 20;
        passed = false;
        line = '[Removed by AutoMod]: Low-effort repost. Touch grass.';
      } else if (regexMatches > 0 || buffIds.has('genius')) {
        delta += Math.min(30, regexMatches * 15) + (buffIds.has('genius') ? 10 : 0);
        line = 'Regex matched! Auto-pinned to the subreddit front page!';
      } else {
        delta += 5;
        line = 'Passed spam filter without flags.';
      }
      break;
    }

    case 'bella_ego': {
      const hasStarLook =
        items.some((i) => i.primaryStyle === 'y2k' || i.primaryStyle === 'elegant') &&
        buffIds.has('spotlight');
      if (hasStarLook) {
        delta += 32;
        line = 'Omg, you remind me of ME at my peak! 10/10!';
      } else if (priorRankInPrevRound !== null && priorRankInPrevRound <= 2) {
        delta -= 20;
        passed = false;
        line = 'Outshining a former champion? Honey, learn your place.';
      } else {
        delta += 8;
        line = 'Cute effort, darling. Keep chasing my legacy.';
      }
      break;
    }

    case 'monsieur_void': {
      const hasOdd = items.some((i) => i.primaryStyle === 'avant_garde');
      const hasCasualOrCozy = items.some(
        (i) => i.primaryStyle === 'daily' || i.primaryStyle === 'cozy'
      );
      if (maxSameStyle >= 4) {
        delta -= 28;
        passed = false;
        line = 'Painfully symmetrical! Like an unseasoned boiled potato! Next!';
      } else if (distinctStyles.size >= 3 && hasOdd && hasCasualOrCozy) {
        delta += 38;
        line = 'Avant-garde chaos over cozy basics?! A visceral masterpiece!';
      } else if (buffIds.has('wild') || buffIds.has('viral')) {
        delta += 18;
        line = 'Refreshing rebellion against boring symmetry.';
      } else {
        delta += 4;
        line = 'Mildly intriguing, yet lacks existential despair.';
      }
      break;
    }

    case 'timmy_rules': {
      const heavyTop =
        contestant.equipped.top === 'top_hiphop_hoodie' ||
        contestant.equipped.top === 'top_hiphop_puffer' ||
        contestant.equipped.top === 'top_gamer_jacket' ||
        contestant.equipped.top === 'top_vintage_jacket' ||
        contestant.equipped.top === 'top_elegant_velvet';
      const summerBottom =
        contestant.equipped.bottom === 'bot_cozy_shorts' ||
        contestant.equipped.bottom === 'bot_meme_boxers';

      if (contestant.auraPoints >= 70 && breakdown.totalOutfitCost < 100) {
        delta -= 20;
        passed = false;
        line = 'Article 14-C: Illegal Aura inflation on tax-exempt starter gear!';
      } else if (heavyTop && summerBottom) {
        delta -= 16;
        passed = false;
        line = 'Violating meteorological consistency: winter torso, summer legs!';
      } else if (contestant.wrongQuizCount >= 1) {
        delta += 25;
        line = 'Thank you for not googling answers. Honesty rewarded!';
      } else {
        delta += 6;
        line = 'All wardrobe receipts filed per Subsection 8.';
      }
      break;
    }

    case 'officer_bob': {
      const maskedOrShaded =
        contestant.equipped.accessory === 'acc_cyber_visor' ||
        contestant.equipped.accessory === 'acc_hiphop_shades' ||
        contestant.equipped.head === 'head_hiphop_cap' ||
        contestant.equipped.head === 'head_meme_nonla' ||
        contestant.equipped.head === 'head_vn_ninja_lead' ||
        contestant.equipped.head === 'head_es_lucha_mask';
      const wholesomeCount = items.filter(
        (i) => i.primaryStyle === 'daily' || i.primaryStyle === 'cozy'
      ).length;

      if (maskedOrShaded && !buffIds.has('grounded')) {
        delta -= 22;
        passed = false;
        line = "Hold it right there! No masks or shades inside the theater!";
      } else if (wholesomeCount >= 2) {
        delta += 26;
        line = 'Looks like a nice kid who always returns their shopping cart!';
      } else {
        delta += 6;
        line = 'Security check cleared. Move along.';
      }
      break;
    }

    case 'nana_halo': {
      let miracle = 15;
      if (accumulatedPenaltyBeforeR3 < 0) {
        miracle += Math.abs(accumulatedPenaltyBeforeR3);
      }
      if (breakdown.totalOutfitCost <= 320) {
        miracle += 35;
      }
      if (contestant.wrongQuizCount >= 1) {
        miracle += 20;
      }
      if (spentBribeCoins) {
        bribeRefundCoins = 25; // Refunds 15c bribe + 10c Boba gift
      }
      delta += miracle;
      passed = true;
      line =
        'Step aside, bureaucrats! Kindness and street grit never go out of style!';
      break;
    }
  }

  // Apply Backstage Gate Intervention / Bribe right at Round 1 (plus Nana Halo R3 quirk)
  if (roundNumber === 1 && intervention !== 'none') {
    if (intervention === 'appeal') {
      if (judge.id === 'moonbeam' && buffIds.has('genius')) {
        delta += 30;
        passed = true;
        line = 'Wait—a peer-reviewed study against my crystals?! Fine, take +30!';
      } else if (judge.id === 'automod' && (buffIds.has('viral') || buffIds.has('genius'))) {
        delta += 28;
        passed = true;
        line = 'SyntaxError: Aura overflow! Bot crashed & granted +28 upvotes!';
      } else if (
        (judge.id === 'hoa_brenda' || judge.id === 'hr_susan') &&
        contestant.hardCorrectCount >= 1
      ) {
        delta += 22;
        passed = true;
        line = 'Appeal upheld due to verified Hard Trivia credentials!';
      } else if (judge.id === 'monsieur_void' && (buffIds.has('wild') || buffIds.has('viral'))) {
        delta += 25;
        passed = true;
        line = 'Your manifesto actually moved me! +25 points!';
      } else if (judge.id === 'timmy_rules' && buffIds.has('iconic')) {
        delta += 25;
        passed = true;
        line = 'Fashion History precedent cited accurately! Objection sustained!';
      } else {
        delta -= 12;
        passed = false;
        line = 'Appeal denied! Never argue without matching credentials.';
      }
    } else if (intervention === 'coffee_fee') {
      if (judge.id === 'red_tape') {
        delta += 22;
        passed = true;
        line = 'Ah, your expedited Coffee Fee just cleared. Notarized!';
      } else if (judge.id === 'officer_bob') {
        delta += 30;
        passed = true;
        line = "Oh, iced coffee for me? You're free to go, VIP!";
      } else if (judge.id === 'bella_ego') {
        delta += 25;
        passed = true;
        line = 'Flattery & espresso will get you everywhere, darling!';
      } else if (judge.id === 'hoa_brenda' || judge.id === 'automod') {
        delta -= 25;
        passed = false;
        line = '403 BRIBE VIOLATION! Reported for trying to grease the committee!';
      } else if (judge.id === 'timmy_rules') {
        delta -= 18;
        passed = false;
        line = 'Violating Ethics Clause 99! Bribery penalty applied!';
      } else if (judge.id === 'nana_halo') {
        bribeRefundCoins += 15;
        delta += 10;
        line = 'Keep your coins for Boba tea, honey. You pass!';
      } else if (judge.id !== 'hr_susan') {
        delta += 15;
        line = 'Accepted coffee snack with a polite nod (+15).';
      }
    } else if (intervention === 'blame_opponent') {
      if (judge.id === 'hr_susan') {
        delta += 25;
        passed = true;
        line = "Thanks for flagging your teammate's KPI bottleneck!";
      } else if (judge.id === 'bella_ego' || judge.id === 'officer_bob') {
        delta += 20;
        passed = true;
        line = 'Good eye—we docked that rival backstage instead!';
      } else if (judge.id === 'monsieur_void') {
        delta -= 15;
        auraDelta = -15;
        passed = false;
        line = 'Petty bourgeois cowardice! Zero artistic soul (-15 Aura)!';
      } else if (judge.id === 'hoa_brenda') {
        delta -= 10;
        passed = false;
        line = 'Nobody likes a hallway gossip! -10 pts.';
      } else {
        delta += 12;
        line = 'Blame shifted onto neighboring contestant (+12).';
      }
    }
  }

  // Round 3 Nana Halo keeps bribe kindness if triggered
  if (roundNumber === 3 && judge.id === 'nana_halo' && intervention === 'coffee_fee') {
    bribeRefundCoins = 25;
  }

  return {
    judgeDelta: delta,
    stamp: passed ? judge.stamps.pass : judge.stamps.fail,
    verdictLine: line,
    bribeRefundCoins,
    auraDelta,
  };
};

export const shouldTriggerNanaHaloCoup = (params: {
  secretVacantR3: boolean;
  accumulatedPenaltyBeforeR3: number;
  totalOutfitCost: number;
  hardCorrectCount: number;
  dateSeed: number;
}): boolean => {
  if (params.secretVacantR3) return true;
  if (params.accumulatedPenaltyBeforeR3 <= -35) return true;
  if (params.accumulatedPenaltyBeforeR3 <= -25) {
    return params.dateSeed % 10 < 4; // Deterministic 40%
  }
  if (params.totalOutfitCost <= 320 && params.hardCorrectCount >= 1) {
    return params.dateSeed % 10 < 4;
  }
  return false;
};

export const getOutfitItemsTotalCost = (equipped: EquippedOutfit): number => {
  const ids = [equipped.head, equipped.top, equipped.bottom, equipped.shoes, equipped.accessory];
  return ids.reduce((acc, id) => acc + (getFashionItem(id)?.price ?? 0), 0);
};
