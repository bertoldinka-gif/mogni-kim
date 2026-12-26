import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Layers,
  ListChecks,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { MentorCharacter } from '../data/petsData';
import {
  HandbookSectionBlock,
  PUNCTUATION_HANDBOOK_TOPICS,
  PunctuationHandbookTopic,
} from '../data/punctuationHandbookData';
import { ORTHOGRAPHY_HANDBOOK_TOPICS } from '../data/orthographyHandbookData';
import { SPEECH_CULTURE_HANDBOOK_TOPICS } from '../data/speechCultureHandbookData';

interface MentorRuleChatProps {
  activeMentor: MentorCharacter | null;
}

const SPEECH_TASKS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
const ORTHOGRAPHY_TASKS = [9, 10, 11, 12, 13, 14, 15] as const;
const PUNCTUATION_TASKS = [16, 17, 18, 19, 20, 21] as const;

type HandbookSectionKey = 'all' | 'speech_culture' | 'orthography' | 'punctuation';

type HandbookTopicWithSection = PunctuationHandbookTopic & {
  section?: Exclude<HandbookSectionKey, 'all'>;
};


const ALL_HANDBOOK_TOPICS: HandbookTopicWithSection[] = [
  ...SPEECH_CULTURE_HANDBOOK_TOPICS.map((t) => ({
    ...t,
    section: 'speech_culture' as const,
  })),
  ...ORTHOGRAPHY_HANDBOOK_TOPICS.map((t) => ({
    ...t,
    section: 'orthography' as const,
  })),
  ...PUNCTUATION_HANDBOOK_TOPICS.map((t) => ({
    ...t,
    section: 'punctuation' as const,
  })),
];

