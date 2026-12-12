import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Search, X, BookOpen, Eye, EyeOff, Sparkles, FileText } from 'lucide-react';

export interface SearchableTask {
  id: string;
  type?: string;
  difficulty?: string;
  kimTaskNumber?: number;
  topicTag?: string;
  subtopic?: string;
  prompt?: string;
  markupText?: string;
  sentenceTemplate?: string;
  sentence?: string;
  contextText?: string;
  textWithMarks?: string;
  passage?: string;
  options?: string[];
  correct?: number[];
  correctAnswer?: number[];
  displayAnswer?: string;
  answers?: string[];
  expectedDigits?: string;
  answer?: string | string[];
  leftItems?: { key: string; text: string }[];
  rightItems?: { number: number; text: string }[];
  correctMapping?: Record<string, number | string>;
  rows?: {
    rowNumber: number;
    words: { template: string; expectedLetter: string }[];
  }[];
  correctRows?: number[];
  words?: string[];
  correctOrder?: string[];
  ruleTitle?: string;
  ruleExplanation?: string;
  hint?: string;
  [key: string]: any;
}

interface HeaderTaskSearchProps {
  tasks: SearchableTask[];
}

const normalize = (str: string): string =>
  str.toLowerCase().replace(/ё/g, 'е').trim();

const cleanTextForIndex = (text: string): string =>
  text
    .replace(/\{\{\(\d+\):([^}]+)\}\}/g, '$1')
    .replace(/\*\*/g, '');

const renderBoldMarkdown = (text: string) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="text-amber-300 font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
};

