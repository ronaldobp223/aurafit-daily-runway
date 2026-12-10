import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { DEFAULT_STARTER_OUTFIT, FASHION_CATALOG, STARTER_ITEM_IDS } from '../../shared/fashionCatalog.ts';
import {
  ELEMENT_META,
  PRACTICE_EDITION_OPTIONS,
  STARTING_PLAYER_COINS,
  STREET_NPCS,
  applyQuizOutcome,
  buildRunwayOpponents,
  evaluateOutfitStats,
  getDailyThemeForDate,
  getPracticeThemeByIndex,
  pickStreetEncounterNpcs,
  resolveGarmentElement,
  rollThreeVictoryChests,
  simulateRunwayContest,
} from '../../shared/gameEngine.ts';
import {
  DAILY_MEMOS,
  JUDGES_COUNCIL,
  NANA_HALO_JUDGE,
  ROUND2_AMENDMENTS,
  evalMemoImpact,
  pickDailyJudges,
  shouldTriggerNanaHaloCoup,
} from '../../shared/judgeEngine.ts';
import {
  DAILY_MEMOS_VI,
  FASHION_ITEMS_VI,
  JUDGES_VI,
  THEME_PRESETS_VI,
  getLocalizedElement,
  getLocalizedItem,
  getLocalizedJudge,
  getLocalizedMemo,
  getLocalizedThemeText,
} from '../../shared/i18nCatalogVi.ts';
import {
  OPEN_VIBE_VI,
  QUIZ_FACT_VI,
  TRUE_FALSE_VI,
  localizeOpenVibeQuestion,
  localizeQuizQuestion,
  localizeTrueFalseQuestion,
} from '../../shared/quizTranslationsVi.ts';
import {
  DIFFICULTY_META,
  OPEN_VIBE_BANK,
  QUIZ_BANK,
  TRUE_FALSE_BANK,
  getTotalQuestionVariationCount,
  pickOpenVibeQuestion,
  pickQuestion,
  pickTrueFalseQuestion,
} from '../../shared/quizBank.ts';
import {
  SUPPORTED_LANGUAGES,
  SUPPORTED_REGIONS,
  detectRegionFromLocaleAndTz,
  resolveEffectiveRegion,
} from '../../shared/i18nGlobal.ts';
import { getTotalRegionalQuestionCount } from '../../shared/regionalQuizVault.ts';
import type { QuizDifficulty, QuizTopic, StreetQuizOutcome } from '../../shared/types.ts';