const DiagramIllustration: React.FC<{
  type: NonNullable<HandbookSectionBlock['diagramType']>;
}> = ({ type }) => {
  switch (type) {
    case 'homogeneous_general':
      return (
        <div className="p-4 rounded-xl bg-[#080B14]/90 border border-violet-500/25 space-y-2.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-violet-300">
            Визуальная схема: обобщающее слово и однородные члены
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 space-y-1">
              <div className="font-mono text-amber-300 font-bold">[ ⊙ : ○, ○, ○ ]</div>
              <div className="text-slate-400 text-[11px]">
                Обобщающее слово <span className="text-white">ПЕРЕД</span> рядом → ставим{' '}
                <span className="text-amber-300 font-bold">:</span>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 space-y-1">
              <div className="font-mono text-cyan-300 font-bold">[ ○, ○, ○ — ⊙ ]</div>
              <div className="text-slate-400 text-[11px]">
                Обобщающее слово <span className="text-white">ПОСЛЕ</span> ряда → ставим{' '}
                <span className="text-cyan-300 font-bold">—</span>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 space-y-1">
              <div className="font-mono text-emerald-300 font-bold">[ ⊙ : ○, ○, ○ — ... ]</div>
              <div className="text-slate-400 text-[11px]">
                Ряд в середине + продолжение → <span className="text-amber-300 font-bold">:</span> и{' '}
                <span className="text-cyan-300 font-bold">—</span>
              </div>
            </div>
          </div>
        </div>
      );

    case 'definitions_compare':
      return (
        <div className="p-4 rounded-xl bg-[#080B14]/90 border border-cyan-500/25 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 space-y-1">
            <div className="font-bold text-emerald-300">✓ Однородные (запятая НУЖНА)</div>
            <p className="text-slate-300">
              Один признак или единое впечатление:{' '}
              <span className="text-white font-medium">синие, красные</span> цветы (можно вставить «и»).
            </p>
          </div>
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 space-y-1">
            <div className="font-bold text-rose-300">✕ Неоднородные (запятой НЕТ)</div>
            <p className="text-slate-300">
              Разные признаки предмета:{' '}
              <span className="text-white font-medium">большой каменный</span> дом (размер + материал).
            </p>
          </div>
        </div>
      );

    case 'participle_pos':
      return (
        <div className="p-4 rounded-xl bg-[#080B14]/90 border border-indigo-500/25 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-slate-900/90 border border-emerald-500/30 space-y-1">
            <div className="font-mono text-emerald-300 font-bold">
              [ Сущ. × ] , | причастный оборот | ,
            </div>
            <div className="text-slate-300">
              Оборот стоит <span className="text-emerald-300 font-semibold">ПОСЛЕ</span>{' '}
              определяемого слова → выделяется запятыми.
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-700 space-y-1">
            <div className="font-mono text-slate-300 font-bold">
              | причастный оборот | [ Сущ. × ]
            </div>
            <div className="text-slate-400">
              Оборот стоит <span className="text-white font-semibold">ДО</span> определяемого слова
              → запятая не ставится (кроме причины и личного местоимения).
            </div>
          </div>
        </div>
      );

    case 'spp_junction':
      return (
        <div className="p-4 rounded-xl bg-[#080B14]/90 border border-amber-500/30 space-y-2.5 text-xs">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
            Правило «Матрёшки» на стыке союзов (Задание 20 ЕГЭ)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 space-y-1">
              <div className="font-mono text-emerald-300 font-bold">
                ..., что <span className="underline decoration-2">,</span> если ..., надо лечиться.
              </div>
              <div className="text-slate-300">
                Второй части <span className="text-white font-bold">ТО / ТАК / НО</span> дальше НЕТ
                → запятая на стыке <span className="text-emerald-300 font-bold">СТАВИТСЯ</span>.
              </div>
            </div>
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 space-y-1">
              <div className="font-mono text-rose-300 font-bold">
                ..., что <span className="line-through">[×]</span> если ...,{' '}
                <span className="text-amber-300 underline">то</span> надо лечиться.
              </div>
              <div className="text-slate-300">
                Дальше есть <span className="text-amber-300 font-bold">ТО / ТАК / НО</span> →
                запятая на стыке <span className="text-rose-300 font-bold">НЕ СТАВИТСЯ</span>.
              </div>
            </div>
          </div>
        </div>
      );

    case 'ssp_common':
      return (
        <div className="p-4 rounded-xl bg-[#080B14]/90 border border-violet-500/25 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-slate-900/90 border border-amber-500/30 space-y-1">
            <div className="font-mono text-amber-300 font-bold">[ 1 ] , и [ 2 ].</div>
            <div className="text-slate-300">
              Две независимые основы без общего элемента → запятая перед «и»{' '}
              <span className="text-amber-300 font-semibold">ставится</span>.
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/90 border border-emerald-500/30 space-y-1">
            <div className="font-mono text-emerald-300 font-bold">
              <span className="text-cyan-300">Общий член</span> + [ 1 ] и [ 2 ].
            </div>
            <div className="text-slate-300">
              Есть общий второстепенный член или вводное слово в начале → запятая{' '}
              <span className="text-emerald-300 font-semibold">не ставится</span>.
            </div>
          </div>
        </div>
      );

    case 'bsp_signs':
      return (
        <div className="p-4 rounded-xl bg-[#080B14]/90 border border-cyan-500/25 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800">
            <div className="font-bold text-slate-200 mb-1">Запятая ( , ) / ( ; )</div>
            <div className="text-slate-400">
              Одновременность или последовательность событий.
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/90 border border-amber-500/30">
            <div className="font-bold text-amber-300 mb-1">Двоеточие ( : )</div>
            <div className="text-slate-300">
              Причина («потому что»), пояснение («а именно»), дополнение («что»).
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/90 border border-cyan-500/30">
            <div className="font-bold text-cyan-300 mb-1">Тире ( — )</div>
            <div className="text-slate-300">
              Противопоставление («но»), условие («если»), следствие («поэтому»), быстрая смена.
            </div>
          </div>
        </div>
      );

    default:
      return null;
  }
};

