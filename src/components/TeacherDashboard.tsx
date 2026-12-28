import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Cloud,
  Eye,
  EyeOff,
  FileText,
  Flame,
  GraduationCap,
  History,
  KeyRound,
  Mail,
  Maximize2,
  Plus,
  RefreshCw,
  Search,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { GRADE_LABELS } from '../data/curriculum';
import {
  CloudStudentSummary,
  listAssignmentsFromCloud,
  listStudentsFromCloud,
  setStudentPasswordInCloud,
  StudentAssignmentItem,
} from '../utils/cloudSync';
import { TeacherConstructorModal } from './TeacherConstructorModal';
import { LogoMark } from './LogoMark';
import { AttemptRecord, GradeLevel, PlatformQuestion } from '../types/platform';
import { getModulesForGrade } from '../data/curriculum';

interface TeacherDashboardProps {
  onExit: () => void;
}

type DetailTab = 'mistakes' | 'essays' | 'history';

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ onExit }) => {
  const [students, setStudents] = useState<CloudStudentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState<'all' | GradeLevel>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [detailTab, setDetailTab] = useState<'mistakes' | 'history'>('mistakes');
  const [selectedAttempt, setSelectedAttempt] = useState<AttemptRecord | null>(null);
  const [inspectedTask, setInspectedTask] = useState<{
    title: string;
    isCorrect?: boolean;
    failCount?: number;
    timestamp?: string;
    userAnswer?: string;
    correctAnswer?: string;
    previewText?: string;
    question?: PlatformQuestion;
  } | null>(null);
  const [isConstructorOpen, setIsConstructorOpen] = useState(false);
  const [sendTargetStudentId, setSendTargetStudentId] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<StudentAssignmentItem[]>([]);

  const fetchAssignments = async () => {
    const list = await listAssignmentsFromCloud();
    setAssignments(list);
  };

  const [isEditingStudentPassword, setIsEditingStudentPassword] = useState(false);
  const [studentPasswordDraft, setStudentPasswordDraft] = useState('');
  const [isSavingStudentPassword, setIsSavingStudentPassword] = useState(false);
  const [studentPasswordNotice, setStudentPasswordNotice] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [showStudentPassword, setShowStudentPassword] = useState(false);
  // Локально храним только что заданный пароль, т.к. GET ?action=list больше не отдаёт пароли.
  const [freshPasswords, setFreshPasswords] = useState<Record<string, string>>({});

  useEffect(() => {
    setIsEditingStudentPassword(false);
    setStudentPasswordDraft('');
    setStudentPasswordNotice(null);
    setShowStudentPassword(false);
  }, [selectedId]);

  const handleSaveStudentPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !selectedUser) return;
    const trimmed = studentPasswordDraft.trim();
    if (trimmed.length < 3) {
      setStudentPasswordNotice({
        type: 'err',
        text: 'Минимум 3 символа.',
      });
      return;
    }

    setIsSavingStudentPassword(true);
    setStudentPasswordNotice(null);

    try {
      const ok = await setStudentPasswordInCloud(selectedStudent.profileId, trimmed);
      if (!ok) {
        setStudentPasswordNotice({
          type: 'err',
          text: 'Ошибка сохранения в YDB.',
        });
        return;
      }

      setFreshPasswords((prev) => ({
        ...prev,
        [selectedStudent.profileId]: trimmed,
      }));
      setStudentPasswordDraft('');
      setStudentPasswordNotice({
        type: 'ok',
        text: `Новый пароль «${trimmed}» сохранён в облако!`,
      });
      window.setTimeout(() => {
        setIsEditingStudentPassword(false);
        setStudentPasswordNotice(null);
      }, 2200);
    } catch {
      setStudentPasswordNotice({
        type: 'err',
        text: 'Ошибка сохранения в YDB.',
      });
    } finally {
      setIsSavingStudentPassword(false);
    }
  };

  // Карта всех заданий из банка по всем классам, чтобы раскрывать любое задание целиком
  const fullQuestionBank = useMemo(() => {
    const map = new Map<string, PlatformQuestion>();
    const grades: GradeLevel[] = ['grades_2_4', 'grades_5_6', 'grades_7_8', 'oge', 'ege'];
    grades.forEach((g) => {
      getModulesForGrade(g).forEach((mod) => {
        mod.questions?.forEach((q) => {
          if (q?.id && !map.has(q.id)) {
            map.set(q.id, q);
          }
        });
      });
    });
    return map;
  }, []);

  const resolveFullQuestion = (
    questionId?: string,
    partial?: PlatformQuestion
  ): PlatformQuestion | undefined => {
    if (!questionId) return partial;
    const fromBank = fullQuestionBank.get(questionId);
    if (!fromBank) return partial;
    if (!partial) return fromBank;
    return {
      ...fromBank,
      ...partial,
      passage: (fromBank as any).passage ?? (partial as any).passage,
      ruleExplanation:
        (fromBank as any).ruleExplanation ?? (partial as any).ruleExplanation,
    } as PlatformQuestion;
  };

  const fetchStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await listStudentsFromCloud();
      setStudents(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].profileId);
      }
    } catch {
      setError('Не удалось загрузить список учеников из облачной базы YDB.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchAssignments();
  }, []);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      const user = s.payload?.user;
      const grade = (user?.grade || s.grade) as GradeLevel;
      if (gradeFilter !== 'all' && grade !== gradeFilter) return false;
      if (!q) return true;
      const name = String(user?.nickname || s.displayName || s.profileId || '').toLowerCase();
      return name.includes(q);
    });
  }, [students, searchQuery, gradeFilter]);

  const selectedStudent = useMemo(
    () =>
      filteredStudents.find((s) => s.profileId === selectedId) ??
      students.find((s) => s.profileId === selectedId) ??
      null,
    [filteredStudents, students, selectedId]
  );

  const selectedUser = selectedStudent?.payload?.user ?? null;
  const selectedMistakes = selectedStudent?.payload?.mistakes ?? [];
  const selectedEssays = selectedUser?.savedEssays ?? [];
  const selectedAttempts = selectedUser?.attemptHistory ?? [];
  const selectedMocks = selectedUser?.mockExamHistory ?? [];

  // Пароль, который учитель только что задал в этой сессии (GET ?action=list пароли не отдаёт).
  const selectedFreshPassword = selectedStudent
    ? freshPasswords[selectedStudent.profileId]
    : undefined;

  return (
    <div className="min-h-screen bg-[#080B14] text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-[#0B0F1D]/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <LogoMark size={32} />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-base sm:text-lg font-bold text-white">
                  Кабинет учителя · могни КИМ
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-medium text-emerald-300">
                  <Cloud className="w-3 h-3" />
                  YDB Онлайн
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Журнал прогресса, ошибок и письменных работ учеников
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={fetchStudents}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-violet-400 ${loading ? 'animate-spin' : ''}`} />
              <span>Обновить</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSendTargetStudentId(null);
                setIsConstructorOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Конструктор и отправка</span>
            </button>

            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-rose-500/15 border border-slate-700 hover:border-rose-500/40 text-xs font-medium text-slate-300 hover:text-rose-200 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>На экран входа</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Filters & Summary */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск ученика по никнейму..."
              className="w-full bg-[#0B0F1D] border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>

          <div className="md:col-span-5 flex flex-wrap gap-1.5">
            {(
              Array.of(
                { id: 'all', label: 'Все программы' },
                { id: 'grades_2_4', label: '2–4 кл.' },
                { id: 'grades_5_6', label: '5–6 кл.' },
                { id: 'grades_7_8', label: '7–8 кл.' },
                { id: 'oge', label: 'ОГЭ' },
                { id: 'ege', label: 'ЕГЭ' }
              ) as Array<{ id: 'all' | GradeLevel; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGradeFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  gradeFilter === tab.id
                    ? 'bg-violet-600/20 border-violet-500 text-violet-200'
                    : 'bg-[#0B0F1D] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="md:col-span-2 flex items-center justify-end gap-2 text-xs text-slate-400">
            <Users className="w-4 h-4 text-violet-400" />
            <span>
              Учеников: <strong className="text-white font-mono-num">{filteredStudents.length}</strong>
            </span>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
            {error}
          </div>
        )}

        {/* Main Split Layout: Students List + Detailed Student Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Class Roster */}
          <div className="lg:col-span-5 rounded-2xl bg-[#0B0F1D]/90 border border-slate-800/80 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800/80 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Список учеников
              </span>
              <span className="text-[11px] text-slate-500">Нажмите для разбора</span>
            </div>

            {loading ? (
              <div className="p-8 text-center text-xs text-slate-400">
                Загрузка данных из Яндекс Облака...
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                Учеников по выбранному фильтру пока нет.
              </div>
            ) : (
              <div className="divide-y divide-slate-800/60 max-h-[680px] overflow-y-auto">
                {filteredStudents.map((st) => {
                  const u = st.payload?.user;
                  const nickname = u?.nickname || st.displayName || st.profileId;
                  const gradeKey = (u?.grade || st.grade || 'oge') as GradeLevel;
                  const totalAns = u?.totalAnswered ?? 0;
                  const totalCorr = u?.totalCorrect ?? 0;
                  const accuracy = totalAns > 0 ? Math.round((totalCorr / totalAns) * 100) : 0;
                  const mistakeLen = st.payload?.mistakes?.length ?? 0;
                  const isSelected = st.profileId === selectedId;

                  return (
                    <button
                      key={st.profileId}
                      type="button"
                      onClick={() => setSelectedId(st.profileId)}
                      className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-violet-600/15 border-l-2 border-l-violet-500'
                          : 'hover:bg-slate-900/70'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-display text-sm font-semibold text-white truncate">
                            {nickname}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-medium text-slate-300 shrink-0">
                            {GRADE_LABELS[gradeKey] || gradeKey}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Zap className="w-3 h-3 text-amber-400" />
                            {u?.xp ?? 0} XP
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Flame className="w-3 h-3 text-orange-400" />
                            {u?.streak ?? 0} дн.
                          </span>
                          <span>
                            Точность: {accuracy}% ({totalCorr}/{totalAns})
                          </span>
                        </div>
                      </div>

                      {mistakeLen > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-[10px] font-medium text-rose-300 shrink-0">
                          <AlertTriangle className="w-3 h-3" />
                          {mistakeLen} ош.
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-medium text-emerald-300 shrink-0">
                          <CheckCircle2 className="w-3 h-3" />
                          Чисто
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Detailed Card of Selected Student */}
          <div className="lg:col-span-7 rounded-2xl bg-[#0B0F1D]/90 border border-slate-800/80 p-5 space-y-5">
            {!selectedStudent || !selectedUser ? (
              <div className="p-8 text-center text-xs text-slate-400">
                Выберите ученика в списке слева, чтобы посмотреть его ошибки, попытки и работы.
              </div>
            ) : (
              <>
                {/* Student Header */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-white">
                      {selectedUser.nickname}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-medium text-slate-300">
                        {GRADE_LABELS[selectedUser.grade] || selectedUser.grade}
                      </span>
                      <span>
                        Последняя активность: {selectedUser.lastActiveDate || '—'} · Звание: {selectedUser.activeTitle || 'Новичок'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-xs font-semibold text-amber-200">
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditingStudentPassword((v) => !v);
                          setStudentPasswordDraft(selectedFreshPassword || '');
                          setStudentPasswordNotice(null);
                        }}
                        className="inline-flex items-center gap-1.5 cursor-pointer"
                        title="Нажмите, чтобы изменить пароль"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        {selectedFreshPassword ? (
                          <>
                            <span>Пароль:</span>
                            <span
                              className={`font-mono-num ${
                                showStudentPassword ? '' : 'blur-[4px] select-none'
                              }`}
                            >
                              {selectedFreshPassword}
                            </span>
                          </>
                        ) : (
                          <span>Сменить пароль</span>
                        )}
                      </button>
                      {selectedFreshPassword && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowStudentPassword((v) => !v);
                          }}
                          aria-label={
                            showStudentPassword ? 'Скрыть пароль' : 'Показать пароль'
                          }
                          title={
                            showStudentPassword ? 'Скрыть пароль' : 'Показать пароль'
                          }
                          className="p-1 rounded-md hover:bg-amber-500/20 text-amber-300 cursor-pointer"
                        >
                          {showStudentPassword ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSendTargetStudentId(selectedStudent.profileId);
                        setIsConstructorOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-xs font-semibold text-emerald-200 cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Отправить задание</span>
                    </button>
                  </div>
                </div>

                {isEditingStudentPassword && (
                  <form
                    onSubmit={handleSaveStudentPassword}
                    className="p-3 rounded-xl bg-[#080B14] border border-amber-500/35 flex flex-wrap items-center gap-2"
                  >
                    <KeyRound className="w-4 h-4 text-amber-400 shrink-0" />
                    <input
                      type={showStudentPassword ? 'text' : 'password'}
                      value={studentPasswordDraft}
                      onChange={(e) => setStudentPasswordDraft(e.target.value)}
                      placeholder="Введите новый пароль ученика..."
                      className="flex-1 min-w-[180px] px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                    />
                    <button
                      type="submit"
                      disabled={isSavingStudentPassword}
                      className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs cursor-pointer disabled:opacity-50"
                    >
                      {isSavingStudentPassword ? 'Сохранение...' : 'Сохранить пароль'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingStudentPassword(false);
                        setStudentPasswordNotice(null);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white text-xs cursor-pointer"
                    >
                      Отмена
                    </button>
                    {studentPasswordNotice && (
                      <div
                        className={`w-full text-xs pt-1 ${
                          studentPasswordNotice.type === 'ok'
                            ? 'text-emerald-300'
                            : 'text-rose-300'
                        }`}
                      >
                        {studentPasswordNotice.text}
                      </div>
                    )}
                  </form>
                )}

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="p-3 rounded-xl bg-[#080B14] border border-slate-800">
                    <div className="text-[10px] uppercase tracking-wider text-slate-500">Опыт</div>
                    <div className="mt-1 font-mono-num text-sm font-semibold text-amber-300">
                      {selectedUser.xp} XP
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#080B14] border border-slate-800">
                    <div className="text-[10px] uppercase tracking-wider text-slate-500">Решено</div>
                    <div className="mt-1 font-mono-num text-sm font-semibold text-cyan-300">
                      {selectedUser.totalAnswered}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#080B14] border border-slate-800">
                    <div className="text-[10px] uppercase tracking-wider text-slate-500">Пробников</div>
                    <div className="mt-1 font-mono-num text-sm font-semibold text-violet-300">
                      {selectedMocks.length}
                    </div>
                  </div>
                </div>

                {(() => {
                  const studentAssignments = assignments.filter(
                    (a) => a.studentId === selectedStudent.profileId
                  );
                  if (studentAssignments.length === 0) return null;
                  return (
                    <div className="p-3.5 rounded-xl bg-[#080B14] border border-slate-800 space-y-2">
                      <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Отправленные задания («письма»):</span>
                      </div>
                      <div className="space-y-1.5">
                        {studentAssignments.slice(0, 6).map((asg) => (
                          <div
                            key={asg.assignId}
                            className="flex items-center justify-between gap-2 text-xs px-2.5 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800/80"
                          >
                            <span className="text-slate-200 truncate">{asg.title}</span>
                            {asg.status === 'done' ? (
                              <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-semibold text-emerald-300 shrink-0">
                                ✓ Выполнено · {asg.scorePercent}%
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-[11px] font-medium text-amber-300 shrink-0">
                                📩 Отправлено
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Detail Tabs */}
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDetailTab('mistakes')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      detailTab === 'mistakes'
                        ? 'bg-rose-500/15 border-rose-500/50 text-rose-200'
                        : 'bg-[#080B14] border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Папка ошибок ({selectedMistakes.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab('essays')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      detailTab === 'essays'
                        ? 'bg-violet-500/20 border-violet-500/50 text-violet-200'
                        : 'bg-[#080B14] border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Сочинения и изложения ({selectedEssays.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab('history')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      detailTab === 'history'
                        ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200'
                        : 'bg-[#080B14] border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <History className="w-3.5 h-3.5" />
                    Попытки и пробники ({selectedAttempts.length + selectedMocks.length})
                  </button>
                </div>

                {/* Tab Content */}
                {detailTab === 'mistakes' && (
                  <div className="space-y-2.5">
                    {selectedMistakes.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">
                        У ученика нет невыученных ошибок.
                      </div>
                    ) : (
                      selectedMistakes.map((m) => (
                        <button
                          key={m.questionId}
                          type="button"
                          onClick={() => {
                            const matchingAttempt = [...selectedAttempts]
                              .reverse()
                              .find(
                                (att) =>
                                  !att.isCorrect &&
                                  (att.questionId === m.questionId ||
                                    (att.previewText &&
                                      'sentence' in m.question &&
                                      m.question.sentence &&
                                      att.previewText.includes(
                                        m.question.sentence.slice(0, 30)
                                      )))
                              );

                            const fullQ = resolveFullQuestion(m.questionId, m.question);
                            const q = (fullQ || m.question) as Record<string, any>;
                            const fallbackCorrect =
                              q.correctAnswer ??
                              q.correctIndex ??
                              q.answer ??
                              (Array.isArray(q.acceptedAnswers)
                                ? q.acceptedAnswers[0]
                                : Array.isArray(q.correctAnswers)
                                ? q.correctAnswers[0]
                                : undefined);

                            setInspectedTask({
                              title:
                                m.sourceTitle ||
                                fullQ?.topicTag ||
                                'Задание из папки ошибок',
                              isCorrect: false,
                              failCount: m.failCount,
                              userAnswer:
                                (m as any).lastUserAnswer ??
                                (m as any).userAnswer ??
                                matchingAttempt?.userAnswer,
                              question: fullQ
                                ? {
                                    ...fullQ,
                                    correctAnswer:
                                      fallbackCorrect ?? matchingAttempt?.correctAnswer,
                                  }
                                : undefined,
                            });
                          }}
                          className="w-full text-left p-3 rounded-xl bg-[#080B14] hover:bg-slate-900/90 border border-slate-800 hover:border-rose-500/40 transition-colors text-xs space-y-1 cursor-pointer group"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-slate-200 group-hover:text-white">
                              {m.sourceTitle || m.question?.topicTag || 'Задание'}
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-[10px] font-medium text-rose-300">
                                Ошибок: {m.failCount}
                              </span>
                              <Maximize2 className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300" />
                            </div>
                          </div>
                          <p className="text-slate-400 line-clamp-2">
                            {'sentence' in m.question && m.question.sentence
                              ? m.question.sentence
                              : 'prompt' in m.question
                              ? m.question.prompt
                              : m.questionId}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                )}

                {detailTab === 'essays' && (
                  <div className="space-y-2.5">
                    {selectedEssays.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">
                        Сохранённых изложений и сочинений пока нет.
                      </div>
                    ) : (
                      selectedEssays.map((essay) => (
                        <div
                          key={essay.id}
                          className="p-3 rounded-xl bg-[#080B14] border border-slate-800 text-xs space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-slate-200">{essay.promptTitle}</span>
                            <span className="text-[10px] text-slate-500">
                              {essay.wordCount} сл. · {new Date(essay.timestamp).toLocaleDateString('ru-RU')}
                            </span>
                          </div>
                          <p className="text-slate-400 whitespace-pre-wrap">{essay.studentText}</p>
                          {essay.gradingReport && (
                            <p className="text-[11px] text-violet-300">
                              Оценка ИИ: {essay.gradingReport.totalScore} / {essay.gradingReport.maxScore} б. — {essay.gradingReport.overallFeedback}
                            </p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {detailTab === 'history' && (
                  <div className="space-y-3">
                    {selectedAttempts.length === 0 && selectedMocks.length === 0 ? (
                      <div className="p-6 rounded-xl bg-[#080B14]/70 border border-slate-800 text-center text-xs text-slate-400">
                        История попыток пока пуста.
                      </div>
                    ) : (
                      selectedAttempts.slice(0, 40).map((att) => (
                        <div
                          key={att.id}
                          onClick={() => setSelectedAttempt(att)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedAttempt(att);
                            }
                          }}
                          className={`p-3.5 rounded-xl border transition-all cursor-pointer group flex items-start justify-between gap-3 text-xs ${
                            att.isCorrect
                              ? 'bg-[#080B14]/85 border-slate-800 hover:border-emerald-500/50 hover:bg-emerald-500/5'
                              : 'bg-[#080B14]/85 border-slate-800 hover:border-rose-500/50 hover:bg-rose-500/5'
                          }`}
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-violet-300 truncate">
                                {att.moduleTitle || 'Тренировочное задание'}
                              </span>
                              <span className="hidden sm:inline text-[11px] text-violet-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                · Открыть задание →
                              </span>
                            </div>
                            {att.previewText && (
                              <div className="text-slate-200 line-clamp-2">
                                {att.previewText}
                              </div>
                            )}
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                              <span>
                                {att.timestamp
                                  ? new Date(att.timestamp).toLocaleString('ru-RU')
                                  : '—'}
                              </span>
                              {att.userAnswer && (
                                <span>
                                  · Ответ: <strong className="text-slate-300">{att.userAnswer}</strong>
                                </span>
                              )}
                              {!att.isCorrect && att.correctAnswer && (
                                <span>
                                  · Верно: <strong className="text-emerald-300">{att.correctAnswer}</strong>
                                </span>
                              )}
                            </div>
                          </div>

                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-medium shrink-0 ${
                              att.isCorrect
                                ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300'
                                : 'bg-rose-500/15 border border-rose-500/30 text-rose-300'
                            }`}
                          >
                            {att.isCorrect ? 'Верно' : 'Ошибка'}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* Модальное окно просмотра задания из папки ошибок */}
      {inspectedTask && (
        <div
          onClick={() => setInspectedTask(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-slate-700 bg-[#0D1324] p-5 sm:p-6 shadow-2xl space-y-4 text-slate-100"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded text-xs font-semibold bg-rose-500/20 text-rose-300">
                    Ошибок: {inspectedTask.failCount ?? 1}
                  </span>
                </div>
                <h3 className="font-display text-base sm:text-lg font-bold text-white">
                  {inspectedTask.title || 'Задание из папки ошибок'}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setInspectedTask(null)}
                aria-label="Закрыть задание"
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {inspectedTask.question && (() => {
              const q = inspectedTask.question as Record<string, any>;
              const options: string[] | null = Array.isArray(q.options) ? q.options : null;

              const rawCorrect = q.correctAnswer ?? q.correctIndex ?? q.answer;
              const correctIndices: number[] = Array.isArray(rawCorrect)
                ? rawCorrect.filter((v): v is number => typeof v === 'number')
                : typeof rawCorrect === 'number'
                ? [rawCorrect]
                : [];

              const savedFormattedCorrect = (inspectedTask as Record<string, any>)
                .correctAnswer;
              const correctText =
                typeof savedFormattedCorrect === 'string' &&
                savedFormattedCorrect.trim() !== ''
                  ? savedFormattedCorrect
                  : correctIndices.length > 0 && options
                  ? correctIndices
                      .map((idx) =>
                        options[idx] !== undefined
                          ? `${idx + 1}) ${options[idx]}`
                          : String(idx + 1)
                      )
                      .join('; ')
                  : Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length > 0
                  ? q.acceptedAnswers.join(' / ')
                  : q.displayAnswer
                  ? String(q.displayAnswer)
                  : rawCorrect !== undefined && rawCorrect !== null
                  ? String(rawCorrect)
                  : null;

              const rawUserAnswer =
                (inspectedTask as Record<string, any>).userAnswer ??
                q.lastUserAnswer ??
                q.userAnswer;
              const userAnswerText =
                typeof rawUserAnswer === 'number' && options && options[rawUserAnswer] !== undefined
                  ? `${rawUserAnswer + 1}) ${options[rawUserAnswer]}`
                  : Array.isArray(rawUserAnswer) && options
                  ? rawUserAnswer
                      .map((idx) =>
                        typeof idx === 'number' && options[idx] !== undefined
                          ? `${idx + 1}) ${options[idx]}`
                          : String(idx)
                      )
                      .join('; ')
                  : rawUserAnswer !== undefined && rawUserAnswer !== null && String(rawUserAnswer) !== ''
                  ? String(rawUserAnswer)
                  : null;

              return (
                <div className="space-y-3 text-sm">
                  {q.passage && (
                    <div className="p-3.5 rounded-xl bg-[#080B14] border border-slate-800 text-xs sm:text-sm text-slate-300 whitespace-pre-line leading-relaxed max-h-48 overflow-y-auto">
                      {q.passage}
                    </div>
                  )}

                  {q.prompt && (
                    <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 font-medium text-white whitespace-pre-line">
                      {q.prompt}
                    </div>
                  )}

                  {q.sentence && (
                    <div className="p-3 rounded-xl bg-[#080B14] border border-slate-800 text-slate-200 whitespace-pre-line">
                      {q.sentence}
                    </div>
                  )}

                  {options && (
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-slate-400">
                        Варианты ответа:
                      </div>
                      {options.map((opt, i) => {
                        const isRightOption =
                          (typeof rawCorrect === 'number' && rawCorrect === i) ||
                          String(rawCorrect) === opt ||
                          String(rawCorrect) === String(i + 1);

                        const isUserOption =
                          (typeof rawUserAnswer === 'number' && rawUserAnswer === i) ||
                          (userAnswerText !== null &&
                            (String(rawUserAnswer) === opt || String(rawUserAnswer) === String(i + 1)));

                        return (
                          <div
                            key={i}
                            className={`px-3 py-2 rounded-lg border text-xs sm:text-sm flex items-center justify-between gap-2 ${
                              isRightOption
                                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                                : isUserOption
                                ? 'bg-rose-500/10 border-rose-500/40 text-rose-200'
                                : 'bg-[#080B14]/90 border-slate-800 text-slate-300'
                            }`}
                          >
                            <span>
                              {i + 1}) {opt}
                            </span>
                            {isRightOption && (
                              <span className="text-[11px] font-semibold text-emerald-300 shrink-0">
                                ✓ Правильно
                              </span>
                            )}
                            {!isRightOption && isUserOption && (
                              <span className="text-[11px] font-semibold text-rose-300 shrink-0">
                                ✗ Выбор ученика
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {(q?.sentenceTemplate || q?.textTemplate) && (
                    <div className="p-3.5 rounded-xl bg-[#080B14] border border-slate-800 text-xs sm:text-sm text-slate-200 whitespace-pre-line leading-relaxed">
                      {q.sentenceTemplate || q.textTemplate}
                    </div>
                  )}

                  {Array.isArray(q?.rows) && q.rows.length > 0 && (
                    <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 text-xs sm:text-sm text-slate-200 space-y-1.5 leading-relaxed">
                      {q.rows.map((row: any, idx: number) => {
                        const num = row?.rowNumber ?? idx + 1;
                        const wordsList: any[] = Array.isArray(row?.words) ? row.words : [];

                        let rowContent = '';
                        if (typeof row === 'string') {
                          rowContent = row;
                        } else if (typeof row?.sentenceTemplate === 'string' && row.sentenceTemplate.trim()) {
                          rowContent = row.sentenceTemplate.replace(
                            /\{(\d+)\}/g,
                            (_m: string, iStr: string) => {
                              const w = wordsList[Number(iStr)];
                              return w?.cue ?? w?.masked ?? w?.template ?? _m;
                            }
                          );
                        } else if (typeof row?.sentence === 'string' && row.sentence.trim()) {
                          rowContent = row.sentence.trim();
                        } else if (typeof row?.text === 'string' && row.text.trim()) {
                          rowContent = row.text.trim();
                        } else if (wordsList.length > 0) {
                          rowContent = wordsList
                            .map((w: any) =>
                              typeof w === 'string'
                                ? w
                                : w?.cue ?? w?.masked ?? w?.template ?? w?.word ?? ''
                            )
                            .filter(Boolean)
                            .join(', ');
                        }

                        if (!rowContent) return null;

                        return (
                          <div key={idx}>
                            <span className="text-slate-400 mr-1.5">{num})</span>
                            <span>{rowContent}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {Array.isArray(q?.leftItems) && q.leftItems.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                      <div className="p-3.5 rounded-xl bg-[#080B14] border border-slate-800 space-y-1.5 leading-relaxed">
                        <div className="text-xs font-semibold text-violet-300 mb-1">
                          {q.leftColumnTitle || 'Элементы (А–Д)'}
                        </div>
                        {q.leftItems.map((item: any, idx: number) => (
                          <div key={item.key ?? idx} className="text-slate-200">
                            <span className="font-semibold text-violet-300 mr-1.5">
                              {item.key})
                            </span>
                            <span>{item.text}</span>
                          </div>
                        ))}
                      </div>

                      {Array.isArray(q?.rightItems) && q.rightItems.length > 0 && (
                        <div className="p-3.5 rounded-xl bg-[#080B14] border border-slate-800 space-y-1.5 leading-relaxed">
                          <div className="text-xs font-semibold text-emerald-300 mb-1">
                            {q.rightColumnTitle || 'Варианты (1–9)'}
                          </div>
                          {q.rightItems.map((item: any, idx: number) => (
                            <div key={item.number ?? idx} className="text-slate-200">
                              <span className="font-semibold text-emerald-300 mr-1.5">
                                {item.number})
                              </span>
                              <span>{item.text}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {(userAnswerText !== null || correctText !== null) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs sm:text-sm">
                      <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                        <span className="text-slate-400 block mb-0.5">Ответ ученика:</span>
                        <strong className={userAnswerText ? 'text-rose-300' : 'text-slate-500'}>
                          {userAnswerText || 'Не сохранился в старой записи'}
                        </strong>
                      </div>
                      {correctText !== null && (
                        <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                          <span className="text-slate-400 block mb-0.5">Правильный ответ:</span>
                          <strong className="text-emerald-300">{correctText}</strong>
                        </div>
                      )}
                    </div>
                  )}

                  {q.ruleExplanation && (
                    <div className="p-3.5 rounded-xl bg-violet-500/10 border border-violet-500/30 text-xs sm:text-sm text-slate-200 whitespace-pre-line">
                      <div className="font-semibold text-violet-300 mb-1">
                        {q.ruleTitle || 'Пояснение правила'}
                      </div>
                      {q.ruleExplanation}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Модальное окно детального просмотра задания из истории ученика */}
      {selectedAttempt && (
        <div
          onClick={() => setSelectedAttempt(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-slate-700 bg-[#0D1324] p-5 sm:p-6 shadow-2xl space-y-4 text-slate-100"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-semibold ${
                      selectedAttempt.isCorrect
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {selectedAttempt.isCorrect ? 'Верно' : 'Ошибка'}
                  </span>
                  <span className="text-xs text-slate-400">
                    {selectedAttempt.timestamp
                      ? new Date(selectedAttempt.timestamp).toLocaleString('ru-RU')
                      : ''}
                  </span>
                </div>
                <h3 className="font-display text-base sm:text-lg font-bold text-white">
                  {selectedAttempt.moduleTitle || 'Разбор задания'}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedAttempt(null)}
                aria-label="Закрыть разбор"
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(() => {
              const resolvedSnapshot = resolveFullQuestion(
                selectedAttempt.questionId,
                selectedAttempt.questionSnapshot
              );

              if (!resolvedSnapshot) {
                return (
                  <div className="p-3.5 rounded-xl bg-[#080B14] border border-slate-800 text-sm text-slate-200 whitespace-pre-line">
                    {selectedAttempt.previewText}
                  </div>
                );
              }

              const snap = resolvedSnapshot as any;
              let punctSlotCounter = 0;
              const cleanClozeText =
                typeof snap.markupText === 'string'
                  ? snap.markupText
                      .replace(/\{\{[^}]+\}\}/g, '___')
                      .replace(/\[\[[^\]]*\]\]/g, '[·]')
                  : null;

              return (
                <div className="space-y-3 text-sm">
                  {(snap.passage || snap.contextText) && (
                    <div className="p-3.5 rounded-xl bg-[#080B14] border border-slate-800 text-xs sm:text-sm text-slate-300 whitespace-pre-line leading-relaxed max-h-48 overflow-y-auto">
                      {snap.passage || snap.contextText}
                    </div>
                  )}

                  {snap.paragraph && (
                    <div className="p-3.5 rounded-xl bg-[#080B14] border border-slate-800 text-xs sm:text-sm text-slate-200 whitespace-pre-line leading-relaxed">
                      {snap.paragraph}
                    </div>
                  )}

                  {snap.prompt && (
                    <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 font-medium text-white whitespace-pre-line leading-relaxed">
                      {snap.prompt}
                    </div>
                  )}

                  {snap.sentence && (
                    <div className="p-3 rounded-xl bg-[#080B14] border border-slate-800 text-slate-200 whitespace-pre-line leading-relaxed">
                      {snap.sentence}
                    </div>
                  )}

                  {snap.sentenceTemplate && (
                    <div className="p-3 rounded-xl bg-[#080B14] border border-slate-800 text-slate-200 whitespace-pre-line leading-relaxed">
                      {snap.type === 'ege_task15'
                        ? String(snap.sentenceTemplate).replace(/\{(\d+)\}/g, '($1)[н/нн]')
                        : snap.expectedDigits !== undefined
                        ? snap.sentenceTemplate
                        : String(snap.sentenceTemplate).replace(
                            /\[_\]/g,
                            () => `(${++punctSlotCounter})`
                          )}
                    </div>
                  )}

                  {cleanClozeText && (
                    <div className="p-3 rounded-xl bg-[#080B14] border border-slate-800 text-slate-200 whitespace-pre-line leading-relaxed">
                      {cleanClozeText}
                    </div>
                  )}

                  {snap.textWithErrors && (
                    <div className="p-3 rounded-xl bg-[#080B14] border border-slate-800 text-slate-200 whitespace-pre-line leading-relaxed">
                      {snap.textWithErrors}
                    </div>
                  )}

                  {snap.targetPhrase && !snap.sentence && (
                    <div className="p-3 rounded-xl bg-[#080B14] border border-slate-800 text-slate-200">
                      Фразеологизм:{' '}
                      <strong className="text-violet-300">«{snap.targetPhrase}»</strong>
                    </div>
                  )}

                  {(snap.fullWord || snap.word) && (
                    <div className="p-3 rounded-xl bg-[#080B14] border border-slate-800 text-slate-200">
                      Слово для разбора:{' '}
                      <strong className="text-violet-300 font-mono-num">
                        {snap.fullWord || snap.word}
                      </strong>
                    </div>
                  )}

                  {Array.isArray(snap.rows) && snap.rows.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-slate-400">
                        Ряды слов / предложений:
                      </div>
                      {snap.rows.map((row: any) => (
                        <div
                          key={row.rowNumber}
                          className="px-3 py-2 rounded-lg bg-[#080B14]/90 border border-slate-800 text-xs sm:text-sm text-slate-200 leading-relaxed"
                        >
                          <span className="font-mono-num font-bold text-violet-300 mr-2">
                            {row.rowNumber})
                          </span>
                          {Array.isArray(row.words)
                            ? row.words
                                .map(
                                  (w: any) =>
                                    w.sentence ||
                                    w.template ||
                                    w.cue ||
                                    w.word ||
                                    ''
                                )
                                .filter(Boolean)
                                .join(' / ')
                            : ''}
                        </div>
                      ))}
                    </div>
                  )}

                  {Array.isArray(snap.leftItems) && Array.isArray(snap.rightItems) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
                      <div className="p-3 rounded-xl bg-[#080B14]/90 border border-slate-800 space-y-1">
                        {snap.leftItems.map((item: any, idx: number) => (
                          <div key={item.key ?? idx}>
                            <strong className="text-violet-300">{item.key})</strong> {item.text}
                          </div>
                        ))}
                      </div>
                      <div className="p-3 rounded-xl bg-[#080B14]/90 border border-slate-800 space-y-1">
                        {snap.rightItems.map((item: any, idx: number) => (
                          <div key={item.number ?? item.key ?? idx}>
                            <strong className="text-emerald-300">
                              {item.number ?? item.key})
                            </strong>{' '}
                            {item.text}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {Array.isArray(snap.words) && (
                    <div className="p-3 rounded-xl bg-[#080B14] border border-slate-800 text-xs sm:text-sm text-slate-200">
                      Слова: {snap.words.join(', ')}
                    </div>
                  )}

                  {Array.isArray(snap.items) && (
                    <div className="p-3 rounded-xl bg-[#080B14] border border-slate-800 text-xs sm:text-sm text-slate-200">
                      Слова: {snap.items.map((it: any) => it.word).join(', ')}
                    </div>
                  )}

                  {Array.isArray(snap.options) && snap.options.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-slate-400">
                        Варианты ответа:
                      </div>
                      {snap.options.map((opt: string, i: number) => (
                        <div
                          key={i}
                          className="px-3 py-2 rounded-lg bg-[#080B14]/90 border border-slate-800 text-xs sm:text-sm text-slate-300"
                        >
                          {i + 1}) {opt}
                        </div>
                      ))}
                    </div>
                  )}

                  {snap.ruleExplanation && (
                    <div className="p-3.5 rounded-xl bg-violet-500/10 border border-violet-500/30 text-xs sm:text-sm text-slate-200 whitespace-pre-line">
                      <div className="font-semibold text-violet-300 mb-1">
                        {snap.ruleTitle || 'Пояснение правила'}
                      </div>
                      {snap.ruleExplanation}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {isConstructorOpen && (
        <TeacherConstructorModal
          students={students}
          initialStudentId={sendTargetStudentId}
          onClose={() => setIsConstructorOpen(false)}
          onAssignmentSent={fetchAssignments}
        />
      )}
    </div>
  );
}
