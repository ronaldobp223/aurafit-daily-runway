import { useLanguage } from '../utils/language';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { STREET_NPCS, applyQuizOutcome } from '../../shared/gameEngine';
import {
  DIFFICULTY_META,
  QUIZ_TOPIC_META,
  pickQuestion,
} from '../../shared/quizBank';
import type {
  AuraBuff,
  CharacterGender,
  EquippedOutfit,
  QuizDifficulty,
  QuizQuestion,
  QuizTopic,
  StreetQuizOutcome,
} from '../../shared/types';
import { QUIZ_VI } from '../utils/quizVi';
import { sfx } from '../utils/sfx';
import { Avatar2D } from './Avatar2D';
import { OptionalImg } from './OptionalImg';

type SceneStreetProps = {
  equipped: EquippedOutfit;
  gender: CharacterGender;
  dateSeedOffset: number;
  onCompleteStreet: (outcomes: StreetQuizOutcome[]) => void;
  onBackHome: () => void;
};

type StepPhase = 'walking' | 'choose' | 'answering' | 'feedback';

const TOPIC_ICONS: Array<{ id: QuizTopic; icon: string; short: string }> = [
  { id: 'lifestyle', icon: '☕', short: 'Life' },
  { id: 'culture', icon: '🏛️', short: 'Culture' },
  { id: 'language', icon: '💬', short: 'Meme' },
  { id: 'science', icon: '🔬', short: 'Tech' },
  { id: 'pop', icon: '🌟', short: 'Pop' },
  { id: 'animals', icon: '🐾', short: 'Wild' },
  { id: 'fashion', icon: '👗', short: 'Style' },
];

const DIFFS: QuizDifficulty[] = ['easy', 'medium', 'hard'];

