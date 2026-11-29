import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  Edit3,
  Lightbulb,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { MentorCharacter, pickRandomQuote } from '../../data/petsData';
import { ProofreadQuestion, SavedQuestionState } from '../../types/platform';
import { MentorAvatar } from '../MentorAvatar';

interface ProofreadTextEngineProps {
  question: ProofreadQuestion;
  isReviewMode?: boolean;
  isLastQuestion?: boolean;
  canGoPrev?: boolean;
  savedState?: SavedQuestionState<{ edits: Record<number, string> }>;
  comboStreak?: number;
  activeMentor?: MentorCharacter | null;
  userXp?: number;
  onRequestHint?: () => boolean;
  onAnswered: (
    isCorrect: boolean,
    userState?: { edits: Record<number, string> },
    mentorQuote?: string | null
  ) => void;
  onPrev?: () => void;
  onNext: () => void;
  onMarkLearned?: (questionId: string) => void;
}

interface TextToken {
  index: number;
  raw: string;
  leadingPunct: string;
  coreWord: string;
  trailingPunct: string;
  isWord: boolean;
}

function normalizeWord(w: string): string {
  return w.trim().toLowerCase().replace(/ё/g, 'е');
}

function tokenizeText(text: string): TextToken[] {
  const parts = text.split(/(\s+)/);
  let wordCounter = 0;
  return parts.map((part) => {
    if (!part || /^\s+$/.test(part)) {
      return {
        index: -1,
        raw: part,
        leadingPunct: '',
        coreWord: '',
        trailingPunct: '',
        isWord: false,
      };
    }
    const match = part.match(/^([«„"(\[—–-]*)(.*?)([»“")\].,!?:;…—–-]*)$/);
    const leadingPunct = match ? (match[1] ?? '') : '';
    const coreWord = match ? (match[2] ?? part) : part;
    const trailingPunct = match ? (match[3] ?? '') : '';
    const isWord = /[а-яА-ЯёЁa-zA-Z0-9]/.test(coreWord);
    const idx = isWord ? wordCounter++ : -1;
    return {
      index: idx,
      raw: part,
      leadingPunct,
      coreWord,
      trailingPunct,
      isWord,
    };
  });
}

