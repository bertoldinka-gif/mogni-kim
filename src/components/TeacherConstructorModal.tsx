import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ListChecks,
  Mail,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import { GRADE_LABELS, getModulesForGrade } from '../data/curriculum';
import { GradeLevel, PlatformQuestion } from '../types/platform';
import {
  CloudStudentSummary,
  CustomTaskSummary,
  listCustomTasksFromCloud,
  saveCustomTaskToCloud,
  sendAssignmentToCloud,
} from '../utils/cloudSync';

interface TeacherConstructorModalProps {
  students: CloudStudentSummary[];
  initialStudentId?: string | null;
  onClose: () => void;
  onAssignmentSent: () => void;
}

const SPRINT_CATALOG = [
  { id: 'sprint-orthoepy', title: 'Спринт: Ударения' },
  { id: 'sprint-vocabulary', title: 'Спринт: Словарные слова' },
  { id: 'sprint-paronyms', title: 'Спринт: Паронимы' },
  { id: 'sprint-phraseology', title: 'Спринт: Фразеологизмы' },
  { id: 'sprint-expressive_means', title: 'Спринт: Выразительные средства' },
  { id: 'sprint-subordinate_clauses', title: 'Спринт: Придаточные предложения' },
  { id: 'sprint-dictation', title: 'Спринт: Комплексный диктант' },
];

