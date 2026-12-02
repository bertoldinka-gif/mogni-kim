import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Scissors,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { MentorCharacter } from '../../data/petsData';
import {
  MorphemeKind,
  MorphemeQuestion,
  SavedQuestionState,
  WordFormationWay,
} from '../../types/platform';

interface MorphemeEngineProps {
  question: MorphemeQuestion;
  isReviewMode?: boolean;
  isLastQuestion: boolean;
  canGoPrev: boolean;
  savedState?: SavedQuestionState;
  comboStreak: number;
  activeMentor: MentorCharacter | null;
  userXp: number;
  onRequestHint: () => boolean;
  onAnswered: (isCorrect: boolean, userState?: unknown) => void;
  onPrev: () => void;
  onNext: () => void;
  onMarkLearned?: (questionId: string) => void;
}

const MORPHEME_TOOLS: Array<{
  kind: MorphemeKind;
  label: string;
  symbol: string;
  badgeClass: string;
  segmentClass: string;
}> = [
  {
    kind: 'prefix',
    label: 'Приставка',
    symbol: '¬',
    badgeClass: 'bg-sky-500/20 border-sky-400 text-sky-200',
    segmentClass: 'border-t-2 border-r-2 border-sky-400 bg-sky-500/15 text-sky-100',
  },
  {
    kind: 'root',
    label: 'Корень',
    symbol: '⌒',
    badgeClass: 'bg-violet-500/20 border-violet-400 text-violet-200',
    segmentClass: 'border-t-2 border-violet-400 rounded-t-xl bg-violet-500/15 text-violet-100',
  },
  {
    kind: 'interfix',
    label: 'Соед. гласная',
    symbol: 'о/е',
    badgeClass: 'bg-teal-500/20 border-teal-400 text-teal-200',
    segmentClass: 'border border-teal-400 rounded-full bg-teal-500/15 text-teal-100',
  },
  {
    kind: 'suffix',
    label: 'Суффикс',
    symbol: '∧',
    badgeClass: 'bg-amber-500/20 border-amber-400 text-amber-200',
    segmentClass: 'border-t-2 border-amber-400 bg-amber-500/15 text-amber-100',
  },
  {
    kind: 'ending',
    label: 'Окончание',
    symbol: '□',
    badgeClass: 'bg-emerald-500/20 border-emerald-400 text-emerald-200',
    segmentClass: 'border-2 border-emerald-400 rounded-md bg-emerald-500/15 text-emerald-100',
  },
  {
    kind: 'postfix',
    label: 'Постфикс',
    symbol: '-ся/-сь',
    badgeClass: 'bg-rose-500/20 border-rose-400 text-rose-200',
    segmentClass: 'border-b-2 border-rose-400 bg-rose-500/15 text-rose-100',
  },
];

const FORMATION_WAYS: WordFormationWay[] = [
  'Приставочный',
  'Суффиксальный',
  'Приставочно-суффиксальный',
  'Бессуффиксный',
  'Сложение',
];

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[-–—\s,.;:()]/g, '')
    .trim();
}

