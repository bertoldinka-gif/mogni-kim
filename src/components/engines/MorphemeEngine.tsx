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
import {
  MorphemeKind,
  MorphemeQuestion,
  SavedQuestionState,
  WordFormationWay,
} from '../../types/platform';

interface MorphemeEngineProps {
  question: MorphemeQuestion;
  savedState?: SavedQuestionState;
  onDeductHintXp?: () => boolean;
  onComplete: (isCorrect: boolean, userState?: unknown) => void;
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
  savedState,
  onDeductHintXp,
  onComplete,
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
    onComplete(ok, { splits, partKinds, zeroEnding, stemIndices, baseStemInput, addedMorphemeInput, selectedWay });
  };

  const handleShowHint = () => {
    if (hintShown) return;
    if (onDeductHintXp && !onDeductHintXp()) return;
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
className={px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${ stemSelectMode ? 'bg-indigo-500/25 border-indigo-400 text-indigo-200' : 'bg-[#12182B] border-slate-800 text-slate-400 hover:border-slate-600' }}
>
|___|
Основа слова
{!submitted && (


Сбросить

)}
{/* Интерактивное слово */}


{userSegments.map((seg, segIdx) => {
const assignedKind = partKinds[seg.start];
const toolMeta = MORPHEME_TOOLS.find((t) => t.kind === assignedKind);
const isStemPart =
seg.end >= seg.start &&
Array.from({ length: seg.end - seg.start + 1 }, (_, k) => seg.start + k).every(
(idx) => stemIndices.includes(idx)
);
return (
);
})}
{zeroEnding && (

□

∅



)}
Основа:{' '}

{[...stemIndices]
.sort((a, b) => a - b)
.map((idx) => letters[idx])
.join('') || 'не выделена'}



Окончание:{' '}

{zeroEnding
? 'нулевое (∅)'
: userSegments.find((s) => partKinds[s.start] === 'ending')?.text ||
'не отмечено'}



{/* Шаг 2: Словообразовательный разбор (как в ВПР 5–6 классов) */}
{question.includeWordFormation && (



Шаг 2. Словообразовательный разбор (по формату ВПР)
1. Производящая основа (от какой основы образовано слово?):
<input
type="text"
disabled={submitted}
value={baseStemInput}
onChange={(e) => setBaseStemInput(e.target.value)}
placeholder="Например: окон- или лес-"
className="w-full px-3.5 py-2.5 rounded-xl bg-[#080B14] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
/>
2. Какая морфема (или морфемы) добавилась?
<input
type="text"
disabled={submitted}
value={addedMorphemeInput}
onChange={(e) => setAddedMorphemeInput(e.target.value)}
placeholder="Например: -ник- или под- и -ник-"
className="w-full px-3.5 py-2.5 rounded-xl bg-[#080B14] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
/>

3. Выберите способ словообразования:


{FORMATION_WAYS.map((way) => (
<button
key={way}
type="button"
disabled={submitted}
onClick={() => setSelectedWay(way)}
className={px-3.5 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer ${ selectedWay === way ? 'bg-violet-600/25 border-violet-400 text-white' : 'bg-[#080B14] border-slate-800 text-slate-300 hover:border-slate-600' }}
>
{way}

))}



)}
{/* Подсказка и кнопка проверки */}
{!submitted && (



{hintShown ? 'Подсказка открыта' : 'Подсказка (−5 XP)'}
Проверить разбор


)}
{hintShown && !submitted && (


{question.hint}

)}
{/* Эталонный разбор после ответа */}
{submitted && (
<div
className={p-5 rounded-2xl border space-y-3 ${ isCorrect ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-100' : 'bg-rose-500/10 border-rose-500/35 text-rose-100' }}
>

{isCorrect ? (
<>

Разбор выполнен верно!
</>
) : (
<>

Есть неточность в разборе
</>
)}
Эталонный состав слова: 

{question.segments
.map((s) => ${s.text} (${MORPHEME_TOOLS.find((t) => t.kind === s.kind)?.label}))
.join(' + ')}
{question.hasZeroEnding ? ' + ∅ (нулевое окончание)' : ''}



Основа слова: 
{question.expectedStem}

{question.includeWordFormation && (
<>

Производящая основа: 
{question.displayBaseStem}
{' · '}
Добавилась морфема: 
{question.displayAddedMorpheme}


Способ словообразования: 
{question.expectedFormationWay}

</>
)}
{question.ruleExplanation}
)}

);
};
