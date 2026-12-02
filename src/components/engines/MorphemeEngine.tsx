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
    onAnswered(ok, {
      splits,
      partKinds,
      zeroEnding,
      stemIndices,
      baseStemInput,
      addedMorphemeInput,
      selectedWay,
    });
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
1. Нажмите на вертикальную черту между буквами, чтобы разделить слово на морфемы. 2) Выберите значок морфемы сверху и нажмите на нужную часть слова — значок появится прямо над буквами.
{/* Панель инструментов морфем */}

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
className={px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${ isActive ? ${tool.badgeClass} shadow-sm scale-[1.02] : 'bg-[#12182B] border-slate-800 text-slate-300 hover:border-slate-600' }}
>
{tool.symbol}
{tool.label}

);
})}
<button
type="button"
disabled={submitted}
onClick={() => {
setValidationMsg(null);
setZeroEnding((v) => !v);
}}
className={px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${ zeroEnding ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200' : 'bg-[#12182B] border-slate-800 text-slate-400 hover:border-slate-600' }}
>
∅
Нулевое окончание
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
{/* Слово с графическими обозначениями прямо над буквами */}


{userSegments.map((seg, segIdx) => {
const assignedKind = partKinds[seg.start];
const toolMeta = MORPHEME_TOOLS.find((t) => t.kind === assignedKind);
const isEnding = assignedKind === 'ending';
const isInterfix = assignedKind === 'interfix';
const isStemPart =
seg.end >= seg.start &&
Array.from({ length: seg.end - seg.start + 1 }, (_, k) => seg.start + k).every(
(idx) => stemIndices.includes(idx)
);
return (
);
})}
{/* Пустой квадратик нулевого окончания □ */}
{zeroEnding && (



□



)}
Основа:{' '}

{[...stemIndices]
.sort((a, b) => a - b)
.map((idx) => letters[idx])
.join('') || 'не выделена'}



Окончание:{' '}

{zeroEnding
? 'нулевое (□)'
: userSegments.find((s) => partKinds[s.start] === 'ending')?.text ||
'не отмечено'}



{/* Шаг 2: Словообразовательный разбор (ВПР 5–6 классы) */}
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
{validationMsg && !submitted && (

{validationMsg}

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
{question.hasZeroEnding ? ' + □ (нулевое окончание)' : ''}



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
{canGoPrev ? (

← Предыдущее слово

) : (

)}
{isLastQuestion ? 'Завершить сессию' : 'Следующее слово →'}



)}

);
};
