import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookMarked,
  CheckCheck,
  CheckCircle2,
  Dumbbell,
  Pin,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { MentorCharacter, pickRandomQuote } from '../data/petsData';
import {
  RULE_CATEGORIES,
  RULES_KNOWLEDGE_BASE,
  RuleCategory,
  RuleKnowledgeEntry,
  findMatchingRule,
} from '../data/rulesKnowledgeBase';
import { MentorAvatar } from './MentorAvatar';
import { AI_PROXY_ENDPOINT } from '../services/aiGrader';

interface MentorRuleChatProps {
  activeMentor: MentorCharacter | null;
}

type ChatBubbleKind =
  | { kind: 'welcome' }
  | { kind: 'rule_summary'; rule: RuleKnowledgeEntry; introLine: string }
  | { kind: 'rule_examples'; rule: RuleKnowledgeEntry }
  | { kind: 'rule_exceptions'; rule: RuleKnowledgeEntry }
  | { kind: 'practice_question'; rule: RuleKnowledgeEntry; questionIndex: number }
  | {
      kind: 'practice_feedback';
      rule: RuleKnowledgeEntry;
      questionIndex: number;
      isCorrect: boolean;
      chosenOption: string;
      mentorLine: string;
      explanation: string;
      hasNext: boolean;
    }
  | { kind: 'topics_directory' }
  | { kind: 'not_found'; query: string };

interface ChatMessage {
  id: string;
  sender: 'student' | 'mentor';
  text?: string;
  payload?: ChatBubbleKind;
  time: string;
}

const DEFAULT_GUIDE_NAME = 'Справочник ФИПИ';
const DEFAULT_GUIDE_INTROS = [
  'Запрос принят. Вот точный алгоритм правила из базы ФИПИ:',
  'Разберём это правило чётко и по шагам:',
];

const TELEGRAM_DOODLE_SVG = encodeURIComponent(
  `<svg xmlns="http://w3.org" width="140" height="140" viewBox="0 0 140 140" fill="none">
    <g stroke="rgba(255,255,255,0.038)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 24l8-4-2 9-6-5z"/>
      <circle cx="72" cy="26" r="6"/>
      <path d="M112 18c4 0 7 3 7 7s-3 7-7 7-7-3-7-7"/>
      <path d="M24 76h14M31 69v14"/>
      <path d="M68 72l10-8 6 12-16-4z"/>
      <path d="M108 78c6-8 14-8 20 0"/>
      <path d="M22 118c4-5 10-5 14 0"/>
      <rect x="64" y="108" width="12" height="12" rx="3" transform="rotate(15 70 114)"/>
      <path d="M114 112l8 8m0-8l-8 8"/>
    </g>
  </svg>`
);