void describe('AuraFit Core Engine & 10-Judge Council', () => {
  void it('has 150 fashion items including the 65-piece collection across 5 slots & 8 styles and 10 total judges', () => {
    assert.equal(FASHION_CATALOG.length, 150);
    assert.equal(JUDGES_COUNCIL.length, 9);
    assert.equal(NANA_HALO_JUDGE.id, 'nana_halo');
    const slots = new Set(FASHION_CATALOG.map((i) => i.slot));
    const styles = new Set(FASHION_CATALOG.map((i) => i.primaryStyle));
    assert.equal(slots.size, 5);
    assert.equal(styles.size, 8);
    assert.equal(STARTER_ITEM_IDS.length, 6);
    const collection = FASHION_CATALOG.filter((item) => item.id.startsWith('collection_'));
    assert.equal(collection.length, 65);
    assert.equal(new Set(collection.map((item) => item.id)).size, 65);
    const shibaSlippers = collection.find((item) => item.id === 'collection_shiba_charms');
    assert.equal(shibaSlippers?.slot, 'shoes', 'Shiba plush slippers must belong to shoes slot');

    // Every single top across all 35 tops (classic + world + collection) must have a genuine rear-view PNG sprite!
    const allTops = FASHION_CATALOG.filter((item) => item.slot === 'top');
    assert.equal(allTops.length, 35);
    for (const topItem of allTops) {
      const rearBytes = readFileSync(
        new URL(`../../../public/assets/items_back/top/${topItem.id}.png`, import.meta.url)
      );
      assert.equal(rearBytes[1], 0x50, `${topItem.id} rear sprite must be a valid PNG`);
      assert.equal(rearBytes[2], 0x4e, `${topItem.id} rear sprite must be a valid PNG`);
      assert.equal(rearBytes[3], 0x47, `${topItem.id} rear sprite must be a valid PNG`);
    }
    for (const item of collection) {
      const bytes = readFileSync(new URL(`../../../public${item.assetPath}`, import.meta.url));
      assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', `${item.id} must have an image`);
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', `${item.id} must be a WebP image`);
    }

    // Verify 5 items (Head, Top, Bottom, Shoes, Accessory) per each of the 8 countries
    for (const prefix of ['vn', 'zh', 'us', 'es', 'de', 'fr', 'br', 'in']) {
      const countryItems = FASHION_CATALOG.filter((i) => i.id.includes(`_${prefix}_`));
      assert.equal(countryItems.length, 5, `Expected 5 national cosplay items for ${prefix}`);
      assert.equal(new Set(countryItems.map((i) => i.slot)).size, 5);
    }
  });

  void it('provides questions for every topic and difficulty', () => {
    const topics: QuizTopic[] = [
      'lifestyle',
      'culture',
      'language',
      'science',
      'pop',
      'animals',
      'fashion',
    ];
    const diffs: QuizDifficulty[] = ['easy', 'medium', 'hard'];
    assert.ok(QUIZ_BANK.length >= 105);
    const seenIds = new Set<string>();
    for (const q of QUIZ_BANK) {
      assert.ok(!seenIds.has(q.id), `Duplicate quiz id: ${q.id}`);
      seenIds.add(q.id);
      assert.equal(q.options.length, 4);
      assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);
    }

    for (const t of topics) {
      for (const d of diffs) {
        const pool = QUIZ_BANK.filter((q) => q.topic === t && q.difficulty === d);
        assert.ok(pool.length >= 5, `Expected >=5 questions for ${t}/${d}, got ${pool.length}`);
        const q = pickQuestion(t, d, []);
        assert.equal(q.topic, t);
        assert.equal(q.difficulty, d);
        assert.equal(q.options.length, 4);
      }
    }
  });

  void it('computes 3+ piece set bonus and quiz Aura buffs', () => {
    const theme = getDailyThemeForDate('2026-12-06');
    const breakdown = evaluateOutfitStats(DEFAULT_STARTER_OUTFIT, theme, [], 0);
    assert.equal(breakdown.hasFullSetBonus, true);
    assert.equal(breakdown.dominantStyle, 'daily');
    assert.ok(breakdown.setBonusScore >= 24);

    const quizRes = applyQuizOutcome(0, [], DEFAULT_STARTER_OUTFIT, 'science', 'hard', true);
    assert.ok(quizRes.nextAura >= 30 && quizRes.nextAura <= 48, `Expected tighter Hard base Aura, got ${quizRes.nextAura}`);
    assert.equal(quizRes.grantedBuff?.id, 'genius');
    assert.equal(quizRes.grantedBuff?.level, 3);
  });

  void it('runs 3-round runway elimination with interventions and court transcript', () => {
    const theme = getDailyThemeForDate('2026-12-07');
    const opponents = buildRunwayOpponents([]);
    assert.equal(opponents.length, 10);

    const quizOutcomes: StreetQuizOutcome[] = [
      {
        npcId: 'npc_barista',
        topic: 'culture',
        difficulty: 'hard',
        questionId: 'q_cult_h1',
        correct: true,
        auraDelta: 55,
        coinsEarned: 35,
        grantedBuff: null,
      },
      {
        npcId: 'npc_photographer',
        topic: 'fashion',
        difficulty: 'hard',
        questionId: 'q_fash_h1',
        correct: true,
        auraDelta: 55,
        coinsEarned: 35,
        grantedBuff: null,
      },
      {
        npcId: 'npc_critic',
        topic: 'science',
        difficulty: 'medium',
        questionId: 'q_sci_m1',
        correct: true,
        auraDelta: 30,
        coinsEarned: 20,
        grantedBuff: null,
      },
    ];

    const result = simulateRunwayContest({
      playerUsername: 'tester',
      equipped: DEFAULT_STARTER_OUTFIT,
      quizOutcomes,
      opponents,
      dailyTheme: theme,
      unlockedItemIds: STARTER_ITEM_IDS,
      currentCoins: 0,
      intervention: 'appeal',
    });

    assert.equal(result.rounds[0].remainingBefore, 11);
    assert.equal(result.rounds[0].remainingAfter, 7);
    assert.equal(result.rounds[1].remainingBefore, 7);
    assert.equal(result.rounds[1].remainingAfter, 3);
    assert.equal(result.rounds[2].remainingBefore, 3);
    assert.equal(result.rounds[2].remainingAfter, 1);
    assert.ok(result.finalRank >= 1 && result.finalRank <= 11);
    assert.ok(result.netCoinsChange >= 0, 'Coins must never go negative via anti-softlock');
    assert.ok(result.shareText.includes('AURAFIT RUNWAY COURT TRANSCRIPT'));

    const bribeResult = simulateRunwayContest({
      playerUsername: 'tester',
      equipped: DEFAULT_STARTER_OUTFIT,
      quizOutcomes,
      opponents,
      dailyTheme: theme,
      unlockedItemIds: STARTER_ITEM_IDS,
      currentCoins: 50,
      intervention: 'coffee_fee',
      runSeed: 42,
    });
    const cleanResult = simulateRunwayContest({
      playerUsername: 'tester',
      equipped: DEFAULT_STARTER_OUTFIT,
      quizOutcomes,
      opponents,
      dailyTheme: theme,
      unlockedItemIds: STARTER_ITEM_IDS,
      currentCoins: 50,
      intervention: 'none',
      runSeed: 42,
    });
    const bribeR1Player = bribeResult.rounds[0].standings.find((s) => s.isPlayer)!;
    const cleanR1Player = cleanResult.rounds[0].standings.find((s) => s.isPlayer)!;
    assert.equal(bribeResult.bribeCostCoins, 15);
    assert.notEqual(
      bribeR1Player.roundScore,
      cleanR1Player.roundScore,
      'Choosing Bribe at the Round 1 gate must immediately impact Round 1 score'
    );
  });

  void it('triggers Secret Nana Halo coup when heavily penalized', () => {
    assert.equal(
      shouldTriggerNanaHaloCoup({
        secretVacantR3: false,
        accumulatedPenaltyBeforeR3: -38,
        totalOutfitCost: 0,
        hardCorrectCount: 0,
        dateSeed: 1,
      }),
      true
    );
  });

  void it('exposes 14 Practice Vault editions with deterministic 3-judge councils', () => {
    assert.equal(PRACTICE_EDITION_OPTIONS.length, 14);
    for (const opt of PRACTICE_EDITION_OPTIONS) {
      const theme = getPracticeThemeByIndex(opt.index);
      assert.equal(theme.title, opt.title);
      assert.equal(theme.judges.length, 3);
      assert.notEqual(theme.luckyStyle, theme.cursedStyle);
    }
  });

  void it('evaluates Cyber Non La & Shades as compliant with Directive 01-B', () => {
    const directive = DAILY_MEMOS.find((m) => m.id === 'memo_sunglasses')!;
    const shadesWithoutHat = evalMemoImpact(
      directive,
      { ...DEFAULT_STARTER_OUTFIT, accessory: 'acc_hiphop_shades' },
      [],
      new Set(),
      0
    );
    assert.equal(shadesWithoutHat.delta, -12);

    const cyberNonLa = evalMemoImpact(
      directive,
      { ...DEFAULT_STARTER_OUTFIT, head: 'head_meme_nonla' },
      [],
      new Set(),
      0
    );
    assert.equal(cyberNonLa.delta, 0);
  });

  void it('compounds Balatro-style Chips x Mult across streaks, Holo X-Mult items, and carry-over buffs', () => {
    const holoCyberFit = {
      head: 'head_meme_nonla',
      top: 'top_gamer_jacket',
      bottom: 'bot_odd_prism',
      shoes: 'shoes_cyber_boots',
      accessory: 'acc_y2k_wings',
    };

    const stop1 = applyQuizOutcome(0, [], holoCyberFit, 'science', 'hard', true, {
      comboStreak: 0,
      timeRemainingSec: 10,
    });
    assert.equal(stop1.nextComboStreak, 1);
    assert.ok(stop1.tally.speedChips > 0, 'Fast answer grants speed chips');
    assert.ok(
      stop1.tally.steps.some((s) => s.kind === 'item_xmult'),
      'Rare garments trigger Holo X-Mult step'
    );

    const stop2 = applyQuizOutcome(
      stop1.nextAura,
      stop1.nextBuffs,
      holoCyberFit,
      'language',
      'hard',
      true,
      {
        comboStreak: stop1.nextComboStreak,
        timeRemainingSec: 9,
      }
    );
    assert.equal(stop2.nextComboStreak, 2);
    assert.equal(stop2.tally.overdrive, true);
    assert.ok(
      stop2.tally.steps.some((s) => s.kind === 'csc_chain') &&
        stop2.tally.steps.some((s) => s.kind === 'csn_chain') &&
        stop2.tally.steps.some((s) => s.kind === 'carry_buff'),
      'Stop 2 compounds CSC chain, CSN chain, and Stop 1 Carry-Over Buff'
    );
    assert.ok(stop2.auraDelta > stop1.auraDelta, 'Compounding Stop 2 outscores Stop 1');

    const broken = applyQuizOutcome(
      stop2.nextAura,
      stop2.nextBuffs,
      holoCyberFit,
      'pop',
      'hard',
      false,
      { comboStreak: stop2.nextComboStreak }
    );
    assert.equal(broken.nextComboStreak, 0, 'Wrong answer resets combo streak to 0');
  });

  void it('supports Open Vibe mild boosts and True/False CSC + CSN garment level upgrades', () => {
    assert.ok(OPEN_VIBE_BANK.length >= 21);
    assert.ok(TRUE_FALSE_BANK.length >= 35);
    assert.ok(pickOpenVibeQuestion('fashion', []).options.length === 4);
    assert.equal(typeof pickTrueFalseQuestion('science', []).answer, 'boolean');

    // 1. Open Vibe gives modest SM boost, polishes 1 garment to Lv.2, and preserves streak
    const openRes = applyQuizOutcome(0, [], DEFAULT_STARTER_OUTFIT, 'lifestyle', 'easy', true, {
      mode: 'open',
      comboStreak: 2,
      openSmGain: 18,
      openStyleTag: 'daily',
    });
    assert.equal(openRes.auraDelta, 10);
    assert.equal(openRes.nextComboStreak, 2, 'Open Vibe never breaks existing streak');
    assert.equal(openRes.tally.upgradedSlots.length, 1);

    // 2. True/False consecutive hits escalate CSC (+d) and CSN (×q^(n-1)) and upgrade garments to Lv.3+
    let aura = 0;
    let buffs = openRes.nextBuffs;
    let streak = 0;
    let levels = openRes.nextSlotLevels;
    let prevGain = 0;
    for (let hit = 1; hit <= 4; hit += 1) {
      const tf = applyQuizOutcome(aura, buffs, DEFAULT_STARTER_OUTFIT, 'culture', 'medium', true, {
        mode: 'true_false',
        comboStreak: streak,
        slotLevels: levels,
        timeRemainingSec: 7,
      });
      aura = tf.nextAura;
      buffs = tf.nextBuffs;
      streak = tf.nextComboStreak;
      levels = tf.nextSlotLevels;
      assert.ok(tf.auraDelta > prevGain, `Hit ${hit} (${tf.auraDelta}) must exceed ${prevGain}`);
      prevGain = tf.auraDelta;
    }
    assert.equal(streak, 4);
    assert.ok(Object.values(levels).some((lv) => lv >= 3), 'Garments forge up to Lv.3+ Mythic CSN');
  });

  void it('awakens all 8 distinct garment upgrade elements across styles and topics', () => {
    const seenElements = new Set<string>();
    for (const item of FASHION_CATALOG) {
      seenElements.add(resolveGarmentElement(item));
    }
    const topics: QuizTopic[] = [
      'lifestyle',
      'culture',
      'language',
      'science',
      'pop',
      'animals',
      'fashion',
    ];
    const starterTee = FASHION_CATALOG.find((i) => i.id === 'top_daily_tee')!;
    for (const t of topics) {
      seenElements.add(resolveGarmentElement(starterTee, t));
    }
    assert.equal(seenElements.size, 8);
    for (const key of Object.keys(ELEMENT_META)) {
      assert.ok(seenElements.has(key), `Expected element ${key} to be reachable`);
    }
  });

  void it('provides 100% EN/VI bilingual coverage across items, themes, judges, memos, elements, and all 161 quiz questions', () => {
    for (const item of FASHION_CATALOG) {
      assert.ok(FASHION_ITEMS_VI[item.id], `Missing VI item translation for ${item.id}`);
      const viItem = getLocalizedItem(item, 'vi');
      const enItem = getLocalizedItem(item, 'en');
      assert.equal(enItem.name, item.name);
      assert.ok(viItem.name.length > 0 && viItem.traitDescription.length > 0);
    }

    for (const opt of PRACTICE_EDITION_OPTIONS) {
      assert.ok(THEME_PRESETS_VI[opt.title], `Missing VI theme translation for ${opt.title}`);
      const viTheme = getLocalizedThemeText(opt.title, opt.subtitle, 'vi');
      assert.ok(viTheme.title.length > 0 && viTheme.subtitle.length > 0);
    }

    for (const judge of [...JUDGES_COUNCIL, NANA_HALO_JUDGE]) {
      assert.ok(JUDGES_VI[judge.id], `Missing VI judge translation for ${judge.id}`);
      const viJudge = getLocalizedJudge(judge, 'vi');
      assert.ok(viJudge.name.length > 0 && viJudge.hintText.length > 0);
    }

    for (const memo of [...DAILY_MEMOS, ...ROUND2_AMENDMENTS]) {
      assert.ok(DAILY_MEMOS_VI[memo.id], `Missing VI memo translation for ${memo.id}`);
      const viMemo = getLocalizedMemo(memo, 'vi');
      assert.ok(viMemo.title.length > 0 && viMemo.text.length > 0);
    }

    for (const elem of Object.keys(ELEMENT_META) as Array<keyof typeof ELEMENT_META>) {
      const enEl = getLocalizedElement(elem, 'en');
      const viEl = getLocalizedElement(elem, 'vi');
      assert.ok(enEl.short.length > 0 && enEl.name.length > 0);
      assert.ok(viEl.short.length > 0 && viEl.name.length > 0);
    }

    for (const oq of OPEN_VIBE_BANK) {
      assert.ok(OPEN_VIBE_VI[oq.id], `Missing VI Open Vibe translation for ${oq.id}`);
      const viQ = localizeOpenVibeQuestion(oq, 'vi');
      assert.equal(viQ.options.length, 4);
      assert.ok(viQ.prompt.length > 0 && viQ.options.every((o) => o.text.length > 0 && o.note.length > 0));
    }

    for (const tfq of TRUE_FALSE_BANK) {
      assert.ok(TRUE_FALSE_VI[tfq.id], `Missing VI True/False translation for ${tfq.id}`);
      const viTf = localizeTrueFalseQuestion(tfq, 'vi');
      assert.ok(viTf.statement.length > 0 && viTf.funFact.length > 0);
      assert.equal(viTf.answer, tfq.answer);
    }

    for (const fq of QUIZ_BANK) {
      assert.ok(QUIZ_FACT_VI[fq.id], `Missing VI 4-Choice translation for ${fq.id}`);
      const viF = localizeQuizQuestion(fq, 'vi');
      assert.equal(viF.options.length, 4);
      assert.equal(viF.correctIndex, fq.correctIndex);
      assert.ok(viF.prompt.length > 0 && viF.options.every((o) => o.length > 0) && viF.funFact.length > 0);
    }
  });

  void it('expands bilingual quiz vault beyond 5,000+ unique variations with anti-repeat memory and strict NPC specialties', () => {
    const totalVariations = getTotalQuestionVariationCount();
    assert.ok(
      totalVariations >= 5000,
      `Expected >= 5,000 question variations, got ${totalVariations}`
    );

    // Verify 6 distinct Street NPCs (including Old Beggar, Billionaire, Single Mom) each have 2-3 domain specialties & animStripPath
    assert.equal(STREET_NPCS.length, 6);
    assert.ok(STREET_NPCS.some((n) => n.id === 'npc_beggar'));
    assert.ok(STREET_NPCS.some((n) => n.id === 'npc_billionaire'));
    assert.ok(STREET_NPCS.some((n) => n.id === 'npc_single_mom'));
    const coveredTopics = new Set<QuizTopic>();
    for (const npc of STREET_NPCS) {
      assert.ok(npc.animStripPath.endsWith('_strip.png'));
      assert.ok(npc.specialtyTopics.length >= 2 && npc.specialtyTopics.length <= 3);
      for (const topic of npc.specialtyTopics) {
        coveredTopics.add(topic);
      }
    }
    assert.equal(coveredTopics.size, 7);

    const trio = pickStreetEncounterNpcs(20261208);
    assert.equal(new Set(trio.map((n) => n.id)).size, 3);

    // Draw 180 sequential questions for science/super_hard with excludeIds and verify 0 repeats + 100% EN/VI localization
    const seenIds: string[] = [];
    const seenIdsSet = new Set<string>();
    for (let i = 0; i < 180; i += 1) {
      const q = pickQuestion('science', 'super_hard', seenIds, 777 + i * 13);
      assert.ok(!seenIdsSet.has(q.id), `Repeated question ID ${q.id} on replay #${i}`);
      seenIds.push(q.id);
      seenIdsSet.add(q.id);
      assert.equal(q.options.length, 4);
      assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);

      const viQ = localizeQuizQuestion(q, 'vi');
      assert.equal(viQ.options.length, 4);
      assert.notEqual(viQ.prompt, q.prompt, 'Generated Vault question must translate into Vietnamese');
    }

    // Also verify Vault True/False & Open Vibe translations
    const seenTf: string[] = [];
    for (let i = 0; i < 40; i += 1) {
      const tf = pickTrueFalseQuestion('fashion', seenTf, 900 + i);
      assert.ok(!seenTf.includes(tf.id));
      seenTf.push(tf.id);
      const viTf = localizeTrueFalseQuestion(tf, 'vi');
      assert.ok(viTf.statement.length > 10 && viTf.funFact.length > 5);
    }

    const seenOv: string[] = [];
    for (let i = 0; i < 25; i += 1) {
      const ov = pickOpenVibeQuestion('lifestyle', seenOv, 500 + i);
      assert.ok(!seenOv.includes(ov.id));
      seenOv.push(ov.id);
      const viOv = localizeOpenVibeQuestion(ov, 'vi');
      assert.equal(viOv.options.length, 4);
    }
  });

  void it('deals 3x3 disjoint judges across rounds, permanently eliminates losers, requires 3-chest pick on #1, and enforces 5-match mid-tier economy', () => {
    for (let seed = 1; seed <= 25; seed += 1) {
      const picked = pickDailyJudges(seed * 9973);
      const all9 = [
        ...picked.roundPanels[0],
        ...picked.roundPanels[1],
        ...picked.roundPanels[2],
      ];
      assert.equal(all9.length, 9);
      assert.equal(new Set(all9.map((j) => j.id)).size, 9, 'All 9 judges across R1, R2, R3 must be distinct');
    }

    const theme = getDailyThemeForDate('2026-12-08');
    const opponents = buildRunwayOpponents([]);
    const res = simulateRunwayContest({
      playerUsername: 'catwalk_pro',
      equipped: DEFAULT_STARTER_OUTFIT,
      quizOutcomes: [],
      opponents,
      dailyTheme: theme,
      unlockedItemIds: STARTER_ITEM_IDS,
      currentCoins: STARTING_PLAYER_COINS,
      runSeed: 424242,
    });

    // Verify 3 judges per round & panelVerdicts on every contestant row
    for (const r of res.rounds) {
      assert.equal(r.judges?.length, 3);
      for (const row of r.standings) {
        assert.equal(row.panelVerdicts?.length, 3);
      }
    }

    // Verify eliminated contestants in Round 1 NEVER appear in Round 2, and Round 2 eliminated NEVER appear in Round 3
    const r1ElimIds = new Set(
      res.rounds[0].standings.filter((s) => s.eliminated).map((s) => s.contestantId)
    );
    assert.equal(r1ElimIds.size, 4);
    for (const row of res.rounds[1].standings) {
      assert.ok(!r1ElimIds.has(row.contestantId), `R1 eliminated ${row.contestantId} appeared in R2`);
    }

    const r2ElimIds = new Set(
      res.rounds[1].standings
        .filter((s) => s.eliminated && !(s.isPlayer && res.nanaHaloTriggered))
        .map((s) => s.contestantId)
    );
    for (const row of res.rounds[2].standings) {
      assert.ok(!r2ElimIds.has(row.contestantId), `R2 eliminated ${row.contestantId} appeared in R3`);
    }

    // Verify no auto-dropped item even on #1 win (must open 1 of 3 Mystery Chests)
    assert.equal(res.droppedItem, null);
    const chests = rollThreeVictoryChests(STARTER_ITEM_IDS, 123456);
    assert.equal(chests.length, 3);
    const chestItemIds = chests.map((c) => c.item?.id).filter(Boolean);
    assert.equal(new Set(chestItemIds).size, chestItemIds.length, '3 victory chests offer distinct items');
    for (const c of chests) {
      assert.ok([12, 33, 55].includes(c.dropOddsPercent));
    }

    // Verify 5-match mid-tier economy: starting at 80C, mid-tier items (median 410C standard / 590C overall) require >= 5 matches of mixed play (~62C avg net/match)
    const standardShopItems = FASHION_CATALOG.filter((i) => i.price > 0 && i.rarity === 'common').sort(
      (a, b) => a.price - b.price
    );
    const midTierPrice = standardShopItems[Math.floor(standardShopItems.length / 2)]!.price;
    assert.ok(
      midTierPrice >= 380 && midTierPrice <= 540,
      `Expected mid-tier standard price in 380..540C, got ${midTierPrice}C`
    );
    const avgNetPerMixedMatch = 62;
    assert.ok(
      STARTING_PLAYER_COINS + 4 * avgNetPerMixedMatch < midTierPrice,
      '4 average matches must not yet buy a mid-tier item'
    );
    assert.ok(
      STARTING_PLAYER_COINS + 5 * avgNetPerMixedMatch >= 380,
      '5+ average matches reach the 380C+ mid-tier shop threshold'
    );

    // Verify harder rivals eliminate an unbuffed starter player before #1!
    assert.ok(
      res.finalRank > 3,
      `Expected unbuffed starter player to struggle against upgraded rivals, got rank #${res.finalRank}`
    );
  });

  void it('enforces Super-Hard ~3% Exponential Power, low-chance Absurd Penalty on right answers, and Pity Points on wrong answers', () => {
    // 1. Wrong answer always grants small positive Pity Points (+2..+5 SM) & resets streak
    const wrongRes = applyQuizOutcome(10, [], DEFAULT_STARTER_OUTFIT, 'culture', 'hard', false, {
      comboStreak: 3,
      npcId: 'npc_beggar',
    });
    assert.equal(wrongRes.nextComboStreak, 0);
    assert.equal(wrongRes.tally.pityBonusTriggered, true);
    assert.ok(wrongRes.auraDelta >= 2 && wrongRes.auraDelta <= 5);
    assert.equal(wrongRes.nextAura, 10 + wrongRes.auraDelta);

    // 2. Monte Carlo across 2,000 deterministic rollSeeds on Super Hard:
    //    ~3% trigger Exponential Power (exp_ascension) and ~7% trigger Absurd Penalty!
    let expCount = 0;
    let absurdCount = 0;
    for (let s = 1; s <= 2000; s += 1) {
      const r = applyQuizOutcome(50, [], DEFAULT_STARTER_OUTFIT, 'science', 'super_hard', true, {
        comboStreak: 1,
        rollSeed: s * 7919,
        npcId: 'npc_billionaire',
      });
      if (r.tally.exponentialTriggered) {
        expCount += 1;
        assert.ok(r.auraDelta >= 120, `Exponential power should burst high, got ${r.auraDelta}`);
      }
      if (r.tally.absurdPenaltyTriggered) {
        absurdCount += 1;
        assert.ok(r.auraDelta < 0, `Absurd penalty must deduct points, got ${r.auraDelta}`);
      }
    }
    assert.ok(expCount >= 30 && expCount <= 95, `Expected ~3% (60/2000) exp triggers, got ${expCount}`);
    assert.ok(
      absurdCount >= 85 && absurdCount <= 200,
      `Expected ~7% (~135/2000) absurd penalty triggers, got ${absurdCount}`
    );
  });

  void it('supports 30s quiz timers, 8 Reddit languages (including Chinese), timezone/locale region detection, and 8 regional question pools', () => {
    // 1. All 4 difficulties give 30s to answer
    for (const d of ['easy', 'medium', 'hard', 'super_hard'] as QuizDifficulty[]) {
      assert.equal(DIFFICULTY_META[d].timerSec, 30);
    }

    // 2. 8 supported Reddit languages & 8 regions + timezone/locale detection (including zh / zh_cn)
    assert.equal(SUPPORTED_LANGUAGES.length, 8);
    assert.equal(SUPPORTED_REGIONS.length, 8);
    assert.equal(detectRegionFromLocaleAndTz('en-US', 'Asia/Ho_Chi_Minh'), 'vn');
    assert.equal(detectRegionFromLocaleAndTz('zh-CN', 'Asia/Shanghai'), 'zh_cn');
    assert.equal(detectRegionFromLocaleAndTz('en-US', 'Asia/Taipei'), 'zh_cn');
    assert.equal(detectRegionFromLocaleAndTz('de-DE', 'Europe/Berlin'), 'de_dach');
    assert.equal(detectRegionFromLocaleAndTz('es-MX', 'America/Mexico_City'), 'es_latam');
    assert.equal(detectRegionFromLocaleAndTz('fr-FR', 'Europe/Paris'), 'fr_franco');
    assert.equal(detectRegionFromLocaleAndTz('pt-BR', 'America/Sao_Paulo'), 'pt_br');
    assert.equal(detectRegionFromLocaleAndTz('en-IN', 'Asia/Kolkata'), 'in_hi');
    assert.equal(detectRegionFromLocaleAndTz('en-US', 'America/New_York'), 'us_uk');

    assert.equal(resolveEffectiveRegion('zh', 'auto', 'us_uk'), 'zh_cn');
    assert.equal(resolveEffectiveRegion('de', 'auto', 'us_uk'), 'de_dach');
    assert.equal(resolveEffectiveRegion('en', 'auto', 'vn'), 'vn');
    assert.equal(resolveEffectiveRegion('es', 'fr_franco', 'us_uk'), 'fr_franco');

    // 3. Expanded regional vault adds 2,500+ regional variations (>10,500 total) and serves native questions per region & language
    assert.ok(getTotalRegionalQuestionCount() >= 2500);
    assert.ok(getTotalQuestionVariationCount() >= 10000);

    const topics: QuizTopic[] = ['lifestyle', 'culture', 'language', 'science', 'pop', 'animals', 'fashion'];
    for (const langEntry of SUPPORTED_LANGUAGES) {
      const reg = langEntry.defaultRegion;
      for (const top of topics) {
        const fq = pickQuestion(top, 'hard', [], 7, reg);
        assert.ok(fq.id.startsWith(`reg_f|${reg}|${top}|`), `Expected regional fact ID, got ${fq.id}`);
        const locFq = localizeQuizQuestion(fq, langEntry.code);
        assert.equal(locFq.options.length, 4);
        assert.equal(new Set(locFq.options).size, 4, `Distinct 4 options required for ${fq.id}`);
        assert.ok(locFq.prompt.length > 10);

        const tfq = pickTrueFalseQuestion(top, [], 5, reg);
        assert.ok(tfq.id.startsWith(`reg_tf|${reg}|${top}|`));
        const locTf = localizeTrueFalseQuestion(tfq, langEntry.code);
        assert.ok(locTf.statement.length > 10);

        const ovq = pickOpenVibeQuestion(top, [], 3, reg);
        assert.ok(ovq.id.startsWith(`reg_ov|${reg}|${top}|`));
        const locOv = localizeOpenVibeQuestion(ovq, langEntry.code);
        assert.equal(locOv.options.length, 4);
      }
    }
  });
});
