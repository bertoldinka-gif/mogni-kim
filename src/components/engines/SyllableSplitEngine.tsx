import React, { useEffect, useState } from 'react';
import { Ban, Check } from 'lucide-react';
import { MentorCharacter, pickRandomQuote } from '../../data/petsData';
import {
  SavedQuestionState,
  SyllableSplitQuestion,
} from '../../types/platform';
import { TrainerSidePanel } from './TrainerSidePanel';

interface SyllableSplitEngineProps {
  question: SyllableSplitQuestion;
  isReviewMode?: boolean;
  isLastQuestion?: boolean;
  canGoPrev?: boolean;
  savedState?: SavedQuestionState<{
    splitsByWord: number[][];
    unbreakableByWord: boolean[];
  }>;
  comboStreak?: number;
  activeMentor?: MentorCharacter | null;
  userXp?: number;
  onRequestHint?: () => boolean;
  onAnswered: (
    isCorrect: boolean,
    userState?: {
      splitsByWord: number[][];
      unbreakableByWord: boolean[];
    },
    mentorQuote?: string | null
  ) => void;
  onPrev?: () => void;
  onNext: () => void;
  onMarkLearned?: (questionId: string) => void;
}

export const SyllableSplitEngine: React.FC<SyllableSplitEngineProps> = ({
  question,
  isReviewMode = false,
  isLastQuestion = false,
  canGoPrev = false,
  savedState,
  comboStreak = 0,
  activeMentor = null,
  userXp = 999,
  onRequestHint,
  onAnswered,
  onPrev,
  onNext,
  onMarkLearned,
}) => {
  const [splitsByWord, setSplitsByWord] = useState<number[][]>(
    () =>
      savedState?.userState?.splitsByWord ??
      question.items.map(() => [])
  );
  const [unbreakableByWord, setUnbreakableByWord] = useState<boolean[]>(
    () =>
      savedState?.userState?.unbreakableByWord ??
      question.items.map(() => false)
  );
  const [submitted, setSubmitted] = useState(() => Boolean(savedState));
  const [isCorrect, setIsCorrect] = useState(() =>
    Boolean(savedState?.isCorrect)
  );
  const [showHint, setShowHint] = useState(false);
  const [hintUnlocked, setHintUnlocked] = useState(false);
  const [learnedClicked, setLearnedClicked] = useState(false);
  const [mentorQuote, setMentorQuote] = useState<string | null>(
    () => savedState?.mentorQuote ?? null
  );

  useEffect(() => {
    setSplitsByWord(
      savedState?.userState?.splitsByWord ?? question.items.map(() => [])
    );
    setUnbreakableByWord(
      savedState?.userState?.unbreakableByWord ??
        question.items.map(() => false)
    );
    setSubmitted(Boolean(savedState));
    setIsCorrect(Boolean(savedState?.isCorrect));
    setShowHint(false);
    setHintUnlocked(false);
    setLearnedClicked(false);
    setMentorQuote(savedState?.mentorQuote ?? null);
  }, [question.id, question.items, savedState]);

  const dividerChar = question.mode === 'syllables' ? '|' : '-';
  const canAffordHint = userXp >= 5;

  const handleToggleHint = () => {
    if (showHint) {
      setShowHint(false);
      return;
    }
    if (hintUnlocked) {
      setShowHint(true);
      return;
    }
    if (!canAffordHint) return;
    if (onRequestHint && !onRequestHint()) return;
    setHintUnlocked(true);
    setShowHint(true);
  };

  const toggleGap = (wordIdx: number, gapIdx: number) => {
    if (submitted || unbreakableByWord[wordIdx]) return;
    setSplitsByWord((prev) =>
      prev.map((gaps, idx) => {
        if (idx !== wordIdx) return gaps;
        const exists = gaps.includes(gapIdx);
        return exists
          ? gaps.filter((g) => g !== gapIdx)
          : [...gaps, gapIdx].sort((a, b) => a - b);
      })
    );
  };

  const toggleUnbreakable = (wordIdx: number) => {
    if (submitted) return;
    setUnbreakableByWord((prev) =>
      prev.map((val, idx) => (idx === wordIdx ? !val : val))
    );
    setSplitsByWord((prev) =>
      prev.map((gaps, idx) => (idx === wordIdx ? [] : gaps))
    );
  };

  const buildWordResult = (wordIdx: number): string => {
    if (question.mode === 'hyphenation' && unbreakableByWord[wordIdx]) {
      return 'NO_SPLIT';
    }
    const word = question.items[wordIdx].word;
    const gaps = new Set(splitsByWord[wordIdx] ?? []);
    let out = '';
    for (let i = 0; i < word.length; i++) {
      out += word[i];
      if (gaps.has(i)) out += dividerChar;
    }
    return out;
  };

  const isWordCorrect = (wordIdx: number): boolean => {
    const result = buildWordResult(wordIdx).toLowerCase();
    return question.items[wordIdx].acceptedSplits.some(
      (acc) => acc.trim().toLowerCase() === result
    );
  };

  const handleCheck = () => {
    if (submitted) return;
    const allOk = question.items.every((_, idx) => isWordCorrect(idx));

    let quote: string | null = null;
    if (activeMentor) {
      if (allOk) {
        if (comboStreak + 1 >= 2) {
          quote = pickRandomQuote(activeMentor.comboQuotes);
        }
      } else {
        quote = pickRandomQuote(activeMentor.mistakeQuotes);
      }
    }

    setSubmitted(true);
    setIsCorrect(allOk);
    setMentorQuote(quote);
    onAnswered(allOk, { splitsByWord, unbreakableByWord }, quote);
  };

  const correctHighlight = question.items
    .map((it) => `${it.word} → ${it.displaySplit}`)
    .join(' · ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 rounded-2xl bg-slate-900/80 border border-slate-800/90 p-5 sm:p-7 space-y-6">
        <div className="space-y-2">
          {question.topicTag && (
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-violet-500/15 border border-violet-500/30 text-xs font-semibold text-violet-300">
              {question.topicTag}
            </span>
          )}
          <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-snug whitespace-pre-line">
            {question.prompt}
          </h2>
          <p className="text-xs text-slate-400">
            {question.mode === 'syllables'
              ? 'Нажимай между буквами каждого слова, чтобы поставить вертикальную черту |'
              : 'Нажимай между буквами, чтобы поставить чёрточку переноса -, или нажми «Нельзя переносить»'}
          </p>
        </div>

        <div className="space-y-3.5">
          {question.items.map((item, wordIdx) => {
            const letters = Array.from(item.word);
            const activeGaps = splitsByWord[wordIdx] ?? [];
            const isUnbreakable = Boolean(unbreakableByWord[wordIdx]);
            const wordRight = submitted ? isWordCorrect(wordIdx) : null;

            return (
              <div
                key={`${item.word}-${wordIdx}`}
                className={`p-3.5 sm:p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 transition-colors ${
                  submitted
                    ? wordRight
                      ? 'bg-emerald-500/10 border-emerald-500/45'
                      : 'bg-rose-500/10 border-rose-500/45'
                    : 'bg-[#080B14]/85 border-slate-800'
                }`}
              >
                {/* Интерактивное слово с кликабельными промежутками между буквами */}
                <div
                  className={`flex flex-wrap items-center select-none ${
                    isUnbreakable ? 'opacity-45' : ''
                  }`}
                >
                  {letters.map((ch, charIdx) => {
                    const hasDivider = activeGaps.includes(charIdx);
                    const isLastChar = charIdx === letters.length - 1;
                    return (
                      <React.Fragment key={charIdx}>
                        <span className="font-display text-2xl sm:text-3xl font-bold text-white px-0.5">
                          {ch}
                        </span>
                        {!isLastChar && (
                          <button
                            type="button"
                            disabled={submitted || isUnbreakable}
                            onClick={() => toggleGap(wordIdx, charIdx)}
                            title={
                              question.mode === 'syllables'
                                ? 'Поставить / убрать границу слога |'
                                : 'Поставить / убрать чёрточку переноса -'
                            }
                            className={`mx-0.5 h-9 min-w-[22px] px-1 rounded-lg flex items-center justify-center font-mono-num font-bold text-xl transition-all ${
                              submitted || isUnbreakable
                                ? 'cursor-default'
                                : 'cursor-pointer hover:bg-violet-500/20'
                            } ${
                              hasDivider
                                ? question.mode === 'syllables'
                                  ? 'bg-cyan-500/25 text-cyan-300 border border-cyan-400/60'
                                  : 'bg-amber-500/25 text-amber-300 border border-amber-400/60'
                                : 'text-slate-600 border border-dashed border-slate-700/70'
                            }`}
                          >
                            {hasDivider ? dividerChar : '·'}
                          </button>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>

                {/* Кнопка «Нельзя переносить» для режима переноса */}
                {question.mode === 'hyphenation' && (
                  <button
                    type="button"
                    disabled={submitted}
                    onClick={() => toggleUnbreakable(wordIdx)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                      submitted ? 'cursor-default' : 'cursor-pointer'
                    } ${
                      isUnbreakable
                        ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                        : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                  >
                    <Ban className="w-3.5 h-3.5" />
                                        <span>Нельзя переносить</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {!submitted && (
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={handleCheck}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white shadow-lg shadow-violet-600/25 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Проверить ответ</span>
            </button>
          </div>
        )}
      </div>

      {/* Правая панель с правилом, подсказкой и наставником */}
      <TrainerSidePanel
        submitted={submitted}
        isCorrect={isCorrect}
        ruleTitle={question.ruleTitle}
        ruleExplanation={question.ruleExplanation}
        hint={question.hint}
        showHint={showHint}
        hintUnlocked={hintUnlocked}
        canAffordHint={canAffordHint}
        onToggleHint={handleToggleHint}
        correctAnswerHighlight={correctHighlight}
        isReviewMode={isReviewMode}
        isLastQuestion={isLastQuestion}
        canGoPrev={canGoPrev}
        learnedClicked={learnedClicked}
        activeMentor={activeMentor}
        mentorQuote={mentorQuote}
        onMarkLearned={
          onMarkLearned
            ? () => {
                setLearnedClicked(true);
                onMarkLearned(question.id);
              }
            : undefined
        }
        onPrev={onPrev}
        onNext={onNext}
      />
    </div>
  );
};