export const SceneStreet = ({
  equipped,
  gender,
  dateSeedOffset,
  onCompleteStreet,
  onBackHome,
}: SceneStreetProps) => {
  const { lang, t } = useLanguage();
  const [npcIndex, setNpcIndex] = useState(0);
  const [phase, setPhase] = useState<StepPhase>('walking');
  const [selectedTopic, setSelectedTopic] = useState<QuizTopic>('culture');
  const [selectedDiff, setSelectedDiff] = useState<QuizDifficulty>('medium');
  const [showTopicInfo, setShowTopicInfo] = useState(false);
  const [showFunFact, setShowFunFact] = useState(false);
  const [activeQuestion, setActiveQuestion] = useState<QuizQuestion | null>(
    null
  );
  const [chosenOptIdx, setChosenOptIdx] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(12);
  const lockedAnswer = useRef(false);
  const [usedIds, setUsedIds] = useState<string[]>([]);
  const [aura, setAura] = useState(0);
  const [streetCoins, setStreetCoins] = useState(0);
  const [buffs, setBuffs] = useState<AuraBuff[]>([]);
  const [outcomes, setOutcomes] = useState<StreetQuizOutcome[]>([]);
  const [empowerTick, setEmpowerTick] = useState(0);
  const [lastFeedback, setLastFeedback] = useState<{
    correct: boolean;
    auraDelta: number;
    coinsEarned: number;
    buffLabel: string | null;
    buffColor: string;
  } | null>(null);

  const currentNpc = STREET_NPCS[npcIndex] ?? STREET_NPCS[0]!;
  const questionText =
    activeQuestion && lang === 'vi'
      ? (QUIZ_VI[activeQuestion.id] ?? activeQuestion)
      : activeQuestion;
  const isWalking = phase === 'walking';

  useEffect(() => {
    if (phase !== 'walking') return;
    const timer = setTimeout(() => {
      setPhase('choose');
    }, 1150);
    return () => clearTimeout(timer);
  }, [phase, npcIndex]);

  const submitAnswer = (chosenIdx: number | null) => {
    if (!activeQuestion || phase !== 'answering' || lockedAnswer.current)
      return;
    lockedAnswer.current = true;
    setChosenOptIdx(chosenIdx ?? -1);
    setShowFunFact(false);

    const isCorrect = chosenIdx === activeQuestion.correctIndex;
    const res = applyQuizOutcome(
      aura,
      buffs,
      equipped,
      selectedTopic,
      selectedDiff,
      isCorrect
    );

    if (isCorrect) {
      sfx.correct();

      setEmpowerTick((t) => t + 1);
    } else {
      sfx.wrong();
    }

    setAura(res.nextAura);
    setBuffs(res.nextBuffs);
    setStreetCoins((c) => c + res.coinsEarned);
    setOutcomes((prev) => [
      ...prev,
      {
        npcId: currentNpc.id,
        topic: selectedTopic,
        difficulty: selectedDiff,
        questionId: activeQuestion.id,
        correct: isCorrect,
        auraDelta: res.auraDelta,
        coinsEarned: res.coinsEarned,
        grantedBuff: res.grantedBuff,
      },
    ]);
    setLastFeedback({
      correct: isCorrect,
      auraDelta: res.auraDelta,
      coinsEarned: res.coinsEarned,
      buffLabel: res.grantedBuff ? res.grantedBuff.label : null,
      buffColor: QUIZ_TOPIC_META[selectedTopic].vfxColor,
    });
  };

  useEffect(() => {
    if (phase !== 'answering' || chosenOptIdx === null) return;
    const timer = window.setTimeout(() => {
      if (lastFeedback?.correct) sfx.powerUp();
      setPhase('feedback');
    }, 340);
    return () => window.clearTimeout(timer);
  }, [phase, chosenOptIdx, lastFeedback?.correct]);

  useEffect(() => {
    if (phase !== 'answering' || chosenOptIdx !== null) return;
    const id = setTimeout(() => {
      if (timeLeft <= 1) {
        submitAnswer(null);
      } else {
        setTimeLeft((t) => t - 1);
      }
    }, 1000);
    return () => clearTimeout(id);
  });

  const handleStartQuiz = () => {
    sfx.click();
    const q = pickQuestion(
      selectedTopic,
      selectedDiff,
      usedIds,
      dateSeedOffset + npcIndex
    );
    setUsedIds((prev) => [...prev, q.id]);
    setActiveQuestion(q);
    lockedAnswer.current = false;
    setChosenOptIdx(null);
    setTimeLeft(DIFFICULTY_META[selectedDiff].timerSec);
    setPhase('answering');
  };

  const handleContinue = () => {
    sfx.click();
    if (npcIndex + 1 < STREET_NPCS.length) {
      setNpcIndex((i) => i + 1);
      setLastFeedback(null);
      setPhase('walking');
    } else {
      onCompleteStreet(outcomes);
    }
  };

  const topicMeta = QUIZ_TOPIC_META[selectedTopic];

  return (
    <div className="flex flex-col gap-2.5 w-full max-w-4xl mx-auto">
      {/* Compact Top Status Strip */}
      <div className="pixel-panel-sm flex items-center justify-between gap-2 bg-[#fffbeb] px-3 py-1.5 text-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBackHome}
            className="pixel-btn font-pixel px-2 py-0.5 bg-white hover:bg-amber-100 font-black text-[#18181b] text-[10px] cursor-pointer"
          >
            {t('← MIRROR')}
          </button>
          <span className="font-pixel font-black text-[#18181b]">
            {t('STOP')} {npcIndex + 1}/{STREET_NPCS.length}
          </span>
        </div>
        <div className="flex items-center gap-2.5 font-pixel font-black">
          <span className="text-purple-800">✨ +{aura}</span>
          <span className="text-amber-800">💰 +{streetCoins}C</span>
        </div>
      </div>

      {/* 2D Parallax Pixel Street Stage + Flying Aura Orbs Infusing Clothes */}
      <div
        className={`pixel-panel relative overflow-hidden h-58 sm:h-66 bg-sky-200 ${
          phase === 'feedback' && lastFeedback && !lastFeedback.correct
            ? 'animate-quiz-shake'
            : ''
        }`}
      >
        {/* Correct Answer Camera Strobe Flash */}
        {phase === 'feedback' && lastFeedback?.correct ? (
          <div
            className="pointer-events-none absolute inset-0 z-10 opacity-25 animate-aura-pulse"
            style={{ backgroundColor: lastFeedback.buffColor }}
          />
        ) : null}

        <div
          className={`street-panorama absolute inset-0 flex w-[400%] pointer-events-none ${isWalking ? 'is-walking' : ''}`}
          style={
            {
              '--street-from': `${-6 * npcIndex}%`,
              '--street-to': `${-6 * (npcIndex + 1)}%`,
            } as CSSProperties
          }
        >
          {[false, true, false, true].map((mirrored, dup) => (
            <div key={dup} className="w-1/4 h-full relative">
              <OptionalImg
                src="/assets/backgrounds/street_bg.png"
                alt={t('Street Background')}
                className={`w-full h-full object-cover object-bottom pixelated ${
                  mirrored ? '-scale-x-100' : ''
                }`}
                fallback={null}
              />
            </div>
          ))}
        </div>

        {/* Player Character + Flying Energy Orbs Infusing Directly Into Outfit */}
        <div className="absolute bottom-2 left-5 sm:left-14 z-20 flex flex-col items-center">
          {/* 5 Energy Orbs Flying Into Character's Clothes on Correct Answer */}
          {empowerTick > 0 && lastFeedback?.correct ? (
            <div
              key={`orbs-${empowerTick}`}
              className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
            >
              {[-60, -28, 0, 32, 68].map((offsetX, idx) => (
                <span
                  key={idx}
                  className="w-3.5 h-3.5 rounded-full border-2 border-[#18181b] animate-orb-fly"
                  style={
                    {
                      backgroundColor: lastFeedback.buffColor,
                      boxShadow: `0 0 10px ${lastFeedback.buffColor}`,
                      animationDelay: `${idx * 65}ms`,
                      '--orb-x': `${offsetX}px`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          ) : null}

          {phase === 'feedback' && lastFeedback ? (
            <span
              className={`font-pixel mb-0.5 px-2 py-0.5 text-[10px] font-black border-2 border-[#18181b] shadow-[2px_2px_0_#18181b] animate-pixel-float ${
                lastFeedback.correct
                  ? 'bg-emerald-300 text-[#18181b]'
                  : 'bg-rose-400 text-[#18181b]'
              }`}
            >
              {lastFeedback.correct
                ? `${t('⚡ OUTFIT CHARGED!')} +${lastFeedback.auraDelta}✨`
                : `${t('💦 SLIP!')} ${lastFeedback.auraDelta}✨`}
            </span>
          ) : null}

          <Avatar2D
            key={`av-${empowerTick}`}
            equipped={equipped}
            gender={gender}
            buffs={buffs}
            mode={isWalking ? 'walk' : 'idle'}
            size="md"
            empowerBurst={empowerTick > 0 && Boolean(lastFeedback?.correct)}
          />
        </div>

        {/* Compact Active Buff Icons Top-Left */}
        <div className="absolute top-2.5 left-3 z-20 flex flex-wrap gap-1">
          {buffs.map((b) => (
            <span
              key={b.id}
              className="font-pixel px-2 py-0.5 rounded-xs border-2 border-[#18181b] text-[10px] font-black text-white shadow-[2px_2px_0_#18181b]"
              style={{ backgroundColor: b.vfxColor }}
            >
              ✨ {t(b.label)} L{b.level}
            </span>
          ))}
        </div>

        {/* NPC Half-Body Portrait */}
        {!isWalking ? (
          <div className="absolute bottom-0 right-4 sm:right-14 z-20 flex flex-col items-center">
            <span className="font-pixel mb-0.5 px-2 py-0.5 rounded-xs border-2 border-[#18181b] bg-amber-300 text-[#18181b] text-[9px] font-black shadow-[2px_2px_0_#18181b]">
              {currentNpc.name.toUpperCase()}
            </span>
            <OptionalImg
              src={currentNpc.assetPath}
              alt={currentNpc.name}
              className="w-28 h-36 sm:w-32 sm:h-40 object-contain object-bottom pixelated avatar-depth"
              fallback={<span className="text-4xl">🎤</span>}
            />
          </div>
        ) : (
          <div className="font-pixel absolute bottom-4 right-5 z-20 px-3 py-1 rounded-sm bg-[#fffbeb] border-2 border-[#18181b] text-[11px] font-black text-[#18181b] shadow-[2px_2px_0_#18181b]">
            {t('🚶 STRUTTING...')}
          </div>
        )}
      </div>

      {/* Minimalist Choose Panel (Icon-First Topic & Difficulty Pills) */}
      {phase === 'choose' ? (
        <div className="pixel-panel bg-white p-3.5 space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[11px] font-black text-[#18181b]">
                {t('1. PICK AURA BUFF')}
              </span>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setShowTopicInfo((v) => !v);
                }}
                className="font-pixel text-[10px] px-2 py-0.5 rounded-xs border border-[#18181b] bg-[#fffbeb] font-black cursor-pointer"
              >
                <span style={{ color: topicMeta.vfxColor }}>
                  ● {t(topicMeta.buffLabel)}
                </span>{' '}
                ⓘ
              </button>
            </div>

            {showTopicInfo ? (
              <p className="rounded-xs bg-amber-50 border border-[#18181b] px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                {t(topicMeta.summary)}
              </p>
            ) : null}

            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
              {TOPIC_ICONS.map((topic) => {
                const active = selectedTopic === topic.id;
                const meta = QUIZ_TOPIC_META[topic.id];
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setSelectedTopic(topic.id);
                    }}
                    className={`rounded-sm border-2 border-[#18181b] py-2 px-1 text-center cursor-pointer transition ${
                      active
                        ? 'bg-indigo-600 text-white shadow-[2px_2px_0_#18181b]'
                        : 'bg-[#fffbeb] hover:bg-amber-100 text-[#18181b]'
                    }`}
                  >
                    <div className="text-base leading-none">{topic.icon}</div>
                    <div className="font-pixel text-[10px] font-black mt-1">
                      {t(topic.short)}
                    </div>
                    <div
                      className="mx-auto mt-1 w-4 h-1 rounded-full"
                      style={{ backgroundColor: meta.vfxColor }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="font-pixel text-[11px] font-black text-[#18181b]">
              {t('2. RISK TIER')}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {DIFFS.map((d) => {
                const dm = DIFFICULTY_META[d];
                const active = selectedDiff === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setSelectedDiff(d);
                    }}
                    className={`rounded-sm border-2 border-[#18181b] py-2 px-2.5 text-center cursor-pointer transition ${
                      active
                        ? 'bg-purple-600 text-white shadow-[2px_2px_0_#18181b]'
                        : 'bg-white hover:bg-purple-50 text-[#18181b]'
                    }`}
                  >
                    <span className="font-pixel text-xs font-black block">
                      {t(dm.label)}
                    </span>
                    <span className="font-pixel text-[10px] font-bold opacity-90">
                      +{dm.auraWin}✨ +{dm.coinsWin}C
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleStartQuiz}
            className="pixel-btn font-pixel w-full py-2.5 font-black text-xs sm:text-sm bg-emerald-400 hover:bg-emerald-300 text-[#18181b] cursor-pointer"
          >
            {t('⚡ START (')}
            {DIFFICULTY_META[selectedDiff].timerSec}S) →
          </button>
        </div>
      ) : null}

      {/* Answering Phase with Immediate Color Lock-in */}
      {phase === 'answering' && activeQuestion && questionText ? (
        <div className="pixel-panel bg-white p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="font-pixel px-2 py-0.5 rounded-xs border-2 border-[#18181b] bg-indigo-100 text-[#18181b] text-[10px]">
              {t(topicMeta.buffLabel)} •{' '}
              {t(DIFFICULTY_META[selectedDiff].label)}
            </span>
            <span
              className={`font-pixel px-2.5 py-0.5 rounded-xs border-2 border-[#18181b] font-black text-xs ${
                timeLeft <= 4
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'bg-amber-200 text-[#18181b]'
              }`}
            >
              ⏱ {timeLeft}S
            </span>
          </div>

          <p className="text-sm sm:text-base font-extrabold text-[#18181b] leading-snug">
            {questionText.prompt}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {questionText.options.map((opt, idx) => {
              const isPicked = chosenOptIdx === idx;
              const isAnswer = activeQuestion.correctIndex === idx;
              const locked = chosenOptIdx !== null;
              const stateClass = !locked
                ? 'bg-[#fffbeb] hover:bg-indigo-100 text-[#18181b]'
                : isAnswer
                  ? 'bg-emerald-300 text-[#18181b] scale-[1.02]'
                  : isPicked
                    ? 'bg-rose-300 text-[#18181b]'
                    : 'bg-slate-100 opacity-60';

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={locked}
                  onClick={() => submitAnswer(idx)}
                  className={`pixel-btn text-left p-2.5 text-xs sm:text-sm font-bold cursor-pointer transition ${stateClass}`}
                >
                  <span className="font-pixel inline-block w-5 font-black text-indigo-800">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Compact Feedback Strip (Fun Fact hidden behind ⓘ unless tapped!) */}
      {phase === 'feedback' && lastFeedback ? (
        <div
          className={`pixel-panel p-3.5 space-y-2.5 ${
            lastFeedback.correct ? 'bg-emerald-100' : 'bg-rose-100'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-pixel text-sm font-black text-[#18181b]">
                {lastFeedback.correct
                  ? t('⚡ OUTFIT EMPOWERED!')
                  : t('💨 MISSED!')}
              </span>
              {lastFeedback.buffLabel ? (
                <span
                  className="font-pixel px-2 py-0.5 rounded-xs border border-[#18181b] text-[10px] font-black text-white"
                  style={{ backgroundColor: lastFeedback.buffColor }}
                >
                  +{t(lastFeedback.buffLabel)}
                </span>
              ) : null}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="font-pixel text-xs font-black text-[#18181b]">
                {lastFeedback.auraDelta >= 0
                  ? `+${lastFeedback.auraDelta}✨`
                  : `${lastFeedback.auraDelta}✨`}{' '}
                • +{lastFeedback.coinsEarned}C
              </span>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setShowFunFact((v) => !v);
                }}
                className="pixel-btn font-pixel px-2 py-0.5 bg-white text-[#18181b] text-[10px] font-black cursor-pointer"
                title={t('Read Trivia Note')}
              >
                💡 ⓘ
              </button>
            </div>
          </div>

          {showFunFact ? (
            <p className="rounded-xs bg-white/85 border border-[#18181b] px-2.5 py-1.5 text-xs font-medium text-slate-800">
              💡 {questionText?.funFact}
            </p>
          ) : null}

          <button
            type="button"
            onClick={handleContinue}
            className="pixel-btn font-pixel w-full py-2.5 font-black text-xs sm:text-sm bg-[#18181b] hover:bg-slate-800 text-amber-300 cursor-pointer"
          >
            {npcIndex + 1 < STREET_NPCS.length
              ? `${t('NEXT STOP')} (${npcIndex + 2}/${STREET_NPCS.length}) →`
              : t('🎬 ENTER LIVE CATWALK SHOW →')}
          </button>
        </div>
      ) : null}
    </div>
  );
};
