import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpen,
  BookmarkX,
  ClipboardCheck,
  Crown,
  ExternalLink,
  Eye,
  FileText,
  Flame,
  KeyRound,
  Shield,
  Gift,
  History,
  LayoutDashboard,
  LogOut,
  Send,
  Trophy,
  Zap,
  X,
} from 'lucide-react';
import { GRADE_OPTIONS, getSprintsForGrade } from '../data/curriculum';
import { DEFAULT_TITLE, getMentorById } from '../data/petsData';
import {
  ActiveNavSection,
  GradeLevel,
  SprintModule,
  UserProfile,
} from '../types/platform';
import { AnimatedXpValue, FloatingXpBadge, useXpDeltaToast } from './AnimatedXpCounter';
import { LogoMark } from './LogoMark';
import { MentorAvatar } from './MentorAvatar';
import { changeUserPassword } from '../utils/storage';

interface SidebarProps {
  user: UserProfile;
  activeSection: ActiveNavSection;
  mistakeCount: number;
  dyslexiaMode: boolean;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onToggleDyslexiaMode: () => void;
  onSelectSection: (section: ActiveNavSection) => void;
  onStartSprint: (sprint: SprintModule) => void;
  onStartMockTest: () => void;
  onGradeChange: (grade: GradeLevel) => void;
  onTitleChange: (title: string) => void;
  onProfileRestored: (user: UserProfile) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  activeSection,
  mistakeCount,
  dyslexiaMode,
  isOpenMobile,
  onCloseMobile,
  onToggleDyslexiaMode,
  onSelectSection,
  onStartSprint,
  onStartMockTest,
  onGradeChange,
  onTitleChange,
  onProfileRestored,
  onLogout,
}) => {
  const sprints = getSprintsForGrade(user.grade);
  const showMockTest = user.grade === 'oge' || user.grade === 'ege';
  const activeMentor = getMentorById(user.activeMentorId);
  const historyCount = user.attemptHistory?.length ?? 0;
  const mockExamCount = user.mockExamHistory?.length ?? 0;
  const savedEssaysCount = user.savedEssays?.length ?? 0;
  const unlockedTitles =
    user.unlockedTitles && user.unlockedTitles.length > 0
      ? user.unlockedTitles
      : [DEFAULT_TITLE];
  const activeTitle = user.activeTitle || DEFAULT_TITLE;
  const xpToast = useXpDeltaToast(user.xp);

  const handleNav = (section: ActiveNavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };
  const [isChangingPassword, setIsChangingPassword] = useState(false);
const [newPasswordInput, setNewPasswordInput] = useState('');
const [passwordStatus, setPasswordStatus] = useState<{
  type: 'ok' | 'err';
  text: string;
} | null>(null);

const handlePasswordSave = (e: React.FormEvent) => {
  e.preventDefault();
  const res = changeUserPassword(user, newPasswordInput);
  if (!res.ok || !res.user) {
    setPasswordStatus({
      type: 'err',
      text: res.error || 'Не удалось изменить пароль.',
    });
    return;
  }
  onProfileRestored(res.user);
  setNewPasswordInput('');
  setPasswordStatus({ type: 'ok', text: 'Пароль обновлён!' });
  window.setTimeout(() => {
    setIsChangingPassword(false);
    setPasswordStatus(null);
  }, 1400);
};

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    section: ActiveNavSection
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) {
      return;
    }
    e.preventDefault();
    handleNav(section);
  };

  const navItemClass = (isActive: boolean) =>
    `w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-r-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
      isActive
        ? 'bg-gradient-to-r from-violet-500/15 to-transparent border-l-2 border-violet-400 text-white'
        : 'border-l-2 border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40 rounded-lg'
    }`;

  const sidebarContent = (
    <aside className="w-64 h-full bg-[#0B0F1D]/95 backdrop-blur-md border-r border-slate-800/80 flex flex-col justify-between select-none">
      <div className="p-3.5 space-y-4 overflow-y-auto">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-1.5 pt-1">
          <div className="flex items-center gap-2.5">
            <LogoMark size={32} />
            <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
              могни КИМ
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Закрыть меню"
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Profile Badge: Active Mentor, Title Selector, XP & Grade Switcher */}
        <div className="p-3 rounded-xl bg-slate-900/70 backdrop-blur-md border border-slate-800/80 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {activeMentor ? (
                <MentorAvatar mentor={activeMentor} size="sm" ringTone="amber" />
              ) : (
                <div className="w-11 h-11 rounded-full bg-slate-800/80 ring-2 ring-slate-700/80 flex items-center justify-center text-xs font-display font-bold text-slate-400 shrink-0">
                  {user.nickname.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="font-display text-sm font-semibold text-white truncate">
                  {user.nickname}
                </div>
                {activeMentor && (
                  <div className="text-[10px] text-slate-400 truncate">
                    {activeMentor.name}
                  </div>
                )}
              </div>
            </div>

            <div className="relative flex items-center gap-2 text-xs font-mono-num shrink-0">
              <span className="text-violet-400 font-semibold">
                <AnimatedXpValue value={user.xp} durationMs={600} suffix=" XP" />
              </span>
              <span className="inline-flex items-center gap-0.5 text-amber-400 font-semibold">
                <Flame className="w-3.5 h-3.5" />
                {user.streak}
              </span>
              {(user.antiBugShields ?? 0) > 0 && (
                <span
                  title={`Антибаг-щит: защищает от штрафа за ошибку (осталось зарядов: ${user.antiBugShields})`}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-semibold cursor-help"
                >
                  <Shield className="w-3.5 h-3.5" />
                  {user.antiBugShields}
                </span>
              )}
              {xpToast && (
                <FloatingXpBadge
                  toastKey={xpToast.key}
                  delta={xpToast.delta}
                  className="-top-2 right-0"
                />
              )}
            </div>
          </div>

          {/* Active Title Quick Selector */}
          <div className="flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            {unlockedTitles.length > 1 ? (
              <select
                aria-label="Выбрать титул профиля"
                value={activeTitle}
                onChange={(e) => onTitleChange(e.target.value)}
                className="w-full bg-[#080B14] border border-slate-800 hover:border-amber-500/40 rounded-md px-2 py-1 text-[11px] font-medium text-amber-200 focus:outline-none focus:border-amber-500 cursor-pointer truncate"
              >
                {unlockedTitles.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-[11px] font-medium text-amber-200/90 truncate">
                {activeTitle}
              </span>
            )}
          </div>

          <div>
            <label htmlFor="quick-grade-switch" className="sr-only">
              Переключить класс или экзамен
            </label>
            <select
              id="quick-grade-switch"
              value={user.grade}
              onChange={(e) => onGradeChange(e.target.value as GradeLevel)}
              className="w-full bg-[#080B14] border border-slate-800 hover:border-violet-500/50 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-200 focus:outline-none focus:border-violet-500 cursor-pointer transition-colors"
            >
              {GRADE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="space-y-1" aria-label="Основная навигация">
          <a
            href="?tab=dashboard"
            onClick={(e) => handleLinkClick(e, 'dashboard')}
            className={navItemClass(activeSection === 'dashboard')}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0 text-violet-400" />
            <span>Дашборд</span>
          </a>

          <a
            href="?tab=curriculum"
            onClick={(e) => handleLinkClick(e, 'curriculum')}
            className={navItemClass(activeSection === 'curriculum')}
          >
            <BookOpen className="w-4 h-4 shrink-0 text-cyan-400" />
            <span>Темы / Задания</span>
          </a>

          <a
            href="?tab=mistakes"
            onClick={(e) => handleLinkClick(e, 'mistakes')}
            className={`w-full flex items-center justify-between gap-2 px-2.5 py-2.5 rounded-r-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
              activeSection === 'mistakes'
                ? 'bg-gradient-to-r from-violet-500/15 to-transparent border-l-2 border-violet-400 text-white'
                : 'border-l-2 border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40 rounded-lg'
            }`}
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              <BookmarkX className="w-4 h-4 shrink-0 text-rose-400" />
              <span className="whitespace-nowrap">Работа над ошибками</span>
            </span>
            {mistakeCount > 0 && (
              <span className="font-mono-num px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-500/40 text-[11px] font-semibold text-rose-300 shrink-0">
                {mistakeCount}
              </span>
            )}
          </a>

          {/* Attempt History Navigation Item */}
          <a
            href="?tab=history"
            onClick={(e) => handleLinkClick(e, 'history')}
            className={`w-full flex items-center justify-between gap-2 px-2.5 py-2.5 rounded-r-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
              activeSection === 'history'
                ? 'bg-gradient-to-r from-violet-500/15 to-transparent border-l-2 border-violet-400 text-white'
                : 'border-l-2 border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40 rounded-lg'
            }`}
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              <History className="w-4 h-4 shrink-0 text-indigo-400" />
              <span className="whitespace-nowrap">История решений</span>
            </span>
            {historyCount > 0 && (
              <span className="font-mono-num px-1.5 py-0.5 rounded bg-indigo-500/20 border border-indigo-500/40 text-[11px] font-semibold text-indigo-300 shrink-0">
                {historyCount}
              </span>
            )}
          </a>

          {/* Mock Exam Journal Navigation Item */}
          <a
            href="?tab=mock_journal"
            onClick={(e) => handleLinkClick(e, 'mock_journal')}
            className={`w-full flex items-center justify-between gap-2 px-2.5 py-2.5 rounded-r-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
              activeSection === 'mock_journal'
                ? 'bg-gradient-to-r from-violet-500/15 to-transparent border-l-2 border-violet-400 text-white'
                : 'border-l-2 border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40 rounded-lg'
            }`}
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              <ClipboardCheck className="w-4 h-4 shrink-0 text-emerald-400" />
              <span className="whitespace-nowrap">Журнал пробников</span>
            </span>
            {mockExamCount > 0 && (
              <span className="font-mono-num px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-[11px] font-semibold text-emerald-300 shrink-0">
                {mockExamCount}
              </span>
            )}
          </a>

          {/* Saved Essays Archive Navigation Item */}
          <a
            href="?tab=saved_essays"
            onClick={(e) => handleLinkClick(e, 'saved_essays')}
            className={`w-full flex items-center justify-between gap-2 px-2.5 py-2.5 rounded-r-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
              activeSection === 'saved_essays'
                ? 'bg-gradient-to-r from-violet-500/15 to-transparent border-l-2 border-violet-400 text-white'
                : 'border-l-2 border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40 rounded-lg'
            }`}
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              <FileText className="w-4 h-4 shrink-0 text-cyan-400" />
              <span className="whitespace-nowrap">Мои сочинения</span>
            </span>
            {savedEssaysCount > 0 && (
              <span className="font-mono-num px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-500/40 text-[11px] font-semibold text-cyan-300 shrink-0">
                {savedEssaysCount}
              </span>
            )}
          </a>

          {/* Shop Navigation Item */}
          <a
            href="?tab=shop"
            onClick={(e) => handleLinkClick(e, 'shop')}
            className={`w-full flex items-center justify-between gap-2 px-2.5 py-2.5 rounded-r-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
              activeSection === 'shop'
                ? 'bg-gradient-to-r from-violet-500/15 to-transparent border-l-2 border-violet-400 text-white'
                : 'border-l-2 border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40 rounded-lg'
            }`}
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              <Gift className="w-4 h-4 shrink-0 text-amber-400" />
              <span>Магазин</span>
            </span>
            <span className="font-mono-num px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-[11px] font-semibold text-amber-300 shrink-0">
              <AnimatedXpValue value={user.xp} durationMs={600} suffix=" XP" />
            </span>
          </a>

          {/* Справочник с быстрым открытием в новой вкладке */}
          <div className="flex items-center gap-1">
            <a
              href="?tab=rules_chat"
              onClick={(e) => handleLinkClick(e, 'rules_chat')}
              className={`flex-1 flex items-center gap-2.5 px-2.5 py-2.5 rounded-r-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeSection === 'rules_chat'
                  ? 'bg-gradient-to-r from-violet-500/15 to-transparent border-l-2 border-violet-400 text-white'
                  : 'border-l-2 border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40 rounded-lg'
              }`}
            >
              <Send className="w-4 h-4 shrink-0 text-sky-400" />
              <span>Справочник</span>
            </a>
            <a
              href="?tab=rules_chat"
              target="_blank"
              rel="noopener noreferrer"
              title="Открыть справочник в новой вкладке"
              className="p-2 rounded-lg text-slate-400 hover:text-sky-300 hover:bg-slate-800/60 transition-colors shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Student Leaderboard (Рейтинг) */}
          <a
            href="?tab=leaderboard"
            onClick={(e) => handleLinkClick(e, 'leaderboard')}
            className={navItemClass(activeSection === 'leaderboard')}
          >
            <Trophy className="w-4 h-4 shrink-0 text-amber-400" />
            <span>Рейтинг</span>
          </a>

          {showMockTest && (
            <button
              type="button"
              onClick={() => {
                onStartMockTest();
                onCloseMobile();
              }}
              className={navItemClass(activeSection === 'mock_test')}
            >
              <ClipboardCheck className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>Комплексный тест</span>
            </button>
          )}
        </nav>

        {/* Sprints Section */}
        {sprints.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 px-2.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <Zap className="w-3.5 h-3.5 text-violet-400" />
              <span>Спринты</span>
            </div>
            {sprints.map((sprint) => (
              <button
                key={sprint.id}
                type="button"
                onClick={() => {
                  onStartSprint(sprint);
                  onCloseMobile();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/40 border-l-2 border-transparent hover:border-violet-400/60 transition-all cursor-pointer whitespace-nowrap text-left"
              >
                <Zap className="w-4 h-4 shrink-0 text-violet-400" />
                <span className="truncate">{sprint.title}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Footer: Dyslexia Toggle + Portability Backup + Logout */}
      <div className="p-3.5 border-t border-slate-800/80 space-y-2.5">
        <button
          type="button"
          role="switch"
          aria-checked={dyslexiaMode}
          onClick={onToggleDyslexiaMode}
          className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border transition-colors cursor-pointer ${
            dyslexiaMode
              ? 'bg-amber-500/15 border-amber-500/45 text-amber-200'
              : 'bg-slate-900/70 border-slate-800/80 hover:border-slate-700 text-slate-300'
          }`}
        >
          <span className="flex items-center gap-2 min-w-0">
            <Eye
              className={`w-4 h-4 shrink-0 ${
                dyslexiaMode ? 'text-amber-300' : 'text-slate-400'
              }`}
            />
            <span className="text-xs font-medium truncate">
              Режим для дислексиков
            </span>
          </span>
          <span
            aria-hidden="true"
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
              dyslexiaMode ? 'bg-amber-500' : 'bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                dyslexiaMode ? 'translate-x-4.5' : 'translate-x-1'
              }`}
            />
          </span>
        </button>
     <button
       type="button"
       onClick={() => {
         setIsChangingPassword((v) => !v);
         setPasswordStatus(null);
       }}
       className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-amber-200 hover:bg-slate-800/60 transition-colors cursor-pointer"
     >
       <KeyRound className="w-4 h-4 shrink-0 text-amber-400" />
       <span>Сменить пароль</span>
     </button>

     {isChangingPassword && (
       <form
         onSubmit={handlePasswordSave}
         className="p-2.5 rounded-xl bg-[#080B14] border border-slate-800 space-y-2"
       >
         <input
           type="text"
           value={newPasswordInput}
           onChange={(e) => setNewPasswordInput(e.target.value)}
           placeholder="Новый пароль (от 3 симв.)"
           className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
         />
         {passwordStatus && (
           <div
             className={`text-[11px] ${
               passwordStatus.type === 'ok'
                 ? 'text-emerald-300'
                 : 'text-rose-300'
             }`}
           >
             {passwordStatus.text}
           </div>
         )}
         <div className="flex items-center gap-1.5">
           <button
             type="submit"
             className="flex-1 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs cursor-pointer"
           >
             Сохранить
           </button>
           <button
             type="button"
             onClick={() => {
               setIsChangingPassword(false);
               setPasswordStatus(null);
             }}
             className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white text-xs cursor-pointer"
           >
             Отмена
           </button>
         </div>
       </form>
     )}

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Выйти из профиля</span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <div className="hidden lg:block fixed inset-y-0 left-0 z-30 w-64">
        {sidebarContent}
      </div>

      {/* Mobile Drawer Overlay */}
      {isOpenMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