export const HeaderTaskSearch: React.FC<HeaderTaskSearchProps> = ({ tasks }) => {
  const [query, setQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<SearchableTask | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isContextExpanded, setIsContextExpanded] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const indexedTasks = useMemo(() => {
    return tasks.map((task) => {
      const rowsWords =
        task.rows
          ?.flatMap((r) =>
            r.words?.map((w) => (w.template || '').replace('..', w.expectedLetter || ''))
          )
          .join(' ') || '';

      const rawJoined = [
        task.id,
        task.topicTag,
        task.subtopic,
        task.prompt,
        task.markupText,
        task.sentenceTemplate,
        task.sentence,
        task.contextText,
        task.textWithMarks,
        task.passage,
        rowsWords,
        task.words?.join(' '),
        task.ruleTitle,
        task.ruleExplanation,
        task.hint,
        JSON.stringify(task),
      ]
        .filter(Boolean)
        .join(' ');

      const cleanedText = cleanTextForIndex(rawJoined);

      const rawPreview =
        task.markupText ||
        task.sentenceTemplate ||
        task.sentence ||
        (task.words ? task.words.join(', ') : '') ||
        (task.rows?.[0]?.words
          ? `1) ${task.rows[0].words.map((w) => w.template || '').join(', ')}`
          : '') ||
        (task.rightItems?.[0]?.text ? `1) ${task.rightItems[0].text}` : '') ||
        (task.options?.[0] ? task.options[0] : '') ||
        task.passage ||
        task.contextText ||
        task.textWithMarks ||
        task.prompt ||
        '';

      const cleanPreview = rawPreview
        .replace(/\{\{\((\d+)\):[^}]+\}\}/g, '($1)_')
        .replace(/\*\*/g, '')
        .slice(0, 105);

      return {
        task,
        searchBlob: normalize(cleanedText),
        cleanPreview,
      };
    });
  }, [tasks]);

  const results = useMemo(() => {
    const q = normalize(query);
    if (q.length < 2) return [];
    const tokens = q.split(/\s+/).filter(Boolean);

    return indexedTasks
      .filter((item) => tokens.every((token) => item.searchBlob.includes(token)))
      .slice(0, 15);
  }, [query, indexedTasks]);

  const handleOpenTask = (task: SearchableTask) => {
    setSelectedTask(task);
    setShowAnswer(false);
    setIsContextExpanded(false);
    setIsDropdownOpen(false);
  };

  const getCorrectIndices = (task: SearchableTask): number[] | undefined => {
    if (Array.isArray(task.correctAnswer)) return task.correctAnswer;
    if (Array.isArray(task.correct)) return task.correct;
    return undefined;
  };

  const getFormattedAnswer = (task: SearchableTask): string | null => {
    if (Array.isArray(task.correctOrder) && task.correctOrder.length > 0) {
      return task.correctOrder.join(' → ');
    }
    if (task.displayAnswer) return task.displayAnswer;
    if (Array.isArray(task.answers) && task.answers.length > 0) {
      return task.answers.join(' / ');
    }
    if (Array.isArray(task.correctRows)) {
      return task.correctRows.join('');
    }
    const indices = getCorrectIndices(task);
    if (indices) {
      return indices.map((idx) => idx + 1).join('');
    }
    if (task.correctMapping) {
      return Object.entries(task.correctMapping)
        .map(([k, v]) => `${k} — ${v}`)
        .join(', ');
    }
    if (Array.isArray(task.answer)) return task.answer.join(', ');
    return task.expectedDigits || task.answer || null;
  };

  const renderMainText = (task: SearchableTask, reveal: boolean) => {
    const raw = task.markupText || task.sentenceTemplate || task.sentence || '';

    if (raw.includes('{{')) {
      return raw.replace(/\{\{\((\d+)\):([^}]+)\}\}/g, (_, num, letter) =>
        reveal ? ` (${num})[${letter.toUpperCase()}] ` : ` (${num})_ `
      );
    }

    if (task.type === 'punctuation_input' && task.expectedDigits) {
      const correctSet = new Set(task.expectedDigits.split(''));
      const sign = task.prompt?.includes('тире')
        ? ' —'
        : task.prompt?.includes('двоеточи')
        ? ':'
        : ',';

      return raw.split(/(\(\d+\))/g).map((part, idx) => {
        const match = part.match(/^\((\d+)\)$/);
        if (!match) return <span key={idx}>{part}</span>;
        const digit = match[1];
        if (!reveal) {
          return (
            <span key={idx} className="font-semibold text-indigo-300">
              {part}
            </span>
          );
        }
        return correctSet.has(digit) ? (
          <span
            key={idx}
            className="mx-0.5 px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40"
          >
            ({digit}){sign}
          </span>
        ) : (
          <span key={idx} className="text-slate-500 text-sm">
            ({digit})
          </span>
        );
      });
    }

    return renderBoldMarkdown(raw);
  };

  const microText =
    selectedTask?.passage ||
    selectedTask?.contextText ||
    selectedTask?.textWithMarks;

  return (
    <>
      <div ref={containerRef} className="relative w-full max-w-md">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={query}
            onFocus={() => setIsDropdownOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsDropdownOpen(true);
            }}
            placeholder="Поиск по слову, правилу или коду ФИПИ..."
            className="w-full pl-9 pr-8 py-1.5 text-sm bg-slate-800/80 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition"
          />
          {query && (
            <button
              onClick={() => {
                setQuery('');
                setIsDropdownOpen(false);
              }}
              className="absolute right-2.5 text-slate-400 hover:text-slate-200"
              title="Очистить"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {isDropdownOpen && query.trim().length >= 2 && (
          <div className="absolute left-0 right-0 mt-1.5 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50 max-h-96 overflow-y-auto">
            {results.length === 0 ? (
              <div className="p-4 text-sm text-slate-400 text-center">
                Ничего не найдено по запросу «{query}»
              </div>
            ) : (
              <ul className="divide-y divide-slate-800">
                {results.map(({ task, cleanPreview }) => (
                  <li key={task.id}>
                    <button
                      onClick={() => handleOpenTask(task)}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-slate-800/90 transition flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-indigo-400">
                          {task.topicTag || task.id}
                          {task.subtopic ? ` · ${task.subtopic}` : ''}
                        </span>
                        <span className="text-[11px] text-slate-500 font-mono">
                          {task.id}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 line-clamp-2">
                        {cleanPreview}...
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
      
      {selectedTask && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto"
          onClick={() => setSelectedTask(null)}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl text-slate-100 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-1">
                  {selectedTask.topicTag || 'Задание'}
                  {selectedTask.subtopic ? ` · ${selectedTask.subtopic}` : ''}
                </div>
                <div className="text-sm text-slate-400 font-mono">
                  {selectedTask.id}
                </div>
                {selectedTask.ruleTitle && (
                  <div className="text-lg font-bold text-slate-100 mt-2">
                    {selectedTask.ruleTitle}
                  </div>
                )}
              </div>
              <button
                onClick={() => setSelectedTask(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {microText && (
              <div className="mb-4">
                <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <FileText className="w-4 h-4" />
                  Текст к заданию
                </div>
                {microText.length > 350 && (
                  <button
                    onClick={() => setIsContextExpanded((p) => !p)}
                    className="text-xs text-indigo-400 hover:text-indigo-300 mb-2"
                  >
                    {isContextExpanded ? 'Свернуть' : 'Развернуть полностью'}
                  </button>
                )}
                <div
                  className={`text-sm text-slate-300 leading-relaxed bg-slate-800/50 p-3 rounded-lg ${
                    isContextExpanded ? 'whitespace-pre-line' : 'line-clamp-4'
                  }`}
                >
                  {renderBoldMarkdown(microText)}
                </div>
              </div>
            )}

            {selectedTask.prompt && (
              <div className="mb-4 text-sm text-slate-200 font-medium">
                {selectedTask.prompt}
              </div>
            )}

            {selectedTask.words && (
              <div className="mb-4 flex flex-wrap gap-2">
                {selectedTask.words.map((word, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-sm text-slate-200"
                  >
                    {word}
                  </span>
                ))}
              </div>
            )}

            {(selectedTask.markupText ||
              selectedTask.sentenceTemplate ||
              selectedTask.sentence) && (
              <div className="mb-4 text-base leading-relaxed text-slate-200 bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">
                {renderMainText(selectedTask, showAnswer)}
              </div>
            )}

            {selectedTask.options && (
              <div className="mb-4 space-y-2">
                {selectedTask.options.map((opt, idx) => {
                  const correctIndices = getCorrectIndices(selectedTask);
                  const isCorrectOpt =
                    showAnswer && correctIndices?.includes(idx);
                  const hasPrefix = /^\d+[).]/.test(opt.trim());
                  return (
                    <div
                      key={idx}
                      className={`flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl border transition ${
                        isCorrectOpt
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-100'
                          : 'bg-slate-800/60 border-slate-700/80 text-slate-200'
                      }`}
                    >
                      {!hasPrefix && (
                        <span
                          className={`font-bold shrink-0 ${
                            isCorrectOpt ? 'text-emerald-400' : 'text-indigo-400'
                          }`}
                        >
                          {idx + 1})
                        </span>
                      )}
                      <span>{opt}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {selectedTask.rows && (
              <div className="mb-4 space-y-2">
                {selectedTask.rows.map((row) => {
                  const isCorrectRow =
                    showAnswer &&
                    selectedTask.correctRows?.includes(row.rowNumber);
                  return (
                    <div
                      key={row.rowNumber}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border transition ${
                        isCorrectRow
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-100'
                          : 'bg-slate-800/60 border-slate-700/80 text-slate-200'
                      }`}
                    >
                      <span
                        className={`font-bold w-5 shrink-0 ${
                          isCorrectRow ? 'text-emerald-400' : 'text-indigo-400'
                        }`}
                      >
                        {row.rowNumber})
                      </span>
                      <div className="flex flex-wrap items-center">
                        {row.words.map((w, i) => {
                          const [before, after] = (w.template || '').split('..');
                          return (
                            <span key={i}>
                              {before}
                              {showAnswer ? (
                                <span className="font-bold text-emerald-400 border-b border-emerald-500/50 mx-0.5">
                                  {w.expectedLetter || ''}
                                </span>
                              ) : (
                                <span className="text-slate-500 mx-0.5">..</span>
                              )}
                              {after}
                              {i < row.words.length - 1 ? ', ' : ''}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {selectedTask.leftItems && selectedTask.rightItems && (
              <div className="mb-4">
                <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-2">
                  Правила
                </div>
                <div className="space-y-2 mb-4">
                  {selectedTask.leftItems.map((item) => (
                    <div
                      key={item.key}
                      className="flex gap-2 text-sm text-slate-300 bg-slate-800/50 p-2.5 rounded-lg"
                    >
                      <span className="font-bold text-indigo-400 shrink-0">
                        {item.key})
                      </span>
                      <span>{item.text}</span>
                    </div>
                  ))}
                </div>
                <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-2">
                  Предложения
                </div>
                <div className="space-y-2">
                  {selectedTask.rightItems.map((item) => (
                    <div
                      key={item.number}
                      className="flex gap-2 text-sm text-slate-300 bg-slate-800/50 p-2.5 rounded-lg"
                    >
                      <span className="font-bold text-indigo-400 shrink-0">
                        {item.number})
                      </span>
                      <span>{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedTask.hint && !showAnswer && (
              <div className="mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-sm text-amber-200">
                <span className="font-semibold">Подсказка:</span>{' '}
                {selectedTask.hint}
              </div>
            )}

            <button
              onClick={() => setShowAnswer((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition"
            >
              {showAnswer ? (
                <>
                  <EyeOff className="w-4 h-4" />
                  Скрыть ответ и разбор
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  Показать ответ и правило
                </>
              )}
            </button>

            {showAnswer && (
              <div className="mt-4 pt-4 border-t border-slate-700/60 animate-in fade-in slide-in-from-top-2 duration-200">
                {getFormattedAnswer(selectedTask) && (
                  <div className="mb-4">
                    <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      Верный ответ:
                    </div>
                    <div className="text-lg font-bold text-emerald-400 font-mono break-all">
                      {getFormattedAnswer(selectedTask)}
                    </div>
                  </div>
                )}

                {selectedTask.ruleExplanation && (
                  <div>
                    <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      Разбор
                    </div>
                    <div className="text-sm text-slate-300 leading-relaxed bg-slate-800/40 p-3.5 rounded-lg border border-slate-700/40">
                      {selectedTask.ruleExplanation}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
};