export const MorphemeEngine: React.FC<MorphemeEngineProps> = ({
  question,
  isLastQuestion,
  canGoPrev,
  savedState,
  onRequestHint,
  onAnswered,
  onPrev,
  onNext,
}) => {
  const letters = useMemo(() => Array.from(question.word), [question.word]);

  // Границы после индекса буквы i (0 .. letters.length - 2)
  const [splits, setSplits] = useState<number[]>([]);
  // Назначенный тип морфемы для каждой части (по startIndex части)
  const [partKinds, setPartKinds] = useState<Record<number, MorphemeKind>>({});
  const [activeTool, setActiveTool] = useState<MorphemeKind>('root');
  const [zeroEnding, setZeroEnding] = useState(false);
  // Индексы букв, входящих в основу слова
  const [stemIndices, setStemIndices] = useState<number[]>([]);
  const [stemSelectMode, setStemSelectMode] = useState(false);

  // Шаг 2 (ВПР словообразовательный разбор)
  const [baseStemInput, setBaseStemInput] = useState('');
  const [addedMorphemeInput, setAddedMorphemeInput] = useState('');
  const [selectedWay, setSelectedWay] = useState<WordFormationWay | null>(null);

  const [submitted, setSubmitted] = useState(Boolean(savedState));
  const [isCorrect, setIsCorrect] = useState(Boolean(savedState?.isCorrect));
  const [hintShown, setHintShown] = useState(false);

  // Вычисляем текущие сегменты по расставленным границам splits
  const userSegments = useMemo(() => {
    const sortedSplits = [...splits].sort((a, b) => a - b);
    const result: Array<{ start: number; end: number; text: string }> = [];
    let prev = 0;
    for (const sp of sortedSplits) {
      result.push({
        start: prev,
        end: sp,
        text: letters.slice(prev, sp + 1).join(''),
      });
      prev = sp + 1;
    }
    result.push({
      start: prev,
      end: letters.length - 1,
      text: letters.slice(prev).join(''),
    });
    return result;
  }, [letters, splits]);

  const toggleSplit = (afterIndex: number) => {
    if (submitted) return;
    setSplits((prev) =>
      prev.includes(afterIndex)
        ? prev.filter((x) => x !== afterIndex)
        : [...prev, afterIndex]
    );
  };

  const handleSegmentClick = (seg: { start: number; end: number; text: string }) => {
    if (submitted) return;

    if (stemSelectMode) {
      const range: number[] = [];
      for (let i = seg.start; i <= seg.end; i++) range.push(i);
      const allIncluded = range.every((idx) => stemIndices.includes(idx));
      if (allIncluded) {
        setStemIndices((prev) => prev.filter((idx) => !range.includes(idx)));
      } else {
        setStemIndices((prev) => Array.from(new Set([...prev, ...range])));
      }
      return;
    }

    setPartKinds((prev) => ({
      ...prev,
      [seg.start]: activeTool,
    }));

    // Автоматически добавляем в основу всё, кроме окончания
    if (activeTool !== 'ending') {
      const range: number[] = [];
      for (let i = seg.start; i <= seg.end; i++) range.push(i);
      setStemIndices((prev) => Array.from(new Set([...prev, ...range])));
    } else {
      const range: number[] = [];
      for (let i = seg.start; i <= seg.end; i++) range.push(i);
      setStemIndices((prev) => prev.filter((idx) => !range.includes(idx)));
    }
  };

  const handleReset = () => {
    if (submitted) return;
    setSplits([]);
    setPartKinds({});
    setZeroEnding(false);
    setStemIndices([]);
    setStemSelectMode(false);
  };

  const handleCheck = () => {
    if (submitted) return;

    // 1. Проверка сегментов морфемного разбора
    const built = userSegments.map((seg) => ({
      text: seg.text.toLowerCase(),
      kind: partKinds[seg.start],
    }));

    const expectedSegs = question.segments.map((s) => ({
      text: s.text.toLowerCase(),
      kind: s.kind,
    }));

    const segmentsMatch =
      built.length === expectedSegs.length &&
      built.every(
        (b, idx) =>
          b.text === expectedSegs[idx].text && b.kind === expectedSegs[idx].kind
      );

    const zeroMatch = Boolean(question.hasZeroEnding) === zeroEnding;

    const userStemText = [...stemIndices]
      .sort((a, b) => a - b)
      .map((idx) => letters[idx])
      .join('')
      .toLowerCase();

    const stemMatch =
      normalizeText(userStemText) === normalizeText(question.expectedStem);

    let wfMatch = true;
    if (question.includeWordFormation) {
      const baseOk = (question.acceptedBaseStems || []).some(
        (cand) => normalizeText(cand) === normalizeText(baseStemInput)
      );
      const addedOk = (question.acceptedAddedMorphemes || []).some(
        (cand) => normalizeText(cand) === normalizeText(addedMorphemeInput)
      );
      const wayOk = selectedWay === question.expectedFormationWay;
      wfMatch = baseOk && addedOk && wayOk;
    }

    const ok = segmentsMatch && zeroMatch && stemMatch && wfMatch;
    setSubmitted(true);
    setIsCorrect(ok);
    onAnswered(ok, { splits, partKinds, zeroEnding, stemIndices, baseStemInput, addedMorphemeInput, selectedWay });
  };

  const handleShowHint = () => {
    if (hintShown) return;
    if (!onRequestHint()) return;
    setHintShown(true);
  };

  const allSegmentsLabeled = userSegments.every((seg) => Boolean(partKinds[seg.start]));
  const canSubmit =
    allSegmentsLabeled &&
    (!question.includeWordFormation ||
      (baseStemInput.trim().length > 0 &&
        addedMorphemeInput.trim().length > 0 &&
        selectedWay !== null));

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-xs font-medium text-violet-200">
          <Scissors className="w-3.5 h-3.5" />
          <span>{question.subtopic || 'Морфемный разбор'}</span>
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-white leading-snug">
          {question.prompt}
        </h2>
        <p className="text-xs text-slate-400">
          Нажимайте на промежутки между буквами, чтобы разделить слово на морфемы, затем выберите значок морфемы и нажмите на нужную часть слова.
        </p>
      </div>

      {/* Панель инструментов морфем */}
      <div className="flex flex-wrap items-center gap-2 p-3 rounded-2xl bg-[#0B0F1D] border border-slate-800">
        {MORPHEME_TOOLS.map((tool) => {
          const isActive = !stemSelectMode && activeTool === tool.kind;
          return (
            <button
              key={tool.kind}
              type="button"
              disabled={submitted}
              onClick={() => {
                setStemSelectMode(false);
                setActiveTool(tool.kind);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${
                isActive
                  ? `${tool.badgeClass} shadow-sm scale-[1.02]`
                  : 'bg-[#12182B] border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              <span className="font-mono font-bold">{tool.symbol}</span>
              <span>{tool.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          disabled={submitted}
          onClick={() => setZeroEnding((v) => !v)}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${
            zeroEnding
              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
              : 'bg-[#12182B] border-slate-800 text-slate-400 hover:border-slate-600'
          }`}
        >
          <span className="font-mono font-bold">∅</span>
          <span>Нулевое окончание</span>
        </button>

        <button
          type="button"
          disabled={submitted}
          onClick={() => setStemSelectMode((v) => !v)}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${
            stemSelectMode
              ? 'bg-indigo-500/25 border-indigo-400 text-indigo-200'
              : 'bg-[#12182B] border-slate-800 text-slate-400 hover:border-slate-600'
          }`}
        >
          <span className="font-mono font-bold">|___|</span>
          <span>Основа слова</span>
        </button>

        {!submitted && (
          <button
            type="button"
            onClick={handleReset}
            className="ml-auto px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-800 bg-[#12182B] text-slate-400 hover:text-slate-200 cursor-pointer flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Сбросить</span>
          </button>
        )}
      </div>

      {/* Интерактивное слово */}
      <div className="p-5 rounded-2xl bg-[#0B0F1D] border border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center gap-0">
          {letters.map((letter, i) => (
            <React.Fragment key={`letter-${i}`}>
              <span
                className={`px-1 py-1.5 text-lg font-semibold ${
                  stemSelectMode && stemIndices.includes(i)
                    ? 'bg-indigo-500/20 text-indigo-200 rounded'
                    : 'text-white'
                }`}
              >
                {letter}
              </span>
              {i < letters.length - 1 && (
                <button
                  type="button"
                  onClick={() => toggleSplit(i)}
                  aria-label={`Разделить после буквы ${letter}`}
                  className={`h-8 w-2 mx-0.5 rounded transition-colors cursor-pointer ${
                    splits.includes(i)
                      ? 'bg-violet-500'
                      : 'bg-transparent hover:bg-slate-700/60'
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5 pt-2">
          {userSegments.map((seg, segIdx) => {
            const assignedKind = partKinds[seg.start];
            const toolMeta = MORPHEME_TOOLS.find((t) => t.kind === assignedKind);
            const isStemPart =
              seg.end >= seg.start &&
              Array.from({ length: seg.end - seg.start + 1 }, (_, k) => seg.start + k).every(
                (idx) => stemIndices.includes(idx)
              );
            return (
              <button
                key={`seg-${seg.start}-${seg.end}`}
                type="button"
                disabled={submitted}
                onClick={() => handleSegmentClick(seg)}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                  toolMeta
                    ? toolMeta.segmentClass
                    : 'bg-[#12182B] border-slate-700 text-slate-300 hover:border-slate-500'
                } ${isStemPart ? 'ring-1 ring-indigo-500/60' : ''}`}
              >
                {seg.text}
                {toolMeta && (
                  <span className="block text-[10px] opacity-80">{toolMeta.label}</span>
                )}
              </button>
            );
          })}
          {zeroEnding && (
            <div className="px-2.5 py-1.5 rounded-lg border border-emerald-400 bg-emerald-500/15 text-emerald-100 text-xs font-medium flex items-center gap-1.5">
              <span className="font-mono font-bold">∅</span>
              <span>нулевое окончание</span>
            </div>
          )}
        </div>

        <div className="pt-2 text-xs text-slate-400 space-y-1">
          <div>
            Основа:{' '}
            <span className="text-indigo-300 font-medium">
              {[...stemIndices]
                .sort((a, b) => a - b)
                .map((idx) => letters[idx])
                .join('') || 'не выделена'}
            </span>
          </div>
          <div>
            Окончание:{' '}
            <span className="text-emerald-300 font-medium">
              {zeroEnding
                ? 'нулевое (∅)'
                : userSegments.find((s) => partKinds[s.start] === 'ending')?.text ||
                  'не отмечено'}
            </span>
          </div>
        </div>
      </div>

      {/* Шаг 2: Словообразовательный разбор (как в ВПР 5–6 классов) */}
      {question.includeWordFormation && (
        <div className="p-5 rounded-2xl bg-[#0B0F1D] border border-slate-800 space-y-3">
          <div className="text-sm font-semibold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Шаг 2. Словообразовательный разбор (по формату ВПР)
          </div>

          <label className="block text-xs text-slate-400 space-y-1">
            <span>1. Производящая основа (от какой основы образовано слово?):</span>
            <input
              type="text"
              disabled={submitted}
              value={baseStemInput}
              onChange={(e) => setBaseStemInput(e.target.value)}
              placeholder="Например: окон- или лес-"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#080B14] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
            />
          </label>

          <label className="block text-xs text-slate-400 space-y-1">
            <span>2. Какая морфема (или морфемы) добавилась?</span>
            <input
              type="text"
              disabled={submitted}
              value={addedMorphemeInput}
              onChange={(e) => setAddedMorphemeInput(e.target.value)}
              placeholder="Например: -ник- или под- и -ник-"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#080B14] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
            />
          </label>

          <div className="space-y-1">
            <div className="text-xs text-slate-400">
              3. Выберите способ словообразования:
            </div>
            <div className="flex flex-wrap gap-2">
              {FORMATION_WAYS.map((way) => (
                <button
                  key={way}
                  type="button"
                  disabled={submitted}
                  onClick={() => setSelectedWay(way)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                    selectedWay === way
                      ? 'bg-violet-600/25 border-violet-400 text-white'
                      : 'bg-[#080B14] border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {way}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Подсказка и кнопка проверки */}
      {!submitted && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleShowHint}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
            <span>{hintShown ? 'Подсказка открыта' : 'Подсказка (−5 XP)'}</span>
          </button>

          <button
            type="button"
            disabled={!canSubmit}
            onClick={handleCheck}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
              canSubmit
                ? 'bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 hover:bg-cyan-500/30'
                : 'bg-slate-800/60 border border-slate-700 text-slate-500 cursor-not-allowed'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            Проверить разбор
          </button>
        </div>
      )}

      {hintShown && !submitted && (
        <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/40 text-xs sm:text-sm text-amber-200 flex items-start gap-2">
          <HelpCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>{question.hint}</span>
        </div>
      )}

      {/* Эталонный разбор после ответа */}
      {submitted && (
        <div
          className={`p-5 rounded-2xl border space-y-3 ${
            isCorrect
              ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-100'
              : 'bg-rose-500/10 border-rose-500/35 text-rose-100'
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-sm">
            {isCorrect ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>Разбор выполнен верно!</span>
              </>
            ) : (
              <>
                <XCircle className="w-5 h-5 text-rose-400" />
                <span>Есть неточность в разборе</span>
              </>
            )}
          </div>

          <div className="p-3 rounded-xl bg-[#080B14]/80 border border-slate-800 text-xs space-y-1.5 text-slate-200">
            <div>
              <span className="text-slate-400">Эталонный состав слова: </span>
              <strong className="text-white">
                {question.segments
                  .map((s) => `${s.text} (${MORPHEME_TOOLS.find((t) => t.kind === s.kind)?.label})`)
                  .join(' + ')}
                {question.hasZeroEnding ? ' + ∅ (нулевое окончание)' : ''}
              </strong>
            </div>
            <div>
              <span className="text-slate-400">Основа слова: </span>
              <strong className="text-indigo-300">{question.expectedStem}</strong>
            </div>
            {question.includeWordFormation && (
              <>
                <div>
                  <span className="text-slate-400">Производящая основа: </span>
                  <strong className="text-amber-300">{question.displayBaseStem}</strong>
                  {' · '}
                  <span className="text-slate-400">Добавилась морфема: </span>
                  <strong className="text-amber-300">{question.displayAddedMorpheme}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Способ словообразования: </span>
                  <strong className="text-emerald-300">{question.expectedFormationWay}</strong>
                </div>
              </>
            )}
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            {question.ruleExplanation}
          </p>

          <div className="pt-2 flex items-center justify-between gap-3">
            {canGoPrev ? (
              <button
                type="button"
                onClick={onPrev}
                className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                ← Предыдущее слово
              </button>
            ) : (
              <div />
            )}

            <button
              type="button"
              onClick={onNext}
              className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
            >
              {isLastQuestion ? 'Завершить сессию' : 'Следующее слово →'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
