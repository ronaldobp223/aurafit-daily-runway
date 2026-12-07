import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_STARTER_OUTFIT, FASHION_CATALOG, STARTER_ITEM_IDS } from '../../shared/fashionCatalog.ts';
import {
  PRACTICE_EDITION_OPTIONS,
  applyQuizOutcome,
  buildRunwayOpponents,
  evaluateOutfitStats,
  getDailyThemeForDate,
  getPracticeThemeByIndex,
  simulateRunwayContest,
} from '../../shared/gameEngine.ts';
import {
  DAILY_MEMOS,
  JUDGES_COUNCIL,
  NANA_HALO_JUDGE,
  evalMemoImpact,
  shouldTriggerNanaHaloCoup,
} from '../../shared/judgeEngine.ts';
import { QUIZ_BANK, pickQuestion } from '../../shared/quizBank.ts';
import type { QuizDifficulty, QuizTopic, StreetQuizOutcome } from '../../shared/types.ts';

void describe('AuraFit Core Engine & 10-Judge Council', () => {
  void it('has 45 fashion items across 5 slots & 8 styles and 10 total judges', () => {
    assert.equal(FASHION_CATALOG.length, 45);
    assert.equal(JUDGES_COUNCIL.length, 9);
    assert.equal(NANA_HALO_JUDGE.id, 'nana_halo');
    const slots = new Set(FASHION_CATALOG.map((i) => i.slot));
    const styles = new Set(FASHION_CATALOG.map((i) => i.primaryStyle));
    assert.equal(slots.size, 5);
    assert.equal(styles.size, 8);
    assert.equal(STARTER_ITEM_IDS.length, 6);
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
    assert.equal(quizRes.nextAura, 55);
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
});
