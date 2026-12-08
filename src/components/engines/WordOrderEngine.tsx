import React, { useEffect, useState } from 'react';
import { Check, RotateCcw, Sparkles } from 'lucide-react';
import { MentorCharacter, pickRandomQuote } from '../../data/petsData';
import { SavedQuestionState, WordOrderQuestion } from '../../types/platform';
import { TrainerSidePanel } from './TrainerSidePanel';

interface WordOrderEngineProps {
  question: WordOrderQuestion;
  isReviewMode?: boolean;
  isLastQuestion?: boolean;
  canGoPrev?: boolean;
  savedState?: SavedQuestionState<{ orderedIndices: number[] }>;
  comboStreak?: number;
  activeMentor?: MentorCharacter | null;
  userXp?: number;
  onRequestHint?: () => boolean;
  onAnswered: (
    isCorrect: boolean,
    userState?: { orderedIndices: number[] },
    mentorQuote?: string | null
  ) => void;
  onPrev?: () => void;
  onNext: () => void;
  onMarkLearned?: (questionId: string) => void;
}

export const WordOrderEngine: React.FC<WordOrderEngineProps> = ({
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
  const [orderedIndices, setOrderedIndices] = useState<number[]>(
    () => savedState?.userState?.orderedIndices ?? []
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
    setOrderedIndices(savedState?.userState?.orderedIndices ?? []);
    setSubmitted(Boolean(savedState));
    setIsCorrect(Boolean(savedState?.isCorrect));
    setShowHint(false);
    setHintUnlocked(false);
    setLearnedClicked(false);
    setMentorQuote(savedState?.mentorQuote ?? null);
  }, [question.id, savedState]);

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

  const handleAddWord = (idx: number) => {
    if (submitted || orderedIndices.includes(idx)) return;
    setOrderedIndices((prev) => [...prev, idx]);
  };

  const handleRemoveWord = (idx: number) => {
    if (submitted) return;
    setOrderedIndices((prev) => prev.filter((item) => item !== idx));
  };

  const handleReset = () => {
    if (submitted) return;
    setOrderedIndices([]);
  };

  const formatWordDisplay = (word: string, positionIndex: number) => {
    if (question.mode === 'sentence' && positionIndex === 0 && word.length > 0) {
      return word[0].toUpperCase() + word.slice(1);
    }
    return word;
  };

  const handleCheck = () => {
    if (submitted || orderedIndices.length !== question.words.length) return;

    const userWords = orderedIndices.map((i) =>
      question.words[i].trim().toLowerCase()
    );
    const allAccepted = [
      question.correctOrder,
      ...(question.acceptedOrders ?? []),
    ];

    const matched = allAccepted.some(
      (candidate) =>
        candidate.length === userWords.length &&
        candidate.every(
          (w, idx) => w.trim().toLowerCase() === userWords[idx]
        )
    );

    let quote: string | null = null;
    if (activeMentor) {
      if (matched) {
        if (comboStreak + 1 >= 2) {
          quote = pickRandomQuote(activeMentor.comboQuotes);
        }
      } else {
        quote = pickRandomQuote(activeMentor.mistakeQuotes);
      }
    }

    setSubmitted(true);
    setIsCorrect(matched);
    setMentorQuote(quote);
    onAnswered(matched, { orderedIndices }, quote);
  };

  const correctFormatted =
    question.mode === 'sentence'
      ? `${question.correctOrder
          .map((w, idx) => (idx === 0 ? w[0].toUpperCase() + w.slice(1) : w))
          .join(' ')}.`
      : question.correctOrder.join(', ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-8 rounded-2xl bg-slate-900/80 border border-slate-800/90 p-5 sm:p-7 space-y-6">
        <div className="space-y-2">
          {question.topicTag && (
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-violet-500/15 border border-violet-500/30 text-xs font-semibold text-violet-300">
              {question.topicTag}
            </span>
          )}
          <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-snug whitespace-pre-line">
            {question.prompt}
          </h2>
        </div>

        {/* Верхняя линия ответа */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              {question.mode === 'alphabet'
                ? 'Выстрой слова в алфавитном порядке (нажимай на карточки снизу):'
                : 'Собери предложение по порядку (нажимай на карточки снизу):'}
            </span>
            {!submitted && orderedIndices.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Очистить</span>
              </button>
            )}
          </div>

          <div
            className={`min-h-[76px] p-3.5 rounded-2xl border-2 border-dashed flex flex-wrap items-center gap-2.5 transition-colors ${
              submitted
                ? isCorrect
                  ? 'bg-emerald-500/10 border-emerald-500/50'
                  : 'bg-rose-500/10 border-rose-500/50'
                : 'bg-[#080B14]/85 border-slate-700/80'
            }`}
          >
            {orderedIndices.length === 0 ? (
              <span className="text-sm text-slate-500 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-violet-400" />
                Нажимай на слова ниже — они выстроятся здесь в ряд
              </span>
            ) : (
              <>
                {orderedIndices.map((wordIdx, posIdx) => {
                  const label = formatWordDisplay(
                    question.words[wordIdx],
                    posIdx
                  );
                  return (
                    <button
                      key={`${wordIdx}-${posIdx}`}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleRemoveWord(wordIdx)}
                      title={submitted ? undefined : 'Нажми, чтобы убрать слово'}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border font-display font-bold text-base transition-all ${
                        submitted
                          ? isCorrect
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100 cursor-default'
                            : 'bg-rose-500/20 border-rose-400 text-rose-100 cursor-default'
                          : 'bg-violet-600/25 hover:bg-rose-500/20 border-violet-400/60 hover:border-rose-400 text-white cursor-pointer'
                      }`}
                    >
                      <span className="text-xs font-mono-num opacity-70">
                        {posIdx + 1}.
                      </span>
                      <span>{label}</span>
                    </button>
                  );
                })}
                {question.mode === 'sentence' &&
                  orderedIndices.length === question.words.length && (
                    <span className="font-display font-bold text-xl text-violet-300">
                      .
                    </span>
                  )}
              </>
            )}
          </div>
        </div>

        {/* Банк исходных карточек-слов */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          {question.words.map((word, idx) => {
            const isUsed = orderedIndices.includes(idx);
            return (
              <button
                key={`${word}-${idx}`}
                type="button"
                disabled={submitted || isUsed}
                onClick={() => handleAddWord(idx)}
                className={`px-4 py-2.5 rounded-xl border font-display font-bold text-base transition-all ${
                  isUsed
                    ? 'bg-slate-900/40 border-slate-800 text-slate-600 opacity-45 cursor-default'
                    : submitted
                    ? 'bg-slate-900/60 border-slate-800 text-slate-400 cursor-default'
                    : 'bg-[#080B14] hover:bg-violet-500/20 border-slate-700 hover:border-violet-400 text-slate-100 shadow-sm cursor-pointer active:scale-95'
                }`}
              >
                {word}
              </button>
            );
          })}
        </div>

        {!submitted && (
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              disabled={orderedIndices.length !== question.words.length}
              onClick={handleCheck}
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all ${
                orderedIndices.length === question.words.length
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white shadow-lg shadow-violet-600/25 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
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
        correctAnswerHighlight={correctFormatted}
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