function formatNowTime(): string {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

function inferRuleCategory(entry: RuleKnowledgeEntry): RuleCategory {
  if (entry.category) return entry.category;
  const id = entry.id.toLowerCase();
  const title = entry.topicTitle.toLowerCase();
  if (id.includes('fipi-') || title.includes('задание 1')) {
    return 'Работа с текстом';
  }
  if (
    id.includes('comma') ||
    id.includes('punct') ||
    title.includes('запят') ||
    title.includes('пунктуац') ||
    title.includes('тире') ||
    title.includes('двоеточ')
  ) {
    return 'Пунктуация';
  }
  if (
    id.includes('orthoep') ||
    id.includes('paronym') ||
    id.includes('norm') ||
    title.includes('ударен') ||
    title.includes('пароним') ||
    title.includes('речев')
  ) {
    return 'Культура речи';
  }
  return 'Орфография';
}

export const MentorRuleChat: React.FC<MentorRuleChatProps> = ({ activeMentor }) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-1',
      sender: 'mentor',
      payload: { kind: 'welcome' },
      time: formatNowTime(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<RuleCategory | null>(null);
  const [answeredPracticeKeys, setAnsweredPracticeKeys] = useState<
    Record<string, number>
  >({});

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const mentorName = activeMentor?.name ?? DEFAULT_GUIDE_NAME;
  const mentorAccentText = activeMentor?.accentText ?? 'text-cyan-300';

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

    const filteredByCategory = useMemo(() => {
    if (!selectedCategory) return [];
    return RULES_KNOWLEDGE_BASE.filter(
      (r) => inferRuleCategory(r) === selectedCategory
    );
  }, [selectedCategory]);

  const filteredQuickTopics = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    const base = selectedCategory
      ? filteredByCategory
      : q
      ? RULES_KNOWLEDGE_BASE
      : [];
    if (!q) return base;
    return base.filter(
      (r) =>
        r.topicTitle.toLowerCase().includes(q) ||
        r.keywords.some((kw) => kw.toLowerCase().includes(q))
    );
  }, [selectedCategory, filteredByCategory, searchFilter]);

  const scheduleMentorReply = (payload: ChatBubbleKind) => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }
    setIsTyping(true);
    typingTimerRef.current = window.setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}-${Math.random()}`,
          sender: 'mentor',
          payload,
          time: formatNowTime(),
        },
      ]);
    }, 450);
  };

  const handleSendQuery = async (
    rawText: string,
    preferLocalCatalog = false
  ) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    setMessages((prev) => [
      ...prev,
      {
        id: `s-${Date.now()}-${Math.random()}`,
        sender: 'student',
        text: trimmed,
        time: formatNowTime(),
      },
    ]);
    setInputValue('');

    // 1. Если ученик выбрал тему из оглавления — сразу открываем интерактивную карточку базы
    if (preferLocalCatalog) {
      const matchedRule = findMatchingRule(trimmed);
      if (matchedRule) {
        const introLine = activeMentor
          ? pickRandomQuote(activeMentor.chatIntroQuotes)
          : pickRandomQuote(DEFAULT_GUIDE_INTROS);
        scheduleMentorReply({
          kind: 'rule_summary',
          rule: matchedRule,
          introLine,
        });
        return;
      }
    }

    // 2. Свободный вопрос ученика -> отправляем в YandexGPT Lite от лица выбранного наставника
    const endpoint = AI_PROXY_ENDPOINT.trim();
    if (endpoint) {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
      setIsTyping(true);
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'ask_rule',
            question: trimmed,
            mentorName: activeMentor?.name ?? DEFAULT_GUIDE_NAME,
            mentorStyle: activeMentor?.role ?? 'харизматичный репетитор по русскому языку',
          }),
        });
        const data = (await response.json()) as {
          reply?: string;
          error?: string;
        };
        setIsTyping(false);

        if (response.ok && data.reply) {
          setMessages((prev) => [
            ...prev,
            {
              id: `m-${Date.now()}-${Math.random()}`,
              sender: 'mentor',
              text: data.reply,
              time: formatNowTime(),
            },
          ]);
          return;
        }
      } catch {
        setIsTyping(false);
      }
    }

    // 3. Запасной вариант (если нет сети или функция недоступна) — локальный поиск по базе
    const matchedRule = findMatchingRule(trimmed);
    if (matchedRule) {
      const introLine = activeMentor
        ? pickRandomQuote(activeMentor.chatIntroQuotes)
        : pickRandomQuote(DEFAULT_GUIDE_INTROS);
      scheduleMentorReply({
        kind: 'rule_summary',
        rule: matchedRule,
        introLine,
      });
    } else {
      scheduleMentorReply({
        kind: 'not_found',
        query: trimmed,
      });
    }
  };

  const handleInlineAction = (
    action: 'exceptions' | 'examples' | 'practice' | 'all_topics',
    rule?: RuleKnowledgeEntry
  ) => {
    const label =
      action === 'exceptions'
        ? `Покажи исключения: ${rule?.topicTitle ?? ''}`
        : action === 'examples'
        ? `Покажи примеры: ${rule?.topicTitle ?? ''}`
        : action === 'practice'
        ? `Хочу потренироваться: ${rule?.topicTitle ?? ''}`
        : 'Покажи все темы справочника';

    setMessages((prev) => [
      ...prev,
      {
        id: `s-${Date.now()}-${Math.random()}`,
        sender: 'student',
        text: label,
        time: formatNowTime(),
      },
    ]);

    if (action === 'all_topics') {
      scheduleMentorReply({ kind: 'topics_directory' });
      return;
    }

    if (action === 'examples' && rule) {
      scheduleMentorReply({ kind: 'rule_examples', rule });
      return;
    }

    if (action === 'exceptions' && rule) {
      scheduleMentorReply({ kind: 'rule_exceptions', rule });
      return;
    }

    if (action === 'practice' && rule && rule.practiceQuestions?.length) {
      scheduleMentorReply({
        kind: 'practice_question',
        rule,
        questionIndex: 0,
      });
    }
  };

  const handleAnswerPractice = (
    msgId: string,
    rule: RuleKnowledgeEntry,
    questionIndex: number,
    optionIndex: number
  ) => {
    const practiceList = rule.practiceQuestions ?? [];
    const pq = practiceList[questionIndex];
    if (!pq) return;

    const answerKey = `${msgId}-${rule.id}-${questionIndex}`;
    if (answeredPracticeKeys[answerKey] !== undefined) return;

    setAnsweredPracticeKeys((prev) => ({
      ...prev,
      [answerKey]: optionIndex,
    }));

    const isCorrect = optionIndex === pq.correctIndex;
    const chosenOption = pq.options[optionIndex] ?? '';
    const hasNext = questionIndex + 1 < practiceList.length;

    const mentorLine = isCorrect
      ? activeMentor
        ? pickRandomQuote(activeMentor.comboQuotes)
        : 'Верно! Отличное владение правилом.'
      : activeMentor
      ? pickRandomQuote(activeMentor.mistakeQuotes)
      : 'Здесь ловушка! Давай разберём правильный вариант.';

    setMessages((prev) => [
      ...prev,
      {
        id: `s-${Date.now()}-${Math.random()}`,
        sender: 'student',
        text: `${optionIndex + 1}) ${chosenOption}`,
        time: formatNowTime(),
      },
    ]);

    scheduleMentorReply({
      kind: 'practice_feedback',
      rule,
      questionIndex,
      isCorrect,
      chosenOption,
      mentorLine,
      explanation: pq.explanation,
      hasNext,
    });
  };

  const handlePinnedClick = () => {
    setMessages((prev) => [
      ...prev,
      {
        id: `s-${Date.now()}-${Math.random()}`,
        sender: 'student',
        text: 'Доступные правила в базе',
        time: formatNowTime(),
      },
    ]);
    scheduleMentorReply({ kind: 'topics_directory' });
  };

  const handleResetChat = () => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }
    setIsTyping(false);
    setSearchFilter('');
    setShowSearchBar(false);
    setAnsweredPracticeKeys({});
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'mentor',
        payload: { kind: 'welcome' },
        time: formatNowTime(),
      },
    ]);
  };

  const renderMentorAvatar = () => {
    if (activeMentor) {
      return (
        <MentorAvatar
          mentor={activeMentor}
          size="xs"
          ringTone="violet"
          className="w-9 h-9"
        />
      );
    }
    return (
      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500/25 to-violet-500/25 border border-cyan-400/40 flex items-center justify-center text-xs font-display font-bold text-cyan-200 shrink-0">
        СФ
      </div>
    );
  };

  const renderRuleRichText = (raw: string) => {
    const blocks = raw.split(/\n(?=TABLE:\s*\n)/i);
    return (
      <div className="space-y-2.5">
        {blocks.map((block, bIdx) => {
          const trimmed = block.trim();
          if (!trimmed) return null;

          if (trimmed.toUpperCase().startsWith('TABLE:')) {
            const lines = trimmed
              .replace(/^TABLE:\s*/i, '')
              .split('\n')
              .map((l) => l.trim())
              .filter(Boolean);

            const tableLines: string[] = [];
            const trailingLines: string[] = [];
            for (const line of lines) {
              if (line.includes('|') && trailingLines.length === 0) {
                tableLines.push(line);
              } else {
                trailingLines.push(line);
              }
            }

            const headers = (tableLines[0] || '')
              .split('|')
              .map((h) => h.trim());
            const rows = tableLines
              .slice(1)
              .map((r) => r.split('|').map((c) => c.trim()));

                       return (
              <React.Fragment key={`blk-${bIdx}`}>
                <div className="w-full overflow-x-auto rounded-xl border border-slate-700/80 bg-[#090E17]/90">
                  <table className="w-full border-collapse text-left text-xs sm:text-[13px]">
                    <thead>
                      <tr className="bg-cyan-500/15 border-b border-slate-700">
                        {headers.map((h, i) => (
                          <th
                            key={i}
                            className="px-2 py-2 font-display font-bold uppercase tracking-wide text-cyan-200 border-r last:border-r-0 border-slate-700/70 break-words"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {rows.map((cells, rIdx) => (
                        <tr
                          key={rIdx}
                          className="hover:bg-slate-800/35 transition-colors"
                        >
                          {cells.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="px-2 py-1.5 text-slate-200 border-r last:border-r-0 border-slate-800/80 align-top leading-snug break-words"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {trailingLines.length > 0 && (
                  <p className="text-sm sm:text-[15px] text-slate-200 leading-relaxed whitespace-pre-line">
                    {trailingLines.join('\n')}
                  </p>
                )}
              </React.Fragment>
            );
          }

          return (
            <p
              key={`blk-${bIdx}`}
             className="text-sm sm:text-[15px] text-slate-200 leading-relaxed whitespace-pre-line"
            >
              {trimmed}
            </p>
          );
        })}
      </div>
    );
  };

  const renderMentorBubbleContent = (msgId: string, payload: ChatBubbleKind) => {
    if (payload.kind === 'welcome') {
      const greeting = activeMentor
        ? pickRandomQuote(activeMentor.chatIntroQuotes)
        : 'Добро пожаловать в быстрый справочник правил русского языка!';
      return (
        <div className="space-y-2">
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {greeting}
          </p>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Выберите раздел ниже или напишите название правила (например:{' '}
            <span className="text-cyan-300 font-medium">«причастия»</span>,{' '}
            <span className="text-cyan-300 font-medium">«местоимения»</span>,{' '}
            <span className="text-cyan-300 font-medium">«союзы»</span>) — я сразу выдам шпаргалку, примеры, исключения и мини-практику.
          </p>
        </div>
      );
    }

    if (payload.kind === 'rule_summary') {
      return (
        <div className="space-y-2.5">
          <p className="text-xs text-slate-300 italic leading-relaxed">
            «{payload.introLine}»
          </p>
          <div className="p-2.5 rounded-xl bg-[#0E1621]/75 border border-slate-700/50 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-display font-semibold text-white">
                <BookMarked className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>{payload.rule.topicTitle}</span>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/30 text-[10px] font-semibold text-cyan-200 shrink-0">
                {inferRuleCategory(payload.rule)}
              </span>
            </div>
            {renderRuleRichText(payload.rule.summary)}
          </div>
        </div>
      );
    }

    if (payload.kind === 'rule_examples') {
      const examples = payload.rule.examples ?? [];
      return (
        <div className="space-y-2">
          <div className="text-xs sm:text-sm font-display font-semibold text-emerald-300">
            Примеры разбора: {payload.rule.topicTitle}
          </div>
          {examples.length > 0 ? (
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
              {examples.map((ex, idx) => (
                <li
                  key={idx}
                  className="p-2 rounded-lg bg-[#0E1621]/75 border border-slate-700/45 flex items-start gap-2"
                >
                  <span className="text-emerald-400 font-mono-num font-bold text-xs mt-0.5">
                    {idx + 1}.
                  </span>
                  <span>{ex}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Подробные примеры приведены прямо в таблице правила выше.
            </p>
          )}
        </div>
      );
    }

    if (payload.kind === 'rule_exceptions') {
      return (
        <div className="space-y-1.5">
          <div className="text-xs sm:text-sm font-display font-semibold text-amber-300">
            Исключения и ловушки: {payload.rule.topicTitle}
          </div>
          {renderRuleRichText(
            payload.rule.exceptions ||
              'Для этого правила строгих словарных исключений нет — действуйте по основному алгоритму.'
          )}
        </div>
      );
    }

    if (payload.kind === 'practice_question') {
      const practiceList = payload.rule.practiceQuestions ?? [];
      const pq = practiceList[payload.questionIndex];
      if (!pq) return null;

      const answerKey = `${msgId}-${payload.rule.id}-${payload.questionIndex}`;
      const chosenIndex = answeredPracticeKeys[answerKey];
      const isAnswered = chosenIndex !== undefined;

       return (
    <div className="w-full max-w-none">
      <div className="flex flex-col h-[calc(100vh-6rem)] lg:h-[calc(100vh-3.5rem)] min-h-[620px] rounded-2xl overflow-hidden border border-slate-800/90 shadow-2xl bg-[#0E1621]">
            <span className="inline-flex items-center gap-1">
              <Dumbbell className="w-3.5 h-3.5" />
              Мини-практика · Вопрос {payload.questionIndex + 1} из{' '}
              {practiceList.length}
            </span>
            <span className="text-[11px] text-slate-400 truncate max-w-[160px]">
              {payload.rule.topicTitle}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-white font-medium leading-relaxed">
            {pq.prompt}
          </p>

          <div className="space-y-1.5">
            {pq.options.map((opt, idx) => {
              const isChosen = chosenIndex === idx;
              const isRight = idx === pq.correctIndex;
              let btnStyle =
                'bg-[#0E1621]/85 hover:bg-slate-800 border-slate-700/70 text-slate-200 cursor-pointer';
              if (isAnswered) {
                if (isRight) {
                  btnStyle =
                    'bg-emerald-500/20 border-emerald-500/70 text-emerald-100 cursor-default';
                } else if (isChosen) {
                  btnStyle =
                    'bg-rose-500/20 border-rose-500/70 text-rose-200 cursor-default';
                } else {
                  btnStyle =
                    'bg-[#0E1621]/45 border-slate-800 text-slate-500 cursor-default';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() =>
                    handleAnswerPractice(
                      msgId,
                      payload.rule,
                      payload.questionIndex,
                      idx
                    )
                  }
                  className={`w-full px-3 py-2 rounded-xl border text-left text-xs sm:text-sm transition-all flex items-center justify-between gap-2 ${btnStyle}`}
                >
                  <span>
                    <strong className="font-mono-num mr-1.5 opacity-75">
                      {idx + 1})
                    </strong>
                    {opt}
                  </span>
                  {isAnswered && isRight && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                  {isAnswered && isChosen && !isRight && (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (payload.kind === 'practice_feedback') {
      return (
        <div className="space-y-2">
          <div
            className={`text-xs sm:text-sm font-display font-semibold flex items-center gap-1.5 ${
              payload.isCorrect ? 'text-emerald-300' : 'text-amber-300'
            }`}
          >
            {payload.isCorrect ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{payload.mentorLine}</span>
          </div>

          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed bg-[#0E1621]/75 p-2.5 rounded-xl border border-slate-700/50">
            {payload.explanation}
          </p>

          {payload.hasNext && (
            <button
              type="button"
              onClick={() =>
                scheduleMentorReply({
                  kind: 'practice_question',
                  rule: payload.rule,
                  questionIndex: payload.questionIndex + 1,
                })
              }
              className="px-3 py-1.5 rounded-xl bg-violet-600/30 hover:bg-violet-600/45 border border-violet-400/50 text-xs font-semibold text-violet-100 cursor-pointer transition-colors"
            >
              Следующий вопрос ({payload.questionIndex + 2} из{' '}
              {payload.rule.practiceQuestions?.length ?? 2}) →
            </button>
          )}
        </div>
      );
    }

    if (payload.kind === 'topics_directory') {
      return (
        <div className="space-y-2">
          <div className="text-xs sm:text-sm font-display font-semibold text-white">
            Справочник правил ФИПИ ({RULES_KNOWLEDGE_BASE.length} тем):
          </div>
          <p className="text-xs text-slate-300">
            Переключайте разделы и выбирайте нужную тему:
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
          По запросу «{payload.query}» точного правила в моей локальной базе пока нет.
          Выберите раздел ниже или откройте готовую тему справочника:
        </p>
      </div>
    );
  };

  return (
    <div className="w-full max-w-none">
          <div className="flex flex-col h-[calc(100vh-6.25rem)] lg:h-[calc(100vh-2rem)] min-h-[540px] rounded-2xl overflow-hidden border border-slate-800/90 shadow-2xl bg-[#0E1621]">
        <header className="px-4 py-3 bg-[#17212B] border-b border-slate-800/90 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {renderMentorAvatar()}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="font-display text-sm sm:text-base font-semibold text-white truncate">
                  {mentorName}
                </h1>
                <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 text-[10px] font-medium text-cyan-300 shrink-0">
                  справочник
                </span>
              </div>
              <div className="text-xs leading-tight mt-0.5">
                {isTyping ? (
                  <span className="text-cyan-400">печатает...</span>
                ) : (
                  <span className="text-slate-400">в сети</span>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowSearchBar((prev) => !prev);
              if (showSearchBar) setSearchFilter('');
            }}
            aria-label="Поиск по темам"
            title="Фильтр тем"
            className={`p-2 rounded-lg border transition-colors cursor-pointer ${
              showSearchBar
                ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                : 'bg-[#242F3D]/80 border-slate-700/60 text-slate-300 hover:text-white'
            }`}
          >
            <Search className="w-4 h-4" />
          </button>
        </header>

        <div className="px-4 py-2 bg-[#0E1621] border-b border-slate-800/70 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-400 min-w-0">
            <Pin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="truncate">Закреплённое сообщение</span>
          </div>
          <button
            type="button"
            onClick={handlePinnedClick}
            className="text-xs font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer truncate"
            title="Показать все темы справочника"
          >
            Доступные правила в базе ({RULES_KNOWLEDGE_BASE.length} тем по 4 разделам)
          </button>
        </div>

        {showSearchBar && (
          <div className="px-3 py-2 bg-[#17212B] border-b border-slate-800/70 flex items-center gap-2 shrink-0">
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Фильтр быстрых тем (например: местоимения, причастия, союзы)..."
              className="flex-1 bg-transparent text-xs text-white placeholder:text-slate-400 focus:outline-none"
            />
            {searchFilter && (
              <button
                type="button"
                onClick={() => setSearchFilter('')}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        <div
          className="flex-1 overflow-y-auto px-3 sm:px-5 py-4 space-y-3"
          style={{
            backgroundImage: `url("data:image/svg+xml,${TELEGRAM_DOODLE_SVG}")`,
            backgroundRepeat: 'repeat',
          }}
        >
          {messages.map((msg) => {
            if (msg.sender === 'student') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[85%] px-3.5 py-2 rounded-2xl bg-cyan-600/30 border border-cyan-500/40 text-white text-xs sm:text-sm leading-relaxed">
                    <div>{msg.text}</div>
                    <div className="text-[10px] text-slate-400 mt-1 text-right">
                      {msg.time}
                    </div>
                  </div>
                </div>
              );
            }
                      if (!msg.payload) {
              return (
                <div key={msg.id} className="flex items-start gap-2">
                  {renderMentorAvatar()}
                  <div className="w-full flex-1 min-w-0">
                    <div
                      className={`text-xs font-display font-semibold mb-1 ${mentorAccentText}`}
                    >
                      {mentorName}
                    </div>
                    <div className="px-3.5 py-2.5 rounded-2xl bg-[#17212B] border border-cyan-500/30 text-slate-100 text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                      <div>{msg.text}</div>
                      <div className="text-[10px] text-slate-500 mt-1.5 text-right">
                        {msg.time}
                      </div>
                    </div>
                  </div>
                </div>
              );
            }
            const payload = msg.payload;
            const ruleForActions =
              payload.kind === 'rule_summary' ||
              payload.kind === 'rule_examples' ||
              payload.kind === 'rule_exceptions'
                ? payload.rule
                : null;
            const hasPractice = Boolean(
              ruleForActions?.practiceQuestions &&
                ruleForActions.practiceQuestions.length > 0
            );
            const showDirectoryButtons =
              payload.kind === 'welcome' ||
              payload.kind === 'topics_directory' ||
              payload.kind === 'not_found';

            return (
              <div key={msg.id} className="flex items-start gap-2">
                {renderMentorAvatar()}
               <div className="w-full flex-1 min-w-0">
                  <div
                    className={`text-xs font-display font-semibold mb-1 ${mentorAccentText}`}
                  >
                    {mentorName}
                  </div>
                  <div className="px-3.5 py-2 rounded-2xl bg-[#17212B] border border-slate-700/50 text-slate-200">
                    {renderMentorBubbleContent(msg.id, payload)}

                    <div className="text-[10px] text-slate-500 mt-2 text-right">
                      {msg.time}
                    </div>

                    {ruleForActions && (
                      <div
                        className={`grid gap-1.5 mt-2 ${
                          hasPractice ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            handleInlineAction('examples', ruleForActions)
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-xs font-medium text-emerald-200 transition-colors cursor-pointer truncate"
                        >
                          Примеры
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleInlineAction('exceptions', ruleForActions)
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-xs font-medium text-amber-200 transition-colors cursor-pointer truncate"
                        >
                          Исключения
                        </button>
                        {hasPractice && (
                          <button
                            type="button"
                            onClick={() =>
                              handleInlineAction('practice', ruleForActions)
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-violet-500/20 hover:bg-violet-500/35 border border-violet-400/50 text-xs font-semibold text-violet-100 transition-colors cursor-pointer truncate"
                          >
                            Практика ({ruleForActions.practiceQuestions?.length})
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleInlineAction('all_topics')}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-700/60 hover:bg-slate-600/75 border border-slate-600/40 text-xs font-medium text-slate-100 transition-colors cursor-pointer truncate"
                        >
                          Все темы
                        </button>
                      </div>
                    )}

                                        {showDirectoryButtons && (
                      <div className="mt-3 space-y-2">
                        <div className="flex flex-wrap gap-1.5">
                          {RULE_CATEGORIES.map((cat) => {
                            const count = RULES_KNOWLEDGE_BASE.filter(
                              (r) => inferRuleCategory(r) === cat
                            ).length;
                            const isActive = selectedCategory === cat;
                            return (
                              <button
                                key={`tab-${msg.id}-${cat}`}
                                type="button"
                                onClick={() =>
                                  setSelectedCategory((prev) =>
                                    prev === cat ? null : cat
                                  )
                                }
                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                                  isActive
                                    ? 'bg-cyan-500/25 border-cyan-400 text-white'
                                    : 'bg-slate-800/85 border-slate-700 text-slate-200 hover:border-cyan-500/50 hover:text-white'
                                }`}
                              >
                                {cat} ({count})
                              </button>
                            );
                          })}
                        </div>
                                              {selectedCategory && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {filteredByCategory.map((entry) => (
                              <button
                                key={`inline-${msg.id}-${entry.id}`}
                                type="button"
                                onClick={() => handleSendQuery(entry.topicTitle, true)}
                                className="inline-flex items-center px-3.5 py-2 rounded-xl bg-slate-700/65 hover:bg-slate-600/85 border border-slate-600/50 hover:border-cyan-400/50 text-xs sm:text-[13px] font-medium text-cyan-100 hover:text-white transition-colors cursor-pointer text-left"
                              >
                                {entry.topicTitle}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {isTyping && (
            <div className="flex items-start gap-2">
              {renderMentorAvatar()}
              <div className="px-3.5 py-2 rounded-2xl bg-[#17212B] border border-slate-700/50">
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-pulse" />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-pulse"
                    style={{ animationDelay: '0.15s' }}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-pulse"
                    style={{ animationDelay: '0.3s' }}
                  />
                </div>
              </div>
            </div>
          )}
          <div ref={scrollEndRef} />
        </div>

                {(selectedCategory || searchFilter.trim()) && (
          <div className="px-3 py-2 bg-[#17212B] border-t border-slate-800/70 flex items-center gap-1.5 overflow-x-auto shrink-0">
            {filteredQuickTopics.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => handleSendQuery(topic.topicTitle, true)}
                className="px-2.5 py-1 rounded-full bg-[#242F3D] hover:bg-[#2B394A] border border-slate-700/70 text-[11px] font-medium text-slate-200 hover:text-white whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {topic.topicTitle}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendQuery(inputValue);
            inputRef.current?.focus();
          }}
          className="px-3 py-2.5 bg-[#17212B] border-t border-slate-800/70 flex items-center gap-2 shrink-0"
        >
          <button
            type="button"
            onClick={handleResetChat}
            aria-label="Сбросить чат"
            title="Сбросить чат"
            className="p-2 rounded-full bg-[#242F3D] hover:bg-[#2B394A] border border-slate-700/60 text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Сообщение..."
            className="flex-1 bg-[#242F3D] border border-slate-700/60 focus:border-cyan-500/70 rounded-full px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            aria-label="Отправить сообщение"
            title="Отправить"
            className="p-2.5 rounded-full bg-cyan-600/30 hover:bg-cyan-600/50 border border-cyan-500/50 text-cyan-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