export const ProofreadTextEngine: React.FC<ProofreadTextEngineProps> = ({
  question,
  isReviewMode = false,
  isLastQuestion = false,
  canGoPrev = false,
  savedState,
  comboStreak = 0,
  activeMentor = null,
  userXp = 0,
  onRequestHint,
  onAnswered,
  onPrev,
  onNext,
  onMarkLearned,
}) => {
  const tokens = useMemo(
    () => tokenizeText(question.textWithErrors),
    [question.textWithErrors]
  );

  const errorMapByTokenIndex = useMemo(() => {
    const map = new Map<
      number,
      { wrongWord: string; correctWords: string[]; explanation: string }
    >();
    const remainingErrors = question.errors.map((err) => ({
      ...err,
      used: false,
    }));

    for (const tok of tokens) {
      if (!tok.isWord) continue;
      const normCore = normalizeWord(tok.coreWord);
      const found = remainingErrors.find(
        (e) => !e.used && normalizeWord(e.wrongWord) === normCore
      );
      if (found) {
        found.used = true;
        map.set(tok.index, {
          wrongWord: found.wrongWord,
          correctWords: found.correctWords,
          explanation: found.explanation,
        });
      }
    }
    return map;
  }, [tokens, question.errors]);

  const [edits, setEdits] = useState<Record<number, string>>(
    () => savedState?.userState?.edits ?? {}
  );
  const [selectedWordIdx, setSelectedWordIdx] = useState<number | null>(null);
  const [draftInput, setDraftInput] = useState('');
  const [submitted, setSubmitted] = useState<boolean>(Boolean(savedState));
  const [isCorrectAnswer, setIsCorrectAnswer] = useState<boolean>(
    Boolean(savedState?.isCorrect)
  );
  const [showHint, setShowHint] = useState(false);
  const [hintUnlocked, setHintUnlocked] = useState(false);
  const [hintError, setHintError] = useState(false);
  const [mentorQuote, setMentorQuote] = useState<string | null>(
    savedState?.mentorQuote ?? null
  );
  const [markedLearned, setMarkedLearned] = useState(false);

  const selectedToken = useMemo(
    () => tokens.find((t) => t.isWord && t.index === selectedWordIdx) ?? null,
    [tokens, selectedWordIdx]
  );

  const handleOpenWordEditor = (token: TextToken) => {
    if (submitted || !token.isWord) return;
    setSelectedWordIdx(token.index);
    setDraftInput(edits[token.index] ?? token.coreWord);
  };

  const handleApplyWordEdit = () => {
    if (selectedWordIdx === null || !selectedToken) return;
    const trimmed = draftInput.trim();
    const nextEdits = { ...edits };
    if (!trimmed || normalizeWord(trimmed) === normalizeWord(selectedToken.coreWord)) {
      delete nextEdits[selectedWordIdx];
    } else {
      nextEdits[selectedWordIdx] = trimmed;
    }
    setEdits(nextEdits);
    setSelectedWordIdx(null);
    setDraftInput('');
  };

  const handleRevertWordEdit = (wordIndex: number) => {
    const nextEdits = { ...edits };
    delete nextEdits[wordIndex];
    setEdits(nextEdits);
    if (selectedWordIdx === wordIndex) {
      setSelectedWordIdx(null);
      setDraftInput('');
    }
  };

  const handleCheck = () => {
    if (submitted) return;
    setSelectedWordIdx(null);

    let allErrorsFixed = true;
    for (const [wordIdx, errRule] of errorMapByTokenIndex.entries()) {
      const userVal = edits[wordIdx];
      if (!userVal) {
        allErrorsFixed = false;
        break;
      }
      const normUser = normalizeWord(userVal);
      const ok = errRule.correctWords.some((c) => normalizeWord(c) === normUser);
      if (!ok) {
        allErrorsFixed = false;
        break;
      }
    }

    let hasFalseEdits = false;
    for (const editedIdxStr of Object.keys(edits)) {
      const idx = Number(editedIdxStr);
      if (!errorMapByTokenIndex.has(idx)) {
        hasFalseEdits = true;
        break;
      }
    }

    const passed = allErrorsFixed && !hasFalseEdits;
    setIsCorrectAnswer(passed);
    setSubmitted(true);

    const quote = activeMentor ? pickRandomQuote(activeMentor) : null;
    setMentorQuote(quote);
    onAnswered(passed, { edits }, quote);
  };

  const handleReset = () => {
    if (submitted) return;
    setEdits({});
    setSelectedWordIdx(null);
    setDraftInput('');
  };

  const handleHintClick = () => {
    if (hintUnlocked) {
      setShowHint((prev) => !prev);
      return;
    }
    if (!onRequestHint || userXp >= 15) {
      const ok = onRequestHint ? onRequestHint() : true;
      if (ok) {
        setHintUnlocked(true);
        setShowHint(true);
        setHintError(false);
      } else {
        setHintError(true);
      }
    } else {
      setHintError(true);
    }
  };

  const totalErrorsCount = errorMapByTokenIndex.size;
  const userEditsCount = Object.keys(edits).length;

  return (
    <div className="space-y-5">
      <div className="p-5 sm:p-6 rounded-2xl bg-slate-900/75 backdrop-blur-md border border-slate-800/80 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-500/35 text-xs font-semibold text-amber-300">
              {question.topicTag || 'Корректор · Исправление ошибок'}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-slate-800/90 border border-slate-700/80 text-xs font-mono-num text-slate-300">
              Ошибок в тексте: {totalErrorsCount} · Исправлено: {userEditsCount}
            </span>
          </div>

          {comboStreak >= 2 && (
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-xs font-mono-num font-bold text-amber-300">
              🔥 Серия ×{comboStreak}
            </span>
          )}
        </div>

        <h2 className="font-display text-base sm:text-lg font-semibold text-white leading-snug">
          {question.prompt}
        </h2>

        <p className="text-xs text-slate-400 flex items-center gap-1.5">
          <Edit3 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span>
            Нажмите на любое слово с ошибкой в тексте, чтобы вписать правильный вариант.
          </span>
        </p>

        <div className="p-4 sm:p-5 rounded-xl bg-[#080B14]/90 border border-slate-800 text-base sm:text-[17px] leading-9 text-slate-100 select-none">
          {tokens.map((tok, i) => {
            if (!tok.isWord) {
              return <React.Fragment key={i}>{tok.raw}</React.Fragment>;
            }

            const userReplacement = edits[tok.index];
            const errRule = errorMapByTokenIndex.get(tok.index);
            const isSelected = selectedWordIdx === tok.index;

            let badgeStyle =
              'hover:bg-slate-800/90 hover:text-cyan-200 rounded px-1 py-0.5 transition-colors cursor-pointer';

            if (!submitted) {
              if (isSelected) {
                badgeStyle =
                  'bg-cyan-500/25 border border-cyan-400 text-white rounded-md px-1.5 py-0.5 cursor-pointer';
              } else if (userReplacement) {
                badgeStyle =
                  'bg-violet-500/20 border border-violet-400/60 text-violet-200 font-medium rounded-md px-1.5 py-0.5 cursor-pointer';
              }
            } else {
              if (errRule) {
                const fixedRight =
                  Boolean(userReplacement) &&
                  errRule.correctWords.some(
                    (c) => normalizeWord(c) === normalizeWord(userReplacement)
                  );
                badgeStyle = fixedRight
                  ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-200 font-semibold rounded-md px-1.5 py-0.5'
                  : 'bg-rose-500/20 border border-rose-500/50 text-rose-200 font-semibold rounded-md px-1.5 py-0.5';
              } else if (userReplacement) {
                badgeStyle =
                  'bg-amber-500/20 border border-amber-500/50 text-amber-200 rounded-md px-1.5 py-0.5';
              } else {
                badgeStyle = 'px-0.5';
              }
            }
            return (
              <React.Fragment key={i}>
                {tok.leadingPunct}
                <span
                  className={badgeStyle}
                  onClick={() => handleOpenWordEditor(tok)}
                >
                  {userReplacement ?? tok.coreWord}
                </span>
                {tok.trailingPunct}
              </React.Fragment>
            );
          })}
        </div>

        {!submitted && selectedToken && (
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs sm:text-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-200">Правка слова</span>
              <button
                type="button"
                onClick={() => setSelectedWordIdx(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                aria-label="Закрыть"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Исходное слово в тексте:{' '}
              <span className="text-slate-200 font-medium">
                {selectedToken.coreWord}
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                autoFocus
                value={draftInput}
                onChange={(e) => setDraftInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleApplyWordEdit();
                  } else if (e.key === 'Escape') {
                    setSelectedWordIdx(null);
                  }
                }}
                placeholder="Введите правильное слово..."
                className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
              />
              <button
                type="button"
                onClick={handleApplyWordEdit}
                className="px-3 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-xs font-medium text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
              >
                Исправить
              </button>
              {edits[selectedToken.index] && (
                <button
                  type="button"
                  onClick={() => handleRevertWordEdit(selectedToken.index)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 cursor-pointer"
                >
                  Вернуть исходное
                </button>
              )}
            </div>
          </div>
        )}

        {showHint && (
          <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/40 text-xs sm:text-sm text-amber-200 flex items-start gap-2">
            <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>{question.hint}</span>
          </div>
        )}

        {hintError && (
          <div className="p-2.5 rounded-lg bg-rose-950/30 border border-rose-500/40 text-xs text-rose-300">
            Для открытия подсказки нужно минимум 15 XP.
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
            {canGoPrev && onPrev && (
              <button
                type="button"
                onClick={onPrev}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Назад
              </button>
            )}
            {!submitted && (
              <>
                <button
                  type="button"
                  onClick={handleHintClick}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                  {hintUnlocked ? 'Подсказка' : 'Подсказка (−15 XP)'}
                </button>
                {userEditsCount > 0 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-slate-800/60 hover:bg-slate-700 text-xs text-slate-400 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Сбросить
                  </button>
                )}
              </>
            )}
          </div>

          {!submitted ? (
            <button
              type="button"
              onClick={handleCheck}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Проверить текст
            </button>
          ) : (
            <div className="flex items-center gap-2">
              {isReviewMode && onMarkLearned && !markedLearned && (
                <button
                  type="button"
                  onClick={() => {
                    setMarkedLearned(true);
                    onMarkLearned(question.id);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-xs font-medium text-emerald-300 cursor-pointer"
                >
                  <BookmarkCheck className="w-3.5 h-3.5" />
                  Усвоено
                </button>
              )}
              <button
                type="button"
                onClick={onNext}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
              >
                {isLastQuestion ? 'Завершить сессию' : 'Следующее задание'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {submitted && (
        <div
          className={`p-5 rounded-2xl border space-y-4 ${
            isCorrectAnswer
              ? 'bg-emerald-950/30 border-emerald-500/40'
              : 'bg-rose-950/30 border-rose-500/40'
          }`}
        >
          <div className="flex items-center gap-2">
            {isCorrectAnswer ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
            )}
            <p className="text-sm font-medium text-slate-100">
              {isCorrectAnswer
                ? 'Безупречная корректура! Все ошибки найдены и исправлены.'
                : 'В тексте остались неточности — разберём каждую ошибку:'}
            </p>
          </div>

          <div className="space-y-2">
            {question.errors.map((err, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 text-xs sm:text-sm space-y-1"
              >
                <p className="text-slate-200">
                  <span className="text-rose-300 font-medium line-through">
                    {err.wrongWord}
                  </span>
                  <span className="text-slate-500 mx-1.5">→</span>
                  <span className="text-emerald-300 font-semibold">
                    {err.correctWords[0]}
                  </span>
                </p>
                <p className="text-slate-400">{err.explanation}</p>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs sm:text-sm space-y-1">
            <p className="font-medium text-slate-200 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              {question.ruleTitle}
            </p>
            <p className="text-slate-300 leading-relaxed">{question.ruleExplanation}</p>
          </div>

          {activeMentor && mentorQuote && (
            <div className="flex items-start gap-3">
              <MentorAvatar mentor={activeMentor} size="sm" />
              <p className="text-xs text-slate-400 italic leading-relaxed">
                «{mentorQuote}»
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
