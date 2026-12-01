import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Cloud,
  FileText,
  Flame,
  GraduationCap,
  History,
  RefreshCw,
  Search,
  Users,
  Zap,
} from 'lucide-react';
import { GRADE_LABELS } from '../data/curriculum';
import { GradeLevel } from '../types/platform';
import { CloudStudentSummary, listStudentsFromCloud } from '../utils/cloudSync';
import { LogoMark } from './LogoMark';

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
  const [detailTab, setDetailTab] = useState<DetailTab>('mistakes');

  const fetchStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await listStudentsFromCloud();
      setStudents(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list.profileId);
      }
    } catch {
      setError('Не удалось загрузить список учеников из облачной базы YDB.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      const user = s.payload?.user;
      const grade = (user?.grade || s.grade) as GradeLevel;
      if (gradeFilter !== 'all' && grade !== gradeFilter) return false;
      if (!q) return true;
      const name = (user?.nickname || s.displayName || s.profileId).toLowerCase();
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
                { id: 'oge', label: 'ОГЭ' },
                { id: 'ege', label: 'ЕГЭ' },
                { id: 'grade10', label: '10 кл.' },
                { id: 'grade5_8', label: '5–8 кл.' }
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
{u?.xp ?? 0} XP



{u?.streak ?? 0} дн.


Точность: {accuracy}% ({totalCorr}/{totalAns})


{mistakeLen > 0 ? (


{mistakeLen} ош.

) : (


Чисто

)}


);
})}

)}
{/* Right Column: Detailed Card of Selected Student /}

{!selectedStudent || !selectedUser ? (

Выберите ученика в списке слева, чтобы посмотреть его ошибки, попытки и работы.

) : (
<>
{/ Student Header */}




{selectedUser.nickname}



{GRADE_LABELS[selectedUser.grade] || selectedUser.grade}



Последняя активность: {selectedUser.lastActiveDate || '—'} · Звание: {selectedUser.activeTitle || 'Новичок'}

Опыт
{selectedUser.xp} XP


Решено
{selectedUser.totalAnswered}


Пробников
{selectedMocks.length}


{/* Detail Tabs */}

<button
type="button"
onClick={() => setDetailTab('mistakes')}
className={inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${ detailTab === 'mistakes' ? 'bg-rose-500/15 border-rose-500/50 text-rose-200' : 'bg-[#080B14] border-slate-800 text-slate-400 hover:text-white' }}
>

Папка ошибок ({selectedMistakes.length})
<button
type="button"
onClick={() => setDetailTab('essays')}
className={inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${ detailTab === 'essays' ? 'bg-violet-500/20 border-violet-500/50 text-violet-200' : 'bg-[#080B14] border-slate-800 text-slate-400 hover:text-white' }}
>

Сочинения и изложения ({selectedEssays.length})
<button
type="button"
onClick={() => setDetailTab('history')}
className={inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${ detailTab === 'history' ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200' : 'bg-[#080B14] border-slate-800 text-slate-400 hover:text-white' }}
>

Попытки и пробники ({selectedAttempts.length + selectedMocks.length})

{/* Tab Content */}
{detailTab === 'mistakes' && (

{selectedMistakes.length === 0 ? (

У ученика нет невыученных ошибок.

) : (
selectedMistakes.map((m) => (



{m.sourceTitle || m.question?.topicTag || 'Задание'}


Ошибок: {m.failCount}



{'sentence' in m.question && m.question.sentence
? m.question.sentence
: 'prompt' in m.question
? m.question.prompt
: m.questionId}

{'ruleExplanation' in m.question && m.question.ruleExplanation && (

{m.question.ruleExplanation}

)}

))
)}

)}
{detailTab === 'essays' && (

{selectedEssays.length === 0 ? (

Сохранённых изложений и сочинений пока нет.

) : (
selectedEssays.map((essay) => (



{essay.promptTitle}


{essay.wordCount} сл. · {new Date(essay.timestamp).toLocaleDateString('ru-RU')}



{essay.studentText}

{essay.gradingReport && (

Оценка ИИ: {essay.gradingReport.totalScore} / {essay.gradingReport.maxScore} б. — {essay.gradingReport.overallFeedback}

)}

))
)}

)}
{detailTab === 'history' && (

{selectedMocks.length > 0 && (


Пробные экзамены ({selectedMocks.length})

{selectedMocks.map((mock) => (


{mock.title}

{new Date(mock.completedAt).toLocaleString('ru-RU')}



{mock.primaryScore} / {mock.maxPrimaryScore} первичных б.


))}

)}
{selectedAttempts.length === 0 && selectedMocks.length === 0 ? (

История попыток пока пуста.

) : (
selectedAttempts.slice(0, 30).map((att) => (


{att.sessionTitle}

{new Date(att.completedAt).toLocaleString('ru-RU')}



{att.correctCount} / {att.totalCount} (+{att.xpEarned} XP)


))
)}

)}
</>
)}




);
};