export const TeacherConstructorModal: React.FC<TeacherConstructorModalProps> = ({
  students,
  initialStudentId = null,
  onClose,
  onAssignmentSent,
}) => {
  const [activeTab, setActiveTab] = useState<'create' | 'send'>(
    initialStudentId ? 'send' : 'create'
  );

  // --- Состояния Конструктора ---
  const [taskGrade, setTaskGrade] = useState<GradeLevel>('ege');
  const [taskTitle, setTaskTitle] = useState('');
   const [mechanic, setMechanic] = useState<'fill_letters' | 'multi_choice' | 'text_cloze'>('fill_letters');
  const [rawDictationText, setRawDictationText] = useState(
    'Начал валить хлопьями снег(,) пушистый и лёгкий. Зам[е]ла п[о]роша чудес[]ный лес(,) и в окнах д[е]ревни замелькали огни.'
  );


  // Для вставки пропущенных букв (строки вида: З[е]лёный дуб)
  const [rawClozeLines, setRawClozeLines] = useState(
    'Пр[и]бежать вовремя, зам[е]реть от восторга, бл[и]стательный успех'
  );
    const [clozeRuleExplanation, setClozeRuleExplanation] = useState('');

  // Для тестов с множественным выбором
  const [mcQuestions, setMcQuestions] = useState<
    Array<{
      prompt: string;
      options: string[];
      correctIndices: number[];
      ruleExplanation: string;
    }>
  >([
    {
      prompt:
        'Укажите ВСЕ варианты ответов, в которых во всех словах пропущена одна и та же буква:',
      options: [
        'пр..бежать, пр..школьный',
        'з..ря, р..сток',
        'б..рёза, в..теран',
        'к..саться, к..смос',
      ],
      correctIndices: [],
      ruleExplanation: '',
    },
  ]);

  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // --- Состояния Отправки («Писем») ---
  const [customTasks, setCustomTasks] = useState<CustomTaskSummary[]>([]);
  const [sourceType, setSourceType] = useState<'custom' | 'bank' | 'sprint'>('custom');
  const [selectedSourceId, setSelectedSourceId] = useState('');
  const [sendGradeFilter, setSendGradeFilter] = useState<'all' | GradeLevel>('all');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>(
    initialStudentId ? [initialStudentId] : []
  );
  const [isSending, setIsSending] = useState(false);
  const [generatedLinks, setGeneratedLinks] = useState<
    Array<{ studentName: string; url: string }>
  >([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const loadCustomTasks = async () => {
    const list = await listCustomTasksFromCloud();
    setCustomTasks(list);
    if (list.length > 0 && !selectedSourceId) {
      setSelectedSourceId(list[0].taskId);
    }
  };

  useEffect(() => {
    loadCustomTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Парсинг строк вида "З[е]лёный дуб" в вопросы PlatformQuestion
  const parsedFillLetterQuestions = useMemo(() => {
    const items = rawClozeLines
      .split(/\n|;/)
      .map((s) => s.trim())
      .filter(Boolean);

    const questions: PlatformQuestion[] = [];
    items.forEach((rawLine, idx) => {
      const [linePart, inlineRule] = rawLine.split('|').map((s) => s.trim());
      if (!linePart) return;

           const match = linePart.match(/([^\s,.;:!?]*)\[([а-яА-ЯёЁ\-])\]([^\s,.;:!?]*)/);
      if (!match) return;
      const before = match[1];
      const expectedLetter = match[2].toLowerCase();
      const after = match[3];
      const maskedWord = `${before}..${after}`;
      const fullWord =
        expectedLetter === '-'
          ? `${before}${after}`
          : `${before}${expectedLetter}${after}`;
      const sentence = linePart.replace(match[0], maskedWord);

            const pairMap: Record<string, string[]> = {
        а: ['а', 'о'],
        о: ['о', 'а'],
        е: ['е', 'и'],
        и: ['и', 'ы'],
        ы: ['ы', 'и'],
        я: ['я', 'е'],
        ы: ['ы', 'и'],
        у: ['у', 'ю'],
        ю: ['ю', 'у'],
        '-': ['-', 'ъ'],
        ъ: ['ъ', 'ь', '-'],
        ь: ['ь', 'ъ', '-'],
        с: ['с', 'з'],
        з: ['з', 'с'],
        д: ['д', 'т'],
        т: ['т', 'д'],
        б: ['б', 'п'],
        п: ['п', 'б'],
        г: ['г', 'к'],
        к: ['к', 'г'],
        в: ['в', 'ф'],
        ф: ['ф', 'в'],
        ж: ['ж', 'ш'],
        ш: ['ш', 'ж'],

      };
            const prefixBeforeGap = maskedWord.split('..')[0]?.toLowerCase() || '';
      const isPriPrefix = /(?:^|[^а-яё])пр$/.test(prefixBeforeGap);
      const isAfterHardPrefix =
        /(?:^|[^а-яё])(меж|сверх|дез|контр|супер|пост|транс|пан|суб|пред|под|раз|роз|без|из|вз|от|об|с)$/.test(
          prefixBeforeGap
        );

      let options: string[];
      if (expectedLetter === 'и' && isPriPrefix) {
        options = ['и', 'е'];
      } else if (expectedLetter === 'и' && isAfterHardPrefix) {
        options = ['и', 'ы'];
      } else if (expectedLetter === 'ы') {
        options = ['ы', 'и'];
      } else if (expectedLetter === 'ъ') {
        options = ['ъ', 'ь'];
      } else if (expectedLetter === 'ь') {
        options = ['ь', 'ъ'];
      } else {
        options =
          pairMap[expectedLetter] || [
            expectedLetter,
            expectedLetter === 'о' ? 'а' : 'о',
          ];
      }

      const explanationText =
        inlineRule || clozeRuleExplanation.trim() || undefined;

      questions.push({
        id: `custom-fl-${Date.now()}-${idx}`,
        type: 'fill_letter',
        difficulty: 'base',
        topicTag: taskTitle || 'Авторское задание',
        sentence,
        targetWord: maskedWord,
        options,
        correctAnswer: expectedLetter,
        ruleTitle: `Слово «${fullWord}»`,
        ruleExplanation: explanationText,
      } as PlatformQuestion);
    });
    return questions;
  }, [rawClozeLines, taskTitle, clozeRuleExplanation]);
  // Конвертация текста учителя в формат движка text_cloze ({{буква*|вариант}} и [[знак]])
  const parsedDictationQuestion = useMemo((): PlatformQuestion | null => {
    const src = rawDictationText.trim();
    if (!src) return null;

    let slotsCount = 0;

    // 1. Заменяем пустые скобки [] перед согласными (например, чудес[]ный -> чудес{{*|т}}ный)
    let markup = src.replace(/([а-яА-ЯёЁ])\[\]([а-яА-ЯёЁ])/g, (_m, prevChar: string, nextChar: string) => {
      slotsCount += 1;
      const guessSilent = prevChar.toLowerCase() === 'н' ? 'д' : 'т';
      return `${prevChar}{{*|${guessSilent}}}${nextChar}`;
    });

        // 2. Заменяем буквы в квадратных скобках [е] -> {{е*|и}} (поддерживает и ручной выбор [и/е])
    const pairMap: Record<string, string> = {
      а: 'о',
      о: 'а',
      е: 'и',
      и: 'е',
      я: 'е',
      ы: 'и',
      у: 'ю',
      ю: 'у',
      ъ: 'ь',
      ь: 'ъ',
      т: 'д',
      д: 'т',
      с: 'з',
      з: 'с',
      п: 'б',
      б: 'п',
      к: 'г',
      г: 'к',
      ф: 'в',
      в: 'ф',
      ш: 'ж',
      ж: 'ш',
    };

    markup = markup.replace(
      /\[([а-яА-ЯёЁъьЪЬ/-]+)\]/g,
      (_m, inside: string, offset: number) => {
        slotsCount += 1;
        const clean = inside.trim();
        if (clean === '-' || clean === '—') {
          return '{{*|ь}}';
        }

        // Если учитель сам указал оба варианта через слэш, например пр[и/е] или супер[и/ы]
        if (clean.includes('/')) {
          const [first = '', second = ''] = clean.split('/').map((s) => s.trim());
          return `{{${first}*|${second}}}`;
        }

        const lower = clean.toLowerCase();
        const beforeText = src.slice(0, offset).toLowerCase();
        const isPriPrefix = /(?:^|[^а-яё])пр$/.test(beforeText);
        const isAfterHardPrefix =
          /(?:^|[^а-яё])(меж|сверх|дез|контр|супер|пост|транс|пан|суб|пред|под|раз|роз|без|из|вз|от|об|с)$/.test(
            beforeText
          );

        let alt = pairMap[lower] || (lower === 'о' ? 'а' : 'о');
        if (lower === 'и') {
          alt = isPriPrefix ? 'е' : isAfterHardPrefix ? 'ы' : 'е';
        }

        const isUpper = clean[0] === clean[0].toUpperCase() && clean[0] !== lower;
        const rightOpt = isUpper ? clean : lower;
        const wrongOpt = isUpper ? alt.toUpperCase() : alt;
        return `{{${rightOpt}*|${wrongOpt}}}`;
      }
    );

    // 3. Заменяем круглые скобки со знаками препинания (,) (—) () -> [[,]] [[-]] [[]]
    markup = markup.replace(/\(([,.:;?!—–-]*)\)/g, (_m, punct: string) => {
      slotsCount += 1;
      const norm = punct.trim() === '—' || punct.trim() === '–' ? '-' : punct.trim();
      return `[[${norm}]]`;
    });

    if (slotsCount === 0) return null;

    return {
      id: `custom-cloze-${Date.now()}`,
      type: 'text_cloze',
      difficulty: 'base',
      topicTag: taskTitle.trim() || 'Связный диктант',
      prompt: 'Вставьте пропущенные буквы и расставьте недостающие знаки препинания:',
      markupText: markup,
    } as PlatformQuestion;
  }, [rawDictationText, taskTitle]);

  const handleSaveTask = async () => {
    if (!taskTitle.trim()) {
      setSaveMessage('Введите название задания.');
      return;
    }

    let questionsToSave: PlatformQuestion[] = [];

      if (mechanic === 'fill_letters') {
      if (parsedFillLetterQuestions.length === 0) {
        setSaveMessage(
          'Выделите пропущенные буквы квадратными скобками, например: з[е]лёный'
        );
        return;
      }
      questionsToSave = parsedFillLetterQuestions;
    } else if (mechanic === 'text_cloze') {
      if (!parsedDictationQuestion) {
        setSaveMessage(
          'Добавьте хотя бы один пропуск: букву в [квадратных] скобках, пустой пропуск [] или знак препинания в (круглых) скобках.'
        );
        return;
      }
      questionsToSave = [parsedDictationQuestion];
    } else {
      questionsToSave = mcQuestions
        .filter(
          (q) =>
            q.prompt.trim() &&
            q.options.filter(Boolean).length >= 2 &&
            q.correctIndices.length > 0
        )
        .map((q, idx) => ({
          id: `custom-mc-${Date.now()}-${idx}`,
          type: 'multiple_choice',
          difficulty: 'base',
          topicTag: taskTitle.trim(),
          prompt: q.prompt.trim(),
          options: q.options.map((o) => o.trim()).filter(Boolean),
          correctAnswer: q.correctIndices,
          ruleExplanation: q.ruleExplanation.trim() || undefined,
        })) as PlatformQuestion[];

      if (questionsToSave.length === 0) {
        setSaveMessage(
          'Заполните текст вопроса, минимум 2 варианта ответа и отметьте хотя бы 1 правильный.'
        );
        return;
      }
    }

    setIsSaving(true);
    setSaveMessage(null);
    const createdId = await saveCustomTaskToCloud({
      grade: taskGrade,
      title: taskTitle.trim(),
      taskType: mechanic,
      questions: questionsToSave,
    });
    setIsSaving(false);

    if (createdId) {
      await loadCustomTasks();
      setSourceType('custom');
      setSelectedSourceId(createdId);
      setActiveTab('send');
    } else {
      setSaveMessage('Ошибка сохранения в YDB. Проверьте таблицу custom_tasks.');
    }
  };

   const bankModules = useMemo(() => {
    const grades: GradeLevel[] = ['grades_2_4', 'grades_5_6', 'grades_7_8', 'oge', 'ege'];
    const list: Array<{ id: string; title: string }> = [];
    grades.forEach((g) => {
      getModulesForGrade(g).forEach((m) => {
        if (!m.id.startsWith('sprint-')) {
          list.push({
            id: `${g}::${m.id}`,
            title: `${GRADE_LABELS[g]} · ${m.title}`,
          });
        }
      });
    });
    return list;
  }, []);

  const visibleStudentsForSend = useMemo(() => {
    return students.filter((s) => {
      if (sendGradeFilter === 'all') return true;
      const g = (s.payload?.user?.grade || s.grade) as GradeLevel;
      return g === sendGradeFilter;
    });
  }, [students, sendGradeFilter]);

  const handleSend = async () => {
    if (!selectedSourceId || selectedStudentIds.length === 0) return;

    let title = 'Задание от учителя';
    if (sourceType === 'custom') {
      title = customTasks.find((t) => t.taskId === selectedSourceId)?.title || title;
    } else if (sourceType === 'sprint') {
      title = SPRINT_CATALOG.find((s) => s.id === selectedSourceId)?.title || title;
    } else {
      title = bankModules.find((m) => m.id === selectedSourceId)?.title || title;
    }

    setIsSending(true);
    const created = await sendAssignmentToCloud({
      studentIds: selectedStudentIds,
      sourceType,
      sourceId: selectedSourceId,
      title,
    });
    setIsSending(false);

    if (created.length > 0) {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const links = created.map((item) => {
        const st = students.find((s) => s.profileId === item.studentId);
        const name = st?.payload?.user?.nickname || st?.displayName || item.studentId;
        return {
          studentName: name,
          url: `${origin}/?assign=${encodeURIComponent(item.assignId)}`,
        };
      });
      setGeneratedLinks(links);
      onAssignmentSent();
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700 bg-[#0D1324] p-5 sm:p-6 shadow-2xl space-y-5 text-slate-100"
      >
        {/* Шапка модального окна */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/40 flex items-center justify-center text-violet-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Конструктор и отправка заданий (LMS)
              </h2>
              <p className="text-xs text-slate-400">
                Создавайте авторские упражнения и отправляйте их ученикам во встроенную почту и по ссылке
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white cursor-pointer"
            aria-label="Закрыть"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Переключатель вкладок */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('create')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              activeTab === 'create'
                ? 'bg-violet-600/25 border-violet-500 text-violet-200'
                : 'bg-[#080B14] border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Type className="w-4 h-4" />
            1. Конструктор задания
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('send')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              activeTab === 'send'
                ? 'bg-emerald-600/20 border-emerald-500 text-emerald-200'
                : 'bg-[#080B14] border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Mail className="w-4 h-4" />
            2. Отправить письмо ученику
          </button>
        </div>

        {/* ВКЛАДКА 1: КОНСТРУКТОР */}
        {activeTab === 'create' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Название задания
                </label>
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="Например: Чередующиеся гласные в корне (повторение)"
                  className="w-full bg-[#080B14] border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Программа / класс
                </label>
                <select
                  value={taskGrade}
                  onChange={(e) => setTaskGrade(e.target.value as GradeLevel)}
                  className="w-full bg-[#080B14] border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
                >
                  {(Object.keys(GRADE_LABELS) as GradeLevel[]).map((g) => (
                    <option key={g} value={g}>
                      {GRADE_LABELS[g]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

                       {/* Выбор механики */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setMechanic('fill_letters')}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-center gap-2.5 ${
                  mechanic === 'fill_letters'
                    ? 'bg-violet-600/20 border-violet-500 text-white'
                    : 'bg-[#080B14] border-slate-800 text-slate-400'
                }`}
              >
                <Type className="w-4 h-4 shrink-0" />
                <span>
                  <span className="block text-xs font-semibold">
                    Вставить пропущенные буквы
                  </span>
                  <span className="block text-[11px] opacity-70">
                    Формат: з[е]лёный, приб[е]жать
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMechanic('text_cloze')}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-center gap-2.5 ${
                  mechanic === 'text_cloze'
                    ? 'bg-emerald-600/20 border-emerald-500 text-white'
                    : 'bg-[#080B14] border-slate-800 text-slate-400'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>
                  <span className="block text-xs font-semibold">
                    Связный диктант
                  </span>
                  <span className="block text-[11px] opacity-70">
                    Текст, [] и знаки (,)
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMechanic('multi_choice')}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-center gap-2.5 ${
                  mechanic === 'multi_choice'
                    ? 'bg-cyan-600/20 border-cyan-500 text-white'
                    : 'bg-[#080B14] border-slate-800 text-slate-400'
                }`}
              >
                <ListChecks className="w-4 h-4 shrink-0" />
                <span>
                  <span className="block text-xs font-semibold">
                    Тест с множественным выбором
                  </span>
                  <span className="block text-[11px] opacity-70">
                    Несколько правильных ответов
                  </span>
                </span>
              </button>
            </div>

            {mechanic === 'text_cloze' ? (
              <div className="space-y-2.5">
                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 space-y-1">
                  <div className="font-semibold text-emerald-300">
                    Памятка по разметке диктанта:
                  </div>
                  <div>
                    • Буква в слове — в <strong>[квадратных]</strong> скобках:{' '}
                    <code className="text-white">з[е]лёный</code>
                  </div>
                  <div>
                    • Пустой пропуск (где буква не нужна) — пустые{' '}
                    <strong>[]</strong>:{' '}
                    <code className="text-white">чудес[]ный</code>
                  </div>
                  <div>
                    • Знак препинания — в <strong>(круглых)</strong> скобках:{' '}
                    <code className="text-white">(,)</code>,{' '}
                    <code className="text-white">(—)</code>,{' '}
                    <code className="text-white">(:)</code> или{' '}
                    <code className="text-white">()</code> (если знак не нужен)
                  </div>
                </div>
                <textarea
                  rows={6}
                  value={rawDictationText}
                  onChange={(e) => setRawDictationText(e.target.value)}
                  className="w-full bg-[#080B14] border border-slate-800 rounded-xl p-3.5 text-sm text-white leading-relaxed focus:outline-none focus:border-emerald-500"
                />
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200">
                  {parsedDictationQuestion
                    ? '✓ Диктант готов к сохранению и отправке ученикам!'
                    : 'Добавьте в текст хотя бы одну скобку [е], [] или (,)'}
                </div>
              </div>
            ) : mechanic === 'fill_letters' ? (
              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-300">
                  Введите слова или словосочетания (каждое с новой строки или через точку с запятой),
                  выделив пропущенную букву в [квадратных скобках]:
                </label>
                <textarea
                  rows={5}
                  value={rawClozeLines}
                  onChange={(e) => setRawClozeLines(e.target.value)}
                  className="w-full bg-[#080B14] border border-slate-800 rounded-xl p-3 text-sm text-white font-mono focus:outline-none focus:border-violet-500"
                />
                <div className="text-xs text-slate-400">
                  Распознано карточек для тренажёра:{' '}
                  <strong className="text-white">
                    {parsedFillLetterQuestions.length}
                  </strong>
                </div>
              </div>
            ) : (

              <div className="space-y-4">
                {mcQuestions.map((q, qIdx) => (
                  <div
                    key={qIdx}
                    className="rounded-xl border border-slate-800 bg-[#080B14] p-3.5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-300">
                        Вопрос #{qIdx + 1}
                      </span>
                      {mcQuestions.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setMcQuestions((prev) => prev.filter((_, i) => i !== qIdx))
                          }
                          className="text-rose-400 hover:text-rose-300 text-xs inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Удалить
                        </button>
                      )}
                    </div>

                    <input
                      type="text"
                      value={q.prompt}
                      onChange={(e) =>
                        setMcQuestions((prev) =>
                          prev.map((item, i) =>
                            i === qIdx ? { ...item, prompt: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Формулировка вопроса..."
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                    />

                    <div className="space-y-1.5">
                      <div className="text-[11px] text-slate-400">
                        Варианты ответа (отметьте галочками все правильные):
                      </div>
                      {q.options.map((opt, optIdx) => {
                        const checked = q.correctIndices.includes(optIdx);
                        return (
                          <div key={optIdx} className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setMcQuestions((prev) =>
                                  prev.map((item, i) => {
                                    if (i !== qIdx) return item;
                                    const next = checked
                                      ? item.correctIndices.filter((x) => x !== optIdx)
                                      : [...item.correctIndices, optIdx].sort();
                                    return { ...item, correctIndices: next };
                                  })
                                )
                              }
                              className="accent-emerald-500 w-4 h-4 cursor-pointer"
                            />
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) =>
                                setMcQuestions((prev) =>
                                  prev.map((item, i) => {
                                    if (i !== qIdx) return item;
                                    const nextOpts = [...item.options];
                                    nextOpts[optIdx] = e.target.value;
                                    return { ...item, options: nextOpts };
                                  })
                                )
                              }
                              placeholder={`Вариант ${optIdx + 1}`}
                              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                            />
                          </div>
                        );
                      })}
                    </div>

                    <input
                      type="text"
                      value={q.ruleExplanation}
                      onChange={(e) =>
                        setMcQuestions((prev) =>
                          prev.map((item, i) =>
                            i === qIdx ? { ...item, ruleExplanation: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Пояснение правила (покажется ученику после ответа, необязательно)"
                      className="w-full bg-slate-900/70 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300"
                    />
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    setMcQuestions((prev) => [
                      ...prev,
                      {
                        prompt: '',
                        options: ['', '', '', ''],
                        correctIndices: [],
                        ruleExplanation: '',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Добавить ещё вопрос
                </button>
              </div>
            )}

            {saveMessage && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                {saveMessage}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveTask}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                {isSaving ? 'Сохранение в YDB...' : 'Сохранить и перейти к отправке'}
              </button>
            </div>
          </div>
        )}

        {/* ВКЛАДКА 2: ОТПРАВКА ПИСЬМА УЧЕНИКУ */}
        {activeTab === 'send' && (
          <div className="space-y-4">
            {/* Источник задания */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-300">
                1. Выберите, что отправить ученику:
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'custom', label: `Мои задания (${customTasks.length})` },
                  { id: 'bank', label: 'Темы и модули сайта' },
                  { id: 'sprint', label: 'Быстрые спринты' },
                ].map((src) => (
                  <button
                    key={src.id}
                    type="button"
                    onClick={() => {
                      const nextType = src.id as 'custom' | 'bank' | 'sprint';
                      setSourceType(nextType);
                      if (nextType === 'custom' && customTasks[0]) {
                        setSelectedSourceId(customTasks[0].taskId);
                      } else if (nextType === 'sprint') {
                        setSelectedSourceId(SPRINT_CATALOG[0].id);
                      } else if (nextType === 'bank' && bankModules[0]) {
                        setSelectedSourceId(bankModules[0].id);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                      sourceType === src.id
                        ? 'bg-violet-600/20 border-violet-500 text-violet-200'
                        : 'bg-[#080B14] border-slate-800 text-slate-400'
                    }`}
                  >
                    {src.label}
                  </button>
                ))}
              </div>

              <select
                value={selectedSourceId}
                onChange={(e) => setSelectedSourceId(e.target.value)}
                className="w-full bg-[#080B14] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
              >
                {sourceType === 'custom' &&
                  customTasks.map((t) => (
                    <option key={t.taskId} value={t.taskId}>
                      [{GRADE_LABELS[t.grade as GradeLevel] || t.grade}] {t.title}
                    </option>
                  ))}
                {sourceType === 'sprint' &&
                  SPRINT_CATALOG.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                {sourceType === 'bank' &&
                  bankModules.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
              </select>
            </div>

            {/* Выбор учеников */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-xs font-medium text-slate-300">
                  2. Выберите учеников ({selectedStudentIds.length} выбр.):
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={sendGradeFilter}
                    onChange={(e) =>
                      setSendGradeFilter(e.target.value as 'all' | GradeLevel)
                    }
                    className="bg-[#080B14] border border-slate-800 rounded-lg px-2 py-1 text-xs text-slate-300"
                  >
                    <option value="all">Все классы</option>
                    {(Object.keys(GRADE_LABELS) as GradeLevel[]).map((g) => (
                      <option key={g} value={g}>
                        {GRADE_LABELS[g]}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedStudentIds(visibleStudentsForSend.map((s) => s.profileId))
                    }
                    className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-slate-200 hover:bg-slate-700 cursor-pointer"
                  >
                    Выбрать всех
                  </button>
                </div>
              </div>

              <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-800 bg-[#080B14] divide-y divide-slate-800">
                {visibleStudentsForSend.length === 0 && (
                  <div className="px-3 py-3 text-xs text-slate-500">
                    Нет учеников для выбранного класса.
                  </div>
                )}
                {visibleStudentsForSend.map((st) => {
                  const checked = selectedStudentIds.includes(st.profileId);
                  const name = st.payload?.user?.nickname || st.displayName || st.profileId;
                  return (
                    <label
                      key={st.profileId}
                      className="flex items-center gap-2.5 px-3 py-2 cursor-pointer hover:bg-slate-900/60"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedStudentIds((prev) =>
                            checked
                              ? prev.filter((id) => id !== st.profileId)
                              : [...prev, st.profileId]
                          )
                        }
                        className="accent-emerald-500 w-4 h-4 cursor-pointer"
                      />
                      <span className="text-xs text-slate-200">{name}</span>
                      <span className="ml-auto text-[11px] text-slate-500">
                        {st.grade || st.payload?.user?.grade || ''}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={isSending || !selectedSourceId || selectedStudentIds.length === 0}
                onClick={handleSend}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {isSending
                  ? 'Отправка...'
                  : `Отправить письмо (${selectedStudentIds.length})`}
              </button>
            </div>

            {/* Сгенерированные персональные ссылки */}
            {generatedLinks.length > 0 && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 space-y-2.5">
                <div className="text-xs text-emerald-200 font-medium">
                  ✓ Задания отправлены во внутреннюю почту учеников! Также можно скопировать
                  прямые ссылки для мессенджера:
                </div>
                <div className="space-y-2">
                  {generatedLinks.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 rounded-lg bg-[#080B14] border border-slate-800 px-3 py-2"
                    >
                      <span className="text-xs text-slate-300 shrink-0">
                        {item.studentName}:
                      </span>
                      <span className="text-[11px] text-slate-400 truncate flex-1">
                        {item.url}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(item.url);
                          setCopiedIndex(idx);
                          setTimeout(() => setCopiedIndex(null), 2000);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-emerald-300 shrink-0 cursor-pointer"
                      >
                        {copiedIndex === idx ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Скопировано
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Копировать
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