export const MentorRuleChat: React.FC<MentorRuleChatProps> = () => {
   const [selectedSection, setSelectedSection] = useState<HandbookSectionKey>('all');
  const [selectedTaskFilter, setSelectedTaskFilter] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    ALL_HANDBOOK_TOPICS[0]?.id ?? ''
  );

  const visibleTaskButtons = useMemo(() => {
    if (selectedSection === 'speech_culture') return [...SPEECH_TASKS];
    if (selectedSection === 'orthography') return [...ORTHOGRAPHY_TASKS];
    if (selectedSection === 'punctuation') return [...PUNCTUATION_TASKS];
    return [...SPEECH_TASKS, ...ORTHOGRAPHY_TASKS, ...PUNCTUATION_TASKS];
  }, [selectedSection]);

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_HANDBOOK_TOPICS.filter((topic) => {
      const topicSection = topic.section ?? 'punctuation';

      if (selectedSection !== 'all' && topicSection !== selectedSection) {
        return false;
      }
      if (
        selectedTaskFilter !== 'all' &&
        !topic.egeTasks.includes(selectedTaskFilter)
      ) {
        return false;
      }
      if (!q) return true;
      if (
        topic.title.toLowerCase().includes(q) ||
        topic.summary.toLowerCase().includes(q) ||
        (topic.trapWarning && topic.trapWarning.toLowerCase().includes(q))
      ) {
        return true;
      }
      return topic.blocks.some(
        (b) =>
          b.subtitle.toLowerCase().includes(q) ||
          b.rows.some(
            (r) =>
              r.condition.toLowerCase().includes(q) ||
              (r.schema && r.schema.toLowerCase().includes(q)) ||
              (r.note && r.note.toLowerCase().includes(q)) ||
              r.examples.some((ex) => ex.toLowerCase().includes(q))
          )
      );
    });
  }, [selectedSection, selectedTaskFilter, searchQuery]);

  const activeTopic: HandbookTopicWithSection = useMemo(() => {
    return (
      filteredTopics.find((t) => t.id === selectedTopicId) ??
      filteredTopics[0] ??
      ALL_HANDBOOK_TOPICS[0]
    );
  }, [filteredTopics, selectedTopicId]);

  const activeIndex = filteredTopics.findIndex((t) => t.id === activeTopic.id);
  const prevTopic = activeIndex > 0 ? filteredTopics[activeIndex - 1] : null;
  const nextTopic =
    activeIndex >= 0 && activeIndex < filteredTopics.length - 1
      ? filteredTopics[activeIndex + 1]
      : null;

   const handleSectionChange = (section: HandbookSectionKey) => {
    setSelectedSection(section);
    setSelectedTaskFilter('all');
  };


  return (
    <div className="space-y-4">
      {/* Шапка справочника */}
      <div className="rounded-2xl bg-gradient-to-br from-violet-950/60 via-[#0B1020] to-indigo-950/50 border border-violet-500/30 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-violet-500/15 border border-violet-500/30 text-violet-300 shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2 flex-wrap">
              Интерактивный справочник правил · ЕГЭ (Задания № 9–21)
              <Sparkles className="w-4 h-4 text-amber-300" />
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Теория в таблицах, схемах и примерах с быстрым оглавлением и поиском
            </p>
            <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-800 text-[11px] text-slate-300">
              <Layers className="w-3.5 h-3.5 text-violet-300" />
              {ALL_HANDBOOK_TOPICS.length} разделов теории
            </div>
          </div>
        </div>
      </div>

      {/* Переключатель крупных разделов: Все / Орфография / Пунктуация */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleSectionChange('all')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
            selectedSection === 'all'
              ? 'bg-violet-600 border-violet-500 text-white'
              : 'bg-[#080B14] border-slate-800 text-slate-300 hover:border-slate-700'
          }`}
        >
          Все разделы
        </button>
                  <button
            type="button"
            onClick={() => handleSectionChange('speech_culture')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              selectedSection === 'speech_culture'
                ? 'bg-amber-600 border-amber-400 text-white'
                : 'bg-[#080B14] border-slate-800 text-slate-300 hover:border-amber-500/40'
            }`}
          >
            Культура речи (№ 1–8)
          </button>

        <button
          type="button"
          onClick={() => handleSectionChange('orthography')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
            selectedSection === 'orthography'
              ? 'bg-emerald-600 border-emerald-400 text-white'
              : 'bg-[#080B14] border-slate-800 text-slate-300 hover:border-emerald-500/40'
          }`}
        >
          Орфография (№ 9–15)
        </button>
        <button
          type="button"
          onClick={() => handleSectionChange('punctuation')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
            selectedSection === 'punctuation'
              ? 'bg-indigo-600 border-indigo-400 text-white'
              : 'bg-[#080B14] border-slate-800 text-slate-300 hover:border-indigo-500/40'
          }`}
        >
          Пунктуация (№ 16–21)
        </button>
      </div>

      {/* Поиск + фильтр по конкретным номерам заданий ЕГЭ */}
      <div className="rounded-2xl bg-[#0B1020]/80 border border-slate-800 p-3 sm:p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Найти правило, корень, суффикс или пример (например: «чередующиеся», «однако», «Н и НН»)..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#080B14] border border-slate-800 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedTaskFilter('all')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              selectedTaskFilter === 'all'
                ? 'bg-slate-700 border-slate-500 text-white'
                : 'bg-[#080B14] border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            Все номера
          </button>

          {visibleTaskButtons.map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setSelectedTaskFilter(num)}
              className={`px-2.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                selectedTaskFilter === num
                  ? 'bg-cyan-600 border-cyan-400 text-white'
                  : 'bg-[#080B14] border-slate-800 text-slate-300 hover:border-cyan-500/40'
              }`}
            >
              № {num}
            </button>
          ))}
        </div>
      </div>

      {/* Основная сетка: Оглавление слева + Таблицы и схемы справа */}
      <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-4">
        {/* Левая колонка: Содержание */}
        <aside className="rounded-2xl bg-[#0B1020]/80 border border-slate-800 p-3 space-y-2 h-fit">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <ListChecks className="w-3.5 h-3.5 text-violet-300" />
              Содержание справочника
            </div>
            <span className="text-[11px] text-slate-500">
              {filteredTopics.length} из {ALL_HANDBOOK_TOPICS.length}
            </span>
          </div>

          {filteredTopics.length === 0 ? (
            <div className="px-2 py-6 text-center text-xs text-slate-400 space-y-2">
              <p>По вашему запросу ничего не найдено.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSection('all');
                  setSelectedTaskFilter('all');
                }}
                className="text-violet-400 hover:text-violet-300 underline cursor-pointer"
              >
                Сбросить фильтры
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              {filteredTopics.map((topic) => {
                const isSelected = topic.id === activeTopic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setSelectedTopicId(topic.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                      isSelected
                        ? 'bg-gradient-to-r from-violet-600/25 to-indigo-600/20 border-violet-500/60 text-white shadow-sm'
                        : 'bg-[#080B14]/70 border-slate-800/80 text-slate-300 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    <span
                      className={`font-mono-num text-xs font-bold px-2 py-0.5 rounded-md shrink-0 mt-0.5 ${
                        isSelected
                          ? 'bg-violet-500 text-white'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {topic.number}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold leading-snug">
                        {topic.shortTitle}
                      </span>
                      <span className="mt-1 flex flex-wrap gap-1">
                        {topic.egeTasks.map((tNum) => (
                          <span
                            key={tNum}
                            className="px-1.5 py-0.5 rounded bg-slate-800/80 border border-slate-700/80 text-[10px] text-slate-400"
                          >
                            № {tNum}
                          </span>
                        ))}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Правая колонка: Выбранная тема в таблицах и схемах */}
        <section className="rounded-2xl bg-[#0B1020]/80 border border-slate-800 p-4 sm:p-5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-violet-500/15 border border-violet-500/30 text-[11px] font-semibold text-violet-300">
              Раздел {activeTopic.number}
            </span>
            {activeTopic.egeTasks.map((num) => (
              <span
                key={num}
                className="px-2 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-[11px] font-semibold text-cyan-300"
              >
                ЕГЭ · Задание {num}
              </span>
            ))}
          </div>

          <div>
            <h3 className="text-lg sm:text-xl font-bold text-white">{activeTopic.title}</h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">{activeTopic.summary}</p>
          </div>

                  {/* Блоки теории с иллюстрациями и таблицами */}
{activeTopic.blocks.map((block, bIdx) => {
  const tablePalettes = [
    {
      cardBorder: 'border-cyan-500/35',
      headerBg: 'bg-gradient-to-r from-cyan-500/20 via-sky-500/10 to-transparent',
      badgeBg: 'bg-cyan-500/25 text-cyan-200 border-cyan-400/50',
      theadBg: 'bg-cyan-950/50 text-cyan-200 border-cyan-500/30',
      stripeEven: 'bg-cyan-950/15',
      stripeOdd: 'bg-slate-950/60',
      schemaPill: 'bg-cyan-500/15 border-cyan-400/35 text-cyan-200',
    },
    {
      cardBorder: 'border-violet-500/35',
      headerBg: 'bg-gradient-to-r from-violet-500/20 via-fuchsia-500/10 to-transparent',
      badgeBg: 'bg-violet-500/25 text-violet-200 border-violet-400/50',
      theadBg: 'bg-violet-950/50 text-violet-200 border-violet-500/30',
      stripeEven: 'bg-violet-950/15',
      stripeOdd: 'bg-slate-950/60',
      schemaPill: 'bg-violet-500/15 border-violet-400/35 text-violet-200',
    },
    {
      cardBorder: 'border-emerald-500/35',
      headerBg: 'bg-gradient-to-r from-emerald-500/20 via-teal-500/10 to-transparent',
      badgeBg: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50',
      theadBg: 'bg-emerald-950/50 text-emerald-200 border-emerald-500/30',
      stripeEven: 'bg-emerald-950/15',
      stripeOdd: 'bg-slate-950/60',
      schemaPill: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200',
    },
    {
      cardBorder: 'border-amber-500/35',
      headerBg: 'bg-gradient-to-r from-amber-500/20 via-orange-500/10 to-transparent',
      badgeBg: 'bg-amber-500/25 text-amber-200 border-amber-400/50',
      theadBg: 'bg-amber-950/50 text-amber-200 border-amber-500/30',
      stripeEven: 'bg-amber-950/15',
      stripeOdd: 'bg-slate-950/60',
      schemaPill: 'bg-amber-500/15 border-amber-400/35 text-amber-200',
    },
  ];

  const theme = tablePalettes[bIdx % tablePalettes.length];

  return (
    <div
      key={bIdx}
      className={`rounded-2xl bg-slate-900/85 border ${theme.cardBorder} overflow-hidden shadow-lg`}
    >
      {/* Цветная шапка каждой таблицы */}
      <div
        className={`px-5 py-4 border-b border-slate-800/80 flex items-center gap-2.5 ${theme.headerBg}`}
      >
        <span
          className={`font-mono-num text-xs font-bold px-2.5 py-0.5 rounded-md border shrink-0 ${theme.badgeBg}`}
        >
          Таблица {bIdx + 1}
        </span>
        <Layers className="w-4 h-4 text-slate-300 shrink-0" />
        <h3 className="font-display text-base sm:text-lg font-bold text-white">
          {block.subtitle}
        </h3>
      </div>

      <div className="p-5 sm:p-6 space-y-4">
        {block.diagramType && (
          <DiagramIllustration type={block.diagramType} />
        )}

        <div className="overflow-x-auto rounded-xl border border-slate-800/90">
          <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
            <thead>
              <tr
                className={`border-b uppercase text-[10px] tracking-wider ${theme.theadBg}`}
              >
                <th className="py-3 px-4 font-bold w-1/3">
                  Правило / Условие
                </th>
                <th className="py-3 px-4 font-bold w-1/4">
                  Схема / Маркеры
                </th>
                <th className="py-3 px-4 font-bold">
                  Примеры и исключения
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {block.rows.map((row, rIdx) => {
                const isPureExceptionRow =
                  /исключен|никогда не|не ставится|без запят/i.test(
                    row.condition
                  ) && !/ставится/i.test(row.condition);

                const rowBg = isPureExceptionRow
                  ? 'bg-amber-950/20 hover:bg-amber-950/30 border-l-4 border-l-amber-400/80'
                  : rIdx % 2 === 0
                  ? `${theme.stripeEven} hover:bg-slate-900/75 border-l-4 border-l-transparent`
                  : `${theme.stripeOdd} hover:bg-slate-900/75 border-l-4 border-l-transparent`;

                return (
                  <tr
                    key={rIdx}
                    className={`transition-colors align-top ${rowBg}`}
                  >
                    <td className="py-3.5 px-4 font-semibold text-slate-100 leading-relaxed space-y-1.5">
                      <div>{row.condition}</div>
                      {isPureExceptionRow && (
                        <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-200">
                          Особый случай
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {row.schema ? (
                        <span
                          className={`inline-block font-mono text-[11px] px-2.5 py-1.5 rounded-lg border leading-snug ${
                            isPureExceptionRow
                              ? 'bg-amber-500/15 border-amber-400/35 text-amber-200'
                              : theme.schemaPill
                          }`}
                        >
                          {row.schema}
                        </span>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 space-y-2">
                      {row.examples.map((ex, eIdx) => {
                        // Если пример формата "ОШИБКА: ... -> ПРАВИЛЬНО: ...", делим на 2 цветных блока
                       if (ex.includes('->')) {
  const pairs = ex
    .split('|')
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div key={eIdx} className="space-y-2">
      {pairs.map((pair, pIdx) => {
        const arrowIdx = pair.indexOf('->');
        if (arrowIdx === -1) {
          return (
            <div
              key={pIdx}
              className="rounded-lg px-3 py-2 leading-relaxed border bg-emerald-950/30 border-emerald-500/25 text-slate-100 flex items-start gap-2"
            >
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 shrink-0 mt-0.5">
                ✓
              </span>
              <span>{pair}</span>
            </div>
          );
        }

        const badPart = pair.slice(0, arrowIdx).trim();
        const goodPart = pair.slice(arrowIdx + 2).trim();

        return (
          <div
            key={pIdx}
            className="rounded-lg border border-slate-800 overflow-hidden text-xs"
          >
            <div className="bg-rose-500/15 px-3 py-1.5 text-rose-200 flex items-start gap-2 border-b border-rose-500/20">
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/30 text-rose-200 shrink-0 mt-0.5">
                ✕
              </span>
              <span>{badPart}</span>
            </div>
            <div className="bg-emerald-500/15 px-3 py-1.5 text-emerald-100 flex items-start gap-2">
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/30 text-emerald-200 shrink-0 mt-0.5">
                ✓
              </span>
              <span>{goodPart}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

                        const isExceptionExample =
  /^(НО\s*[:(]|ИСКЛ\.?\s*[:(]|БЕЗ запятой\s*:)/i.test(ex.trim()) ||
  /\b(ИСКЛ\.|исключения:)/i.test(ex);


                        return (
                          <div
                            key={eIdx}
                            className={`rounded-lg px-3 py-2 leading-relaxed border flex items-start gap-2 ${
                              isExceptionExample
                                ? 'bg-amber-500/12 border-amber-400/35 text-amber-100'
                                : 'bg-emerald-950/30 border-emerald-500/25 text-slate-100'
                            }`}
                          >
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 mt-0.5 ${
                                isExceptionExample
                                  ? 'bg-amber-500/25 text-amber-200'
                                  : 'bg-emerald-500/20 text-emerald-300'
                              }`}
                            >
                              {isExceptionExample ? '!' : '✓'}
                            </span>
                            <span>{ex}</span>
                          </div>
                        );
                      })}
                      {row.note && (
                        <div className="rounded-lg bg-amber-500/10 border border-amber-400/30 px-3 py-2 text-amber-100 text-xs flex items-start gap-2">
                          <span className="shrink-0">💡</span>
                          <span>{row.note}</span>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
})}


          {/* Ловушка ФИПИ */}
          {activeTopic.trapWarning && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-amber-300">Ловушка на экзамене</div>
                <p className="text-[11px] sm:text-xs text-amber-100/90 mt-1">
                  {activeTopic.trapWarning}
                </p>
              </div>
            </div>
          )}

          {/* Навигация между разделами */}
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800">
            {prevTopic ? (
              <button
                type="button"
                onClick={() => setSelectedTopicId(prevTopic.id)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-violet-500/50 text-xs font-medium text-slate-200 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>
                  {prevTopic.number}. {prevTopic.shortTitle}
                </span>
              </button>
            ) : (
              <span />
            )}
            {nextTopic && (
              <button
                type="button"
                onClick={() => setSelectedTopicId(nextTopic.id)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-violet-500/50 text-xs font-medium text-slate-200 cursor-pointer ml-auto"
              >
                <span>
                  {nextTopic.number}. {nextTopic.shortTitle}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
