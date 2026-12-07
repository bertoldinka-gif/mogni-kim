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
  textClass: string;
}> = [
  {
    kind: 'prefix',
    label: 'Приставка',
    symbol: '¬',
    badgeClass: 'bg-sky-500/20 border-sky-400 text-sky-200',
    textClass: 'text-sky-200',
  },
  {
    kind: 'root',
    label: 'Корень',
    symbol: '⌒',
    badgeClass: 'bg-violet-500/20 border-violet-400 text-violet-200',
    textClass: 'text-violet-100',
  },
  {
    kind: 'interfix',
    label: 'Соед. гласная',
    symbol: 'о/е',
    badgeClass: 'bg-teal-500/20 border-teal-400 text-teal-200',
    textClass: 'text-teal-200',
  },
  {
    kind: 'suffix',
    label: 'Суффикс',
    symbol: '∧',
    badgeClass: 'bg-amber-500/20 border-amber-400 text-amber-200',
    textClass: 'text-amber-200',
  },
  {
    kind: 'ending',
    label: 'Окончание',
    symbol: '□',
    badgeClass: 'bg-emerald-500/20 border-emerald-400 text-emerald-200',
    textClass: 'text-emerald-200',
  },
  {
    kind: 'postfix',
    label: 'Постфикс',
    symbol: '-ся/-сь',
    badgeClass: 'bg-rose-500/20 border-rose-400 text-rose-200',
    textClass: 'text-rose-200',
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

const MorphemeMarkSvg: React.FC<{ kind?: MorphemeKind }> = ({ kind }) => {
  if (!kind) {
    return <div className="h-5 w-full" />;
  }

  if (kind === 'prefix') {
    return (
      <svg
        viewBox="0 0 100 20"
        preserveAspectRatio="none"
        className="w-full h-5 overflow-visible"
      >
        <polyline
          points="2,5 97,5 97,18"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="3.5"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === 'root') {
    return (
      <svg
        viewBox="0 0 100 20"
        preserveAspectRatio="none"
        className="w-full h-5 overflow-visible"
      >
        <path
          d="M 2 18 Q 50 1 98 18"
          fill="none"
          stroke="#a78bfa"
          strokeWidth="3.5"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (kind === 'suffix') {
    return (
      <svg
        viewBox="0 0 100 20"
        preserveAspectRatio="none"
        className="w-full h-5 overflow-visible"
      >
        <polyline
          points="3,18 50,4 97,18"
          fill="none"
          stroke="#fbbf24"
          strokeWidth="3.5"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === 'postfix') {
    return (
      <svg
        viewBox="0 0 100 20"
        preserveAspectRatio="none"
        className="w-full h-5 overflow-visible"
      >
        <polyline
          points="3,18 3,5 97,5"
          fill="none"
          stroke="#fb7185"
          strokeWidth="3.5"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return <div className="h-5 w-full" />;
};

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

  const [splits, setSplits] = useState<number[]>([]);
  const [partKinds, setPartKinds] = useState<Record<number, MorphemeKind>>({});
  const [activeTool, setActiveTool] = useState<MorphemeKind>('root');
  const [zeroEnding, setZeroEnding] = useState(false);
  const [stemIndices, setStemIndices] = useState<number[]>([]);
  const [stemSelectMode, setStemSelectMode] = useState(false);

  const [baseStemInput, setBaseStemInput] = useState('');
  const [addedMorphemeInput, setAddedMorphemeInput] = useState('');
  const [selectedWay, setSelectedWay] = useState<WordFormationWay | null>(null);

  const [submitted, setSubmitted] = useState(Boolean(savedState));
  const [isCorrect, setIsCorrect] = useState(Boolean(savedState?.isCorrect));
  const [hintShown, setHintShown] = useState(false);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);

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
    setValidationMsg(null);
    setSplits((prev) =>
      prev.includes(afterIndex)
        ? prev.filter((x) => x !== afterIndex)
        : [...prev, afterIndex]
    );
  };

  const handleSegmentClick = (seg: { start: number; end: number; text: string }) => {
    if (submitted) return;
    setValidationMsg(null);

    const range: number[] = [];
    for (let i = seg.start; i <= seg.end; i++) range.push(i);

    if (stemSelectMode) {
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

    if (activeTool !== 'ending') {
      setStemIndices((prev) => Array.from(new Set([...prev, ...range])));
    } else {
      setZeroEnding(false);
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
    setValidationMsg(null);
  };

    const handleCheck = () => {
    if (submitted) return;

    const unlabeled = userSegments.find((seg) => !partKinds[seg.start]);
    if (unlabeled) {
      setValidationMsg(
        `Сначала выберите значок морфемы на панели и нажмите на часть «${unlabeled.text}».`
      );
      return;
    }

    if (question.includeWordFormation) {
      if (!baseStemInput.trim() || !addedMorphemeInput.trim() || !selectedWay) {
        setValidationMsg(
          'Заполните все три пункта Шага 2 (производящая основа, добавленная морфема и способ словообразования).'
        );
        return;
      }
    }

    setValidationMsg(null);

    const built = userSegments.map((seg) => ({
      text: seg.text.toLowerCase(),
      kind: partKinds[seg.start],
    }));

    const expectedSegs = (question.segments || []).map((s) => ({
      text: s.text.toLowerCase(),
      kind: s.kind,
    }));

       const segmentsMatch =
      expectedSegs.length > 0 &&
      built.length === expectedSegs.length &&
      built.every((b, idx) => {
        const exp = expectedSegs[idx];
        if (b.text !== exp.text) return false;
        const isInfinitiveEndingOrSuffix =
          (exp.text === 'ть' || exp.text === 'ти') &&
          (exp.kind === 'suffix' || exp.kind === 'ending') &&
          (b.kind === 'suffix' || b.kind === 'ending');
        return isInfinitiveEndingOrSuffix || b.kind === exp.kind;
      });

    const zeroMatch = Boolean(question.hasZeroEnding) === zeroEnding;

    const userStemText = [...stemIndices]
      .sort((a, b) => a - b)
      .map((idx) => letters[idx])
      .join('')
      .toLowerCase();

    const stemMatch =
      normalizeText(userStemText) === normalizeText(question.expectedStem || '');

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
    try {
      onAnswered(ok, {
        splits,
        partKinds,
        zeroEnding,
        stemIndices,
        baseStemInput,
        addedMorphemeInput,
        selectedWay,
      });
    } catch (e) {
      console.error('MorphemeEngine onAnswered error:', e);
    }
  };

  const handleShowHint = () => {
    if (hintShown) return;
    if (!onRequestHint()) return;
    setHintShown(true);
  };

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
          1. Нажмите на вертикальную черту между буквами, чтобы разделить слово на морфемы. 2) Выберите значок морфемы сверху и нажмите на нужную часть слова — значок появится прямо над буквами.
        </p>
      </div>

      {/* Панель инструментов морфем */}
      <div className="flex flex-wrap gap-2">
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
              {tool.symbol}
              {tool.label}
            </button>
          );
        })}
        <button
          type="button"
          disabled={submitted}
          onClick={() => {
            setValidationMsg(null);
            setZeroEnding((v) => !v);
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${
            zeroEnding
              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
              : 'bg-[#12182B] border-slate-800 text-slate-400 hover:border-slate-600'
          }`}
        >
          ∅
          Нулевое окончание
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
          |___|
          Основа слова
        </button>
        {!submitted && (
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-xl text-xs font-medium border bg-[#12182B] border-slate-800 text-slate-400 hover:border-slate-600 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Сбросить
          </button>
        )}
      </div>

               {/* Слово с графическими обозначениями прямо над буквами */}
      <div className="p-6 rounded-2xl bg-[#080B14] border border-slate-800 flex flex-wrap items-end justify-center gap-y-3 select-none">
        {userSegments.map((seg, segIdx) => {
          const assignedKind = partKinds[seg.start];
          const toolMeta = MORPHEME_TOOLS.find((t) => t.kind === assignedKind);
          const isEnding = assignedKind === 'ending';
          const isInterfix = assignedKind === 'interfix';

          const checkSegInStem = (s: { start: number; end: number }) =>
            s.end >= s.start &&
            Array.from({ length: s.end - s.start + 1 }, (_, k) => s.start + k).every(
              (idx) => stemIndices.includes(idx)
            );

          const isStemPart = checkSegInStem(seg);
          const prevInStem = segIdx > 0 && checkSegInStem(userSegments[segIdx - 1]);
          const nextInStem =
            segIdx < userSegments.length - 1 && checkSegInStem(userSegments[segIdx + 1]);

          const isStemStart = isStemPart && !prevInStem;
          const isStemEnd = isStemPart && !nextInStem;
          const bridgeStemToNext = isStemPart && nextInStem;

          return (
            <React.Fragment key={seg.start}>
              <div className="flex flex-col items-center">
                <div className="h-5 w-full px-1">
                  <MorphemeMarkSvg kind={assignedKind} />
                </div>

                <div
                  onClick={() => handleSegmentClick(seg)}
                  title="Нажмите, чтобы назначить выбранный значок морфемы"
                  className={`px-2 py-1 text-2xl sm:text-4xl font-bold tracking-wider cursor-pointer transition-all flex items-center ${
                    isEnding
                      ? 'border-2 border-emerald-400 rounded-md bg-emerald-500/10 text-emerald-200'
                      : isInterfix
                      ? 'border-2 border-teal-400 rounded-full px-3 bg-teal-500/10 text-teal-200'
                      : toolMeta
                      ? `${toolMeta.textClass} hover:bg-white/5 rounded-lg`
                      : 'text-white hover:bg-white/5 rounded-lg'
                  }`}
                >
                  {Array.from(seg.text).map((ch, localIdx) => {
                    const globalIdx = seg.start + localIdx;
                    return (
                      <React.Fragment key={globalIdx}>
                        <span>{ch}</span>
                        {localIdx < seg.text.length - 1 && !submitted && (
                          <button
                            type="button"
                            title="Поставить границу морфемы"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSplit(globalIdx);
                            }}
                            className="w-3.5 h-9 mx-0.5 rounded hover:bg-violet-500/35 flex items-center justify-center group cursor-pointer"
                          >
                            <span className="w-0.5 h-6 bg-slate-700/70 group-hover:bg-violet-400 transition-colors" />
                          </button>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>

                {/* Единая непрерывная скобка основы слова |_________| */}
                <div className="w-full h-3 mt-1">
                  {isStemPart && (
                    <div
                      className={`w-full h-2.5 border-b-2 border-indigo-400 ${
                        isStemStart ? 'border-l-2' : ''
                      } ${isStemEnd ? 'border-r-2' : ''}`}
                    />
                  )}
                </div>
              </div>

              {segIdx < userSegments.length - 1 && (
                <div className="flex flex-col items-center">
                  <div className="h-5 w-full" />
                  <button
                    type="button"
                    disabled={submitted}
                    title="Убрать границу морфемы"
                    onClick={() => toggleSplit(seg.end)}
                    className="mx-1 h-11 px-1.5 rounded bg-violet-500/15 hover:bg-rose-500/20 text-violet-300 hover:text-rose-300 flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <span className="w-0.5 h-8 bg-violet-400 rounded-full" />
                  </button>
                  {/* Непрерывное продолжение линии основы под разделителем */}
                  <div className="w-full h-3 mt-1">
                    {bridgeStemToNext && (
                      <div className="w-full h-2.5 border-b-2 border-indigo-400" />
                    )}
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}

        {/* Пустой квадратик нулевого окончания □ */}
        {zeroEnding && (
          <div className="ml-2 flex flex-col items-center">
            <div className="h-5 w-full" />
            <div
              title="Нулевое окончание"
              className="w-10 h-11 sm:w-12 sm:h-13 rounded-md border-2 border-dashed border-emerald-400 bg-emerald-500/10 flex items-center justify-center text-emerald-300/80 font-mono text-lg"
            >
              □
            </div>
            <div className="h-3 mt-1" />
          </div>
        )}
      </div>

      {/* Шаг 2: Словообразовательный разбор (ВПР 5–6 классы) */}
      {question.includeWordFormation && (
        <div className="space-y-3 p-4 rounded-2xl bg-[#0B1020] border border-slate-800">
          <h3 className="text-sm font-semibold text-white">
            Шаг 2. Словообразовательный разбор (по формату ВПР)
          </h3>
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              1. Производящая основа (от какой основы образовано слово?):
            </label>
            <input
              type="text"
              disabled={submitted}
              value={baseStemInput}
              onChange={(e) => setBaseStemInput(e.target.value)}
              placeholder="Например: окон- или лес-"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#080B14] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              2. Какая морфема (или морфемы) добавилась?
            </label>
            <input
              type="text"
              disabled={submitted}
              value={addedMorphemeInput}
              onChange={(e) => setAddedMorphemeInput(e.target.value)}
              placeholder="Например: -ник- или под- и -ник-"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#080B14] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>
          <div>
            <p className="block text-xs text-slate-400 mb-1">
              3. Выберите способ словообразования:
            </p>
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

      {validationMsg && !submitted && (
        <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
          {validationMsg}
        </p>
      )}

      {/* Подсказка и кнопка проверки */}
      {!submitted && (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleShowHint}
            disabled={hintShown}
            className="px-4 py-2 rounded-xl text-sm font-medium border bg-amber-500/15 border-amber-500/40 text-amber-200 hover:bg-amber-500/25 transition-colors cursor-pointer flex items-center gap-2 disabled:opacity-60"
          >
            <Lightbulb className="w-4 h-4" />
            {hintShown ? 'Подсказка открыта' : 'Подсказка (−5 XP)'}
          </button>
          <button
            type="button"
            onClick={handleCheck}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors cursor-pointer flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Проверить разбор
          </button>
        </div>
      )}

      {hintShown && !submitted && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2">
          <p className="text-xs text-slate-400">
            {question.hint}
          </p>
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
          <div className="flex items-center gap-2 font-semibold">
            {isCorrect ? (
              <>
                <CheckCircle2 className="w-5 h-5" />
                Разбор выполнен верно!
              </>
            ) : (
              <>
                <XCircle className="w-5 h-5" />
                Есть неточность в разборе
              </>
            )}
          </div>

          <p className="text-sm">
            Эталонный состав слова:{' '}
            <span className="font-medium">
                            {(question.segments || [])
                .map(
                  (s) =>
                    `${s.text} (${
                      MORPHEME_TOOLS.find((t) => t.kind === s.kind)?.label
                    })`
                )
                .join(' + ')}
              {question.hasZeroEnding ? ' + □ (нулевое окончание)' : ''}
            </span>
          </p>

          <p className="text-sm">
            Основа слова:{' '}
            <span className="font-medium">{question.expectedStem}</span>
          </p>

          {question.includeWordFormation && (
            <>
              <p className="text-sm">
                Производящая основа:{' '}
                <span className="font-medium">{question.displayBaseStem}</span>
                {' · '}
                Добавилась морфема:{' '}
                <span className="font-medium">
                  {question.displayAddedMorpheme}
                </span>
              </p>
              <p className="text-sm">
                Способ словообразования:{' '}
                <span className="font-medium">
                  {question.expectedFormationWay}
                </span>
              </p>
            </>
          )}

                   <p className="text-xs text-slate-300">{question.ruleExplanation}</p>
        </div>
      )}

      {/* Постоянная навигация между словами */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
        {canGoPrev ? (
          <button
            type="button"
            onClick={onPrev}
            className="px-4 py-2 rounded-xl text-sm font-medium border bg-[#12182B] border-slate-800 text-slate-300 hover:border-slate-600 transition-colors cursor-pointer"
          >
            ← Предыдущее слово
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={onNext}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer flex items-center gap-2 ${
            submitted
              ? 'bg-violet-600 hover:bg-violet-500 text-white'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
          }`}
        >
          {isLastQuestion ? 'Завершить сессию' : 'Следующее слово →'}
        </button>
      </div>
    </div>
  );
};

