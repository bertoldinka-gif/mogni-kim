import { useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Menu, Mail, Play } from 'lucide-react';
import {
  ActiveNavSection,
  AttemptGradeLevel,
  AttemptRecord,
  BlitzModeId,
  CategoryStatsMap,
  DailyChallengeState,
  DifficultyLevel,
  EgeCategoryTab,
  GradeLevel,
  MistakeItem,
  MockExamRecord,
  OpenEssayKind,
  OpenEssayQuestion,
  PlatformQuestion,
  SavedEssayRecord,
  SprintModule,
  TaskModule,
  UserProfile,
} from './types/platform';
import {
  GRADE_LABELS,
  buildMockTestQuestions,
  filterQuestionsByDifficulty,
  getAnalyticsCategoryTarget,
  getDictationQuestionsForGrade,
  getModuleTargetForKimTask,
  getModulesForGrade,
  getSprintsForGrade,
  resolveAnalyticsCategoryKey,
  shuffleQuestions,
} from './data/curriculum';
import { getMentorById } from './data/petsData';
import { DEFAULT_THEME_ID } from './data/themesData';
import { getTextClozePlainPreview } from './data/textClozeData';
import { formatAttemptAnswers } from './utils/attemptFormatting';
import {
  HINT_COST,
  appendAttemptHistory,
  appendMockExamRecord,
  awardRedemptionXp,
  claimDailyChallengeReward,
  deductHintXp,
  deleteSavedEssay,
  equipTitle,
  getActiveUser,
  getCategoryStats,
  getDailyChallenge,
  getDyslexiaMode,
  getMistakes,
  incrementMistakeCorrectStreak,
  logoutUser,
  markModuleCompleted,
  markQuestionsSolved,
  recordAnswerStats,
  recordBlitzDuelOutcome,
  recordCategoryAttempt,
  recordMistake,
  removeMistakeAsLearned,
  resetSolvedQuestionsForPool,
  saveEssayDraft,
  saveEssayToArchive,
  setDyslexiaMode as persistDyslexiaMode,
    updateDailyChallengeOnAnswer,
  updateDailyChallengeOnMistakeLearned,
  updateUserGrade,
  updateUserProfile,
} from './utils/storage';

import {
  clearDraft,
  loadDraft,
  rebuildQuestionsByIds,
} from './utils/mockExamDraft';
import { AuthScreen, checkAndConsumeInviteFromUrl } from './components/AuthScreen';
import { Sidebar } from './components/Sidebar';
import { LogoMark } from './components/LogoMark';
import { DashboardView } from './components/DashboardView';
import { SprintsView } from './components/SprintsView';
import { CurriculumView } from './components/CurriculumView';
import { MistakeFolderView } from './components/MistakeFolderView';
import { AttemptHistory } from './components/AttemptHistory';
import { MockExamJournal } from './components/MockExamJournal';
import { SavedEssaysArchive } from './components/SavedEssaysArchive';
import { MentorBlitzDuel } from './components/MentorBlitzDuel';
import { Shop } from './components/Shop';
import { StudentLeaderboard } from './components/StudentLeaderboard';
import { MentorRuleChat } from './components/MentorRuleChat';
import { ActiveSessionConfig, TrainerSession } from './components/TrainerSession';
import { TeacherDashboard } from './components/TeacherDashboard';
import { BirthdayRockModal } from './components/BirthdayRockModal';
import { BugBountyModal } from './components/BugBountyModal';
import { NewYearGarland } from './components/NewYearGarland';
import { GiftArtwork } from './components/GiftArtwork';
import { HeaderTaskSearch } from './components/HeaderTaskSearch';
import { applyCloudProfilePayload } from './utils/storage';
import {
  completeAssignmentInCloud,
  getCustomTaskFromCloud,
  listAssignmentsFromCloud,
  loadProfileFromCloud,
  type StudentAssignmentItem,
} from './utils/cloudSync';

function truncatePreview(text: string, maxLen = 150): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trimEnd()}…`;
}

function buildQuestionPreviewText(q: PlatformQuestion): string {
  if (q.type === 'fill_letter') {
    return truncatePreview(q.sentence || q.targetWord);
  }
  if (q.type === 'punctuation_input') {
    if (q.expectedDigits !== undefined) {
      return truncatePreview(q.sentenceTemplate);
    }
    let idx = 0;
    return truncatePreview(q.sentenceTemplate.replace(/\[_\]/g, () => `(${++idx})`));
  }
  if (q.type === 'text_cloze') {
    return truncatePreview(getTextClozePlainPreview(q.markupText));
  }
  if (q.type === 'parsing') {
    if (q.mode === 'phonetic') {
      return truncatePreview(`Фонетический разбор: «${q.fullWord}»`);
    }
    if (q.mode === 'morphological') {
      return truncatePreview(`Морфологический разбор «${q.targetWord}»: ${q.sentence}`);
    }
    return truncatePreview(`Синтаксический разбор: ${q.sentence}`);
  }
  if (q.type === 'ege_row_spelling') {
    return truncatePreview(
      q.rows
        .map((r) => `${r.rowNumber}) ${r.words.map((w) => w.template).join(', ')}`)
        .join(' · ')
    );
  }
  if (q.type === 'ege_task14') {
    return truncatePreview(
      q.rows
        .map((r) => `${r.rowNumber}) ${r.words.map((w) => w.cue).join(', ')}`)
        .join(' · ')
    );
  }
  if (q.type === 'ege_task15') {
    const preview = q.sentenceTemplate.replace(/\{(\d+)\}/g, '($1)[н/нн]');
    return truncatePreview(preview);
  }
  if (q.type === 'word_input') {
    return truncatePreview(q.sentence ? `${q.prompt} «${q.sentence}»` : q.prompt);
  }
  if (q.type === 'phraseology_highlight') {
    return truncatePreview(`${q.prompt} ${q.paragraph}`);
  }
  if (q.type === 'matching') {
    const sample = q.leftItems
      .slice(0, 2)
      .map((i) => `${i.key}: ${i.text}`)
      .join('; ');
    return truncatePreview(`${q.prompt} (${sample})`);
  }
  if (q.type === 'open_essay') {
    return truncatePreview(q.prompt);
  }
  return truncatePreview(q.contextText ? `${q.prompt} ${q.contextText}` : q.prompt);
}

function resolveAttemptGradeLevel(
  sourceId: string,
  userGrade: GradeLevel,
  question: PlatformQuestion,
  overrideGrade?: AttemptGradeLevel
): AttemptGradeLevel {
  if (overrideGrade) return overrideGrade;
  const tag = question.topicTag || '';
  if (sourceId.startsWith('ege-') || sourceId === 'mock-ege' || tag.startsWith('ЕГЭ')) {
    return 'ege';
  }
  if (sourceId.startsWith('oge-') || sourceId === 'mock-oge' || tag.startsWith('ОГЭ')) {
    return 'oge';
  }
  if (userGrade === 'grades_2_4') return 'grade2_4';
  if (userGrade === 'grades_5_6') return 'grade5_6';
  if (userGrade === 'grades_7_8') return 'grade7_8';
  if (userGrade === 'oge') return 'oge';
  return 'ege';
}

function resolveAttemptModuleTitle(
  sourceId: string,
  sourceTitle: string,
  question: PlatformQuestion
): string {
  if (sourceId.startsWith('sprint-') || sourceId.startsWith('history-')) {
    return sourceTitle;
  }
  return question.topicTag || sourceTitle;
}

function getRankTier(xp: number): number {
  if (xp < 200) return 0;
  if (xp < 500) return 1;
  if (xp < 1000) return 2;
  return 3;
}

const AI_EXAM_TO_ESSAY_KIND: Record<SavedEssayRecord['examType'], OpenEssayKind> = {
  OGE_SUMMARY: 'oge_summary',
  OGE_ESSAY: 'oge_essay',
  EGE_ESSAY: 'ege_essay',
  FINAL_ESSAY: 'final_essay',
};

const ESSAY_MIN_WORDS: Record<OpenEssayKind, number> = {
  oge_summary: 70,
  oge_essay: 70,
  ege_essay: 150,
  final_essay: 250,
};

function resolveOpenEssayQuestionForArchive(
  record: SavedEssayRecord
): OpenEssayQuestion {
  const modules = [...getModulesForGrade('oge'), ...getModulesForGrade('ege')];
  for (const mod of modules) {
    for (const q of mod.questions) {
      if (q.type === 'open_essay' && q.id === record.questionId) {
        return q;
      }
    }
  }

  const essayKind = AI_EXAM_TO_ESSAY_KIND[record.examType];
  return {
    id: record.questionId,
    type: 'open_essay',
    essayKind,
    topicTag: 'Мои сочинения',
    prompt: record.promptTitle,
    sourceText: record.sourceText,
    minWords: ESSAY_MIN_WORDS[essayKind],
    hasAudio: essayKind === 'oge_summary',
    criteriaText: 'Официальные критерии ФИПИ',
    hint: 'Следите за чётким абзацным членением, логикой рассуждения и соблюдением минимального объёма слов.',
    ruleTitle: 'Работа с текстом и сочинение',
    ruleExplanation:
      'Проверьте соблюдение объёма, аргументации и речевых норм в соответствии с критериями ФИПИ.',
  };
}

function getMentorLetterMessage(
  mentorId: string | undefined,
  nickname: string,
  taskTitle: string
): { greeting: string; body: string } {
  switch (mentorId) {
    case 'vader':
      return {
        greeting: `Юный падаван ${nickname}, получена имперская директива!`,
        body: `Повелитель синтаксиса приказывает выполнить задание «${taskTitle}». Не подведи Империю — докажи свою силу в грамматике!`,
      };
    case 'hermione':
      return {
        greeting: `${nickname}, у нас срочное задание из библиотеки!`,
        body: `Я уже всё повторила по конспектам Розенталя! Тебе назначено упражнение «${taskTitle}» — давай решим его на «Превосходно»!`,
      };
    case 'marat':
      return {
        greeting: `Здарова, ${nickname}! Прилетела малява с района грамотности.`,
        body: `Нужно по-братски закрыть задание «${taskTitle}». Слово пацана даю — раскидаем без единого промаха!`,
      };
    case 'squid':
      return {
        greeting: `Игрок ${nickname}, открыт новый раунд испытания.`,
        body: `Регламент требует прохождения задания «${taskTitle}». Ваша точность определит итоговый счёт.`,
      };
    case 'pushkin':
      return {
        greeting: `Мой любезный друг ${nickname}, прибыла депеша!`,
        body: `Перо наточено, свечи зажжены! Извольте покорить задание «${taskTitle}» и явить гармонию великого русского слога.`,
      };
    case 'wednesday':
      return {
        greeting: `${nickname}, в твой почтовый ящик пробралось задание.`,
        body: `Это упражнение «${taskTitle}». Не жди от меня улыбки, просто выполни его с холодной безупречностью.`,
      };
    case 'gosling':
      return {
        greeting: `Привет, ${nickname}. Ночной драйв продолжается.`,
        body: `Я просто сижу за рулём и передаю тебе задание «${taskTitle}». Давай проедем эту трассу чисто, без лишних ошибок.`,
      };
    case 'gandalf':
      return {
        greeting: `Приветствую тебя, путник ${nickname}!`,
        body: `Древние свитки принесли весть: тебе предстоит испытание «${taskTitle}». Пусть свет правил осветит твой путь!`,
      };
    case 'joker':
      return {
        greeting: `Ха-ха-ха! Привет, ${nickname}! Хочешь фокус?`,
        body: `В твоих входящих появилось задание «${taskTitle}». Давай устроим ФИПИ маленький сюрприз и пройдём его на максимум!`,
      };
    case 'rick':
      return {
        greeting: `*Отрыжка* Слушай сюда, ${nickname}, важное дело!`,
        body: `Из учительского измерения прилетело задание «${taskTitle}». Давай быстренько решим его, пока бюрократы из ФИПИ не опомнились.`,
      };
    case 'casablancas':
      return {
        greeting: `Йо, ${nickname}, чекни входящие!`,
        body: `Пришёл свежий трек в наш сетлист — «${taskTitle}». Отыграем его на сто баллов без единой фальшивой ноты!`,
      };
    default:
      return {
        greeting: `Привет, ${nickname}! Тебе пришло письмо`,
        body: `Наставник передаёт задание «${taskTitle}». Давай выполним его, чтобы закрепить тему и заработать баллы!`,
      };
  }
}

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(() => getActiveUser());
  const [isTeacherMode, setIsTeacherMode] = useState(false);
  const [mistakes, setMistakes] = useState<MistakeItem[]>(() => {
    const active = getActiveUser();
    return active ? getMistakes(active.nickname) : [];
  });
  const [dailyChallenge, setDailyChallenge] = useState<DailyChallengeState | null>(() => {
    const active = getActiveUser();
    return active ? getDailyChallenge(active.nickname) : null;
  });
  const [categoryStats, setCategoryStats] = useState<CategoryStatsMap | null>(() => {
    const active = getActiveUser();
    return active ? getCategoryStats(active.nickname) : null;
  });
  const [activeSection, setActiveSection] = useState<ActiveNavSection>(() => {
    if (typeof window === 'undefined') return 'dashboard';
    const tab = new URLSearchParams(window.location.search).get('tab');
    const allowedTabs: ActiveNavSection[] = [
      'dashboard',
      'curriculum',
      'mistakes',
      'history',
      'mock_journal',
      'saved_essays',
      'shop',
      'rules_chat',
      'leaderboard',
      'sprints',
    ];
    return tab && allowedTabs.includes(tab as ActiveNavSection)
      ? (tab as ActiveNavSection)
      : 'dashboard';
  });
  const [activeSession, setActiveSession] = useState<ActiveSessionConfig | null>(null);
  const [activeBlitzMode, setActiveBlitzMode] = useState<BlitzModeId | null>(null);
  const [sessionNonce, setSessionNonce] = useState(0);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(() => {
    try {
      const saved = localStorage.getItem('mogni_kim_difficulty');
      if (saved === 'base' || saved === 'hard') {
        return saved;
      }
    } catch {
      // ignore storage read errors
    }
    return 'base';
  });
  const [activeEgeTab, setActiveEgeTab] = useState<EgeCategoryTab>(() => {
    try {
      const saved = localStorage.getItem('mogni_kim_ege_tab');
      const allowed: EgeCategoryTab[] = [
        'all',
        'speech_culture',
        'orthography',
        'punctuation',
        'text_work',
      ];
      if (saved && allowed.includes(saved as EgeCategoryTab)) {
        return saved as EgeCategoryTab;
      }
    } catch {
      // ignore storage read errors
    }
    return 'all';
  });
  const [restartAction, setRestartAction] = useState<(() => void) | undefined>(
    undefined
  );
  const [subtopicAction, setSubtopicAction] = useState<
    ((subtopic: string | null) => void) | undefined
  >(undefined);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [dyslexiaMode, setDyslexiaMode] = useState<boolean>(() => getDyslexiaMode());
  const [recentLevelUp, setRecentLevelUp] = useState(false);
  const prevUserSnapshotRef = useRef<{ nickname: string; xp: number } | null>(
    user ? { nickname: user.nickname, xp: user.xp } : null
  );

  // Хук useMemo вынесен в самый верх (до любых условных операторов return), чтобы избежать ошибки React #300
  const allSearchableTasks = useMemo(() => {
    const grades = Object.keys(GRADE_LABELS) as GradeLevel[];
    const map = new Map<string, PlatformQuestion>();

    grades.forEach((grade) => {
      const modules = getModulesForGrade(grade);
      modules.forEach((mod) => {
        mod.questions?.forEach((q) => {
          if (q?.id && !map.has(q.id)) {
            map.set(q.id, q);
          }
        });
      });
    });

    return Array.from(map.values());
  }, []);

  useEffect(() => {
    checkAndConsumeInviteFromUrl();
  }, []);

  useEffect(() => {
    const themeId = user?.activeTheme || DEFAULT_THEME_ID;
    document.documentElement.setAttribute('data-theme', themeId);
  }, [user?.activeTheme]);

  useEffect(() => {
    document.documentElement.classList.toggle('dyslexia-mode', dyslexiaMode);
  }, [dyslexiaMode]);

  const handleToggleDyslexiaMode = () => {
    setDyslexiaMode((prev) => {
      const next = !prev;
      persistDyslexiaMode(next);
      return next;
    });
  };

  useEffect(() => {
    if (!user) {
      prevUserSnapshotRef.current = null;
      setRecentLevelUp(false);
      return;
    }

    const prev = prevUserSnapshotRef.current;
    if (prev && prev.nickname === user.nickname) {
      if (getRankTier(user.xp) > getRankTier(prev.xp)) {
        setRecentLevelUp(true);
      }
    } else {
      setRecentLevelUp(false);
    }

    prevUserSnapshotRef.current = { nickname: user.nickname, xp: user.xp };
  }, [user?.nickname, user?.xp]);

  useEffect(() => {
    if (recentLevelUp && activeSection === 'dashboard' && !activeSession) {
      const timer = window.setTimeout(() => setRecentLevelUp(false), 2600);
      return () => window.clearTimeout(timer);
    }
  }, [recentLevelUp, activeSection, activeSession]);

  useEffect(() => {
    if (user) {
      setMistakes(getMistakes(user.nickname));
      setDailyChallenge(getDailyChallenge(user.nickname));
      setCategoryStats(getCategoryStats(user.nickname));
    } else {
      setMistakes([]);
      setDailyChallenge(null);
      setCategoryStats(null);
    }
  }, [user?.nickname]);

  // Автосинхронизация прогресса, подарков и задания дня из облака YDB при открытии сайта
  useEffect(() => {
    if (!user?.nickname) return;

    let cancelled = false;
    const syncFromCloud = async () => {
      try {
        const cloudPayload = await loadProfileFromCloud(user.nickname);
        if (cancelled || !cloudPayload?.user) return;

        const cloudUser = cloudPayload.user;
        const cloudDaily = cloudPayload.dailyChallenge;
        const localDaily = getDailyChallenge(user.nickname);

        const isDailyNewer =
          Boolean(cloudDaily) &&
          cloudDaily?.date === localDaily?.date &&
          ((cloudDaily.progress ?? 0) > (localDaily.progress ?? 0) ||
            (Boolean(cloudDaily.claimed) && !localDaily.claimed));

        const isCloudNewer =
          (cloudUser.totalAnswered ?? 0) > (user.totalAnswered ?? 0) ||
          (cloudUser.xp ?? 0) !== (user.xp ?? 0) ||
          (cloudUser.attemptHistory?.length ?? 0) > (user.attemptHistory?.length ?? 0) ||
          (cloudPayload.gifts?.length ?? 0) > 0 ||
          isDailyNewer;

        if (isCloudNewer) {
          const restored = applyCloudProfilePayload(cloudPayload);
          setUser(restored);
          setMistakes(getMistakes(restored.nickname));
          setCategoryStats(getCategoryStats(restored.nickname));
          setDailyChallenge(getDailyChallenge(restored.nickname));
        }
      } catch {
        // Если офлайн — остаёмся на локальной версии
      }
    };

    syncFromCloud();
    return () => {
      cancelled = true;
    };
  }, [user?.nickname]);

  // --- Входящие задания («письма») от учителя ---
  const [studentAssignments, setStudentAssignments] = useState<StudentAssignmentItem[]>([]);
  const [activeAssignmentId, setActiveAssignmentId] = useState<string | null>(null);
  const [isLoadingAssignment, setIsLoadingAssignment] = useState(false);

  const refreshStudentAssignments = async (nickname: string) => {
    const list = await listAssignmentsFromCloud(nickname);
    setStudentAssignments(list);
    return list;
  };

  // Запуск конкретного задания из письма или по прямой ссылке ?assign=...
  const handleStartAssignment = async (asg: StudentAssignmentItem) => {
    setIsLoadingAssignment(true);
    try {
      setActiveAssignmentId(asg.assignId);

      const allGrades: GradeLevel[] = ['grades_2_4', 'grades_5_6', 'grades_7_8', 'oge', 'ege'];
      const findModuleById = (id: string): TaskModule | undefined => {
        for (const g of allGrades) {
          const found = getModulesForGrade(g).find((m) => m.id === id);
          if (found) return found;
        }
        return undefined;
      };

      if (asg.sourceType === 'sprint') {
        const cleanId = asg.sourceId.replace(/^sprint-/, '');
        const sprintObj = getSprintsForGrade(user?.grade || 'ege').find(
          (s) => s.id === cleanId || s.id === asg.sourceId
        );
        if (sprintObj) {
          handleStartSprint(sprintObj);
        }
        return;
      }

            if (asg.sourceType === 'bank') {
        const [maybeGrade, maybeModId] = asg.sourceId.includes('::')
          ? (asg.sourceId.split('::') as [GradeLevel, string])
          : [undefined, asg.sourceId];

        const mod = maybeGrade
          ? getModulesForGrade(maybeGrade).find((m) => m.id === maybeModId)
          : findModuleById(maybeModId);

        if (mod) {
          handleStartModule(mod);
        }
        return;
      }

      if (asg.sourceType === 'custom') {
        const fullTask = await getCustomTaskFromCloud(asg.sourceId);
        const questions = fullTask?.payload?.questions ?? [];
        if (questions.length > 0) {
          setActiveSession({
            id: `custom_${asg.sourceId}`,
            title: asg.title,
            questions,
            xpPerCorrect: 15,
          });
        }
      }
    } finally {
      setIsLoadingAssignment(false);
    }
  };

  // Загружаем письма при входе ученика и проверяем ссылку ?assign=... в адресной строке
  useEffect(() => {
    if (!user?.nickname) {
      setStudentAssignments([]);
      return;
    }

    let cancelled = false;
    refreshStudentAssignments(user.nickname).then((list) => {
      if (cancelled) return;
      try {
        const params = new URLSearchParams(window.location.search);
        const assignParam = params.get('assign');
        if (assignParam) {
          const target = list.find((a) => a.assignId === assignParam);
          if (target) {
            handleStartAssignment(target);
          }
          params.delete('assign');
          const nextSearch = params.toString();
          const nextUrl = `${window.location.pathname}${
            nextSearch ? `?${nextSearch}` : ''
          }${window.location.hash}`;
          window.history.replaceState({}, '', nextUrl);
        }
      } catch {
        // ignore URL errors
      }
    });

    return () => {
      cancelled = true;
    };
  }, [user?.nickname]);

  const handleAuthenticated = (loggedUser: UserProfile) => {
    setUser(loggedUser);
    setMistakes(getMistakes(loggedUser.nickname));
    setDailyChallenge(getDailyChallenge(loggedUser.nickname));
    setCategoryStats(getCategoryStats(loggedUser.nickname));
    setActiveSection('dashboard');
    setActiveSession(null);
    setActiveBlitzMode(null);
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setMistakes([]);
    setActiveSession(null);
    setActiveBlitzMode(null);
  };

  const handleEgeTabChange = (tab: EgeCategoryTab) => {
    setActiveEgeTab(tab);
    try {
      localStorage.setItem('mogni_kim_ege_tab', tab);
    } catch {
      // ignore storage write errors
    }
  };

  const handleDifficultyChange = (next: DifficultyLevel) => {
    setDifficulty(next);
    try {
      localStorage.setItem('mogni_kim_difficulty', next);
    } catch {
      // ignore storage write errors
    }
  };

  const handleGradeChange = (grade: GradeLevel) => {
    if (!user) return;
    const updated = updateUserGrade(user, grade);
    setUser(updated);
    setActiveSession(null);
    setActiveBlitzMode(null);
    handleEgeTabChange('speech_culture');
    if (activeSection === 'mock_test' && grade !== 'oge' && grade !== 'ege') {
      setActiveSection('dashboard');
    }
  };

  const handleTitleChange = (title: string) => {
    if (!user) return;
    setUser(equipTitle(user, title));
  };

  const selectUnseenBatch = (
    pool: PlatformQuestion[],
    batchSize: number,
    currentUser: UserProfile
  ): {
    questions: PlatformQuestion[];
    cycleResetNotice: boolean;
    updatedUser: UserProfile;
  } => {
    if (pool.length === 0) {
      return {
        questions: [],
        cycleResetNotice: false,
        updatedUser: currentUser,
      };
    }

    const solvedSet = new Set(currentUser.solvedQuestionIds ?? []);
    const unsolvedPool = pool.filter((q) => !solvedSet.has(q.id));

    if (unsolvedPool.length === 0) {
      const updatedUser = resetSolvedQuestionsForPool(
        currentUser,
        pool.map((q) => q.id)
      );
      return {
        questions: shuffleQuestions(pool).slice(0, batchSize),
        cycleResetNotice: true,
        updatedUser,
      };
    }

    return {
      questions: shuffleQuestions(unsolvedPool).slice(0, batchSize),
      cycleResetNotice: false,
      updatedUser: currentUser,
    };
  };

  const handleStartSprint = (sprint: SprintModule) => {
    const currentUser = getActiveUser() ?? user;
    if (!currentUser) return;
    const pool =
      sprint.id === 'dictation'
        ? getDictationQuestionsForGrade(currentUser.grade)
        : sprint.questions;
    const { questions, cycleResetNotice, updatedUser } = selectUnseenBatch(
      pool,
      sprint.sessionSize,
      currentUser
    );

    if (updatedUser !== currentUser) {
      setUser(updatedUser);
    }
    setActiveBlitzMode(null);
    setActiveSection('sprints');
    setSessionNonce((n) => n + 1);
    setRestartAction(() => () => handleStartSprint(sprint));
    setSubtopicAction(undefined);
    setActiveSession({
      id: `sprint-${sprint.id}`,
      title: `Спринт: ${sprint.title}`,
      subtitle: sprint.subtitle,
      questions,
      xpPerCorrect: 5,
      cycleResetNotice,
    });
  };

  const handleStartModule = (
    mod: TaskModule,
    requestedSubtopic: string | null = null
  ) => {
    const currentUser = getActiveUser() ?? user;
    if (!currentUser) return;
    const isOgeOrEge =
      mod.id.startsWith('oge-') ||
      mod.id.startsWith('ege-') ||
      currentUser.grade === 'oge' ||
      currentUser.grade === 'ege';

    const isOrderedTextModule =
      (mod.id === 'g-text-work' && currentUser.grade === 'grades_7_8') ||
      mod.id === 'g24-vpr-2';

    let questions: PlatformQuestion[];
    let cycleResetNotice = false;
    let availableSubtopics: string[] = [];
    let resolvedSubtopic: string | null = null;

    const filtered = isOgeOrEge
      ? filterQuestionsByDifficulty(mod.questions, difficulty)
      : mod.questions;

    availableSubtopics = Array.from(
      new Set(
        filtered
          .map((q) => q.subtopic?.trim())
          .filter((s): s is string => Boolean(s))
      )
    );

    if (isOrderedTextModule && availableSubtopics.length > 0) {
      const solvedSet = new Set(currentUser.solvedQuestionIds ?? []);
      const firstUnsolvedText = availableSubtopics.find((textLabel) =>
        filtered.some(
          (q) => q.subtopic?.trim() === textLabel && !solvedSet.has(q.id)
        )
      );
      resolvedSubtopic =
        requestedSubtopic && availableSubtopics.includes(requestedSubtopic)
          ? requestedSubtopic
          : firstUnsolvedText ?? availableSubtopics[0];

      questions = filtered.filter(
        (q) => q.subtopic?.trim() === resolvedSubtopic
      );
    } else {
      resolvedSubtopic =
        requestedSubtopic && availableSubtopics.includes(requestedSubtopic)
          ? requestedSubtopic
          : null;

      const subtopicPool = resolvedSubtopic
        ? filtered.filter((q) => q.subtopic?.trim() === resolvedSubtopic)
        : filtered;

      const batch = selectUnseenBatch(subtopicPool, 10, currentUser);
      questions = batch.questions;
      cycleResetNotice = batch.cycleResetNotice;
      if (batch.updatedUser !== currentUser) {
        setUser(batch.updatedUser);
      }
    }

    setActiveBlitzMode(null);
    setActiveSection('curriculum');
    setSessionNonce((n) => n + 1);
    setRestartAction(() => () => handleStartModule(mod, resolvedSubtopic));
    setSubtopicAction(
      availableSubtopics.length >= 2
        ? () => (nextSub: string | null) => handleStartModule(mod, nextSub)
        : undefined
    );
    setActiveSession({
      id: mod.id,
      title: mod.title,
      subtitle: mod.subtitle,
      questions,
      xpPerCorrect: 20,
      cycleResetNotice,
      availableSubtopics:
        isOrderedTextModule && availableSubtopics.length < 2
          ? []
          : availableSubtopics,
      selectedSubtopic: resolvedSubtopic,
    });
  };

  /**
   * Продолжает сохранённый пробник, если есть черновик.
   * Если черновика нет (или он не восстановился) — запускает новый вариант.
   * При этом новый вариант генерируется ТОЛЬКО здесь по явному действию.
   */
  const handleStartMockTest = () => {
    const currentUser = getActiveUser() ?? user;
    if (!currentUser) return;

    const sessionId = `mock-${currentUser.grade}`;
    const examLabel =
      currentUser.grade === 'oge'
        ? 'ОГЭ'
        : currentUser.grade === 'ege'
        ? 'ЕГЭ'
        : undefined;

    // 1. Пытаемся восстановить черновик
    const draft = loadDraft(currentUser.nickname, sessionId);
    if (draft && draft.questionIds.length > 0) {
      // Собираем полную базу вопросов, чтобы найти нужные по id
      const allMockQuestions = buildMockTestQuestions(currentUser.grade);
      const { questions, missing } = rebuildQuestionsByIds(
        draft.questionIds,
        allMockQuestions
      );

      if (questions.length > 0) {
        // Если часть id не нашлась — оставляем предупреждение в сессии
        if (missing.length > 0) {
          // не удаляем черновик: пользователь может закрыть и вернуться
          // но предупредим через свойство сессии
        }
        setActiveBlitzMode(null);
        setActiveSection('mock_test');
        setSessionNonce((n) => n + 1);
        setRestartAction(() => () => handleStartMockTest());
        setSubtopicAction(undefined);
        setActiveSession({
          id: sessionId,
          title: `Комплексный тест (${GRADE_LABELS[currentUser.grade]})`,
          questions,
          isMockExam: currentUser.grade === 'oge' || currentUser.grade === 'ege',
          examLabel,
          xpPerCorrect: 25,
          restoredFromDraft: true,
          missingDraftQuestionIds: missing,
        });
        return;
      }

      // Черновик есть, но ни один вопрос не найден — очищаем и стартуем новый
      clearDraft(currentUser.nickname, sessionId);
    }

    // 2. Черновика нет — генерируем новый вариант
    const questions = buildMockTestQuestions(currentUser.grade);
    setActiveBlitzMode(null);
    setActiveSection('mock_test');
    setSessionNonce((n) => n + 1);
    setRestartAction(() => () => handleStartMockTest());
    setSubtopicAction(undefined);
    setActiveSession({
      id: sessionId,
      title: `Комплексный тест (${GRADE_LABELS[currentUser.grade]})`,
      questions,
      isMockExam: currentUser.grade === 'oge' || currentUser.grade === 'ege',
      examLabel,
      xpPerCorrect: 25,
    });
  };

  /**
   * Явный запуск нового варианта: очищает черновик и генерирует новые вопросы.
   * Вызывается только по кнопке «Новый вариант» (например, из журнала).
   */
  const handleStartNewMockVariant = () => {
    const currentUser = getActiveUser() ?? user;
    if (!currentUser) return;
    const sessionId = `mock-${currentUser.grade}`;
    clearDraft(currentUser.nickname, sessionId);
    const questions = buildMockTestQuestions(currentUser.grade);
    const examLabel =
      currentUser.grade === 'oge'
        ? 'ОГЭ'
        : currentUser.grade === 'ege'
        ? 'ЕГЭ'
        : undefined;
    setActiveBlitzMode(null);
    setActiveSection('mock_test');
    setSessionNonce((n) => n + 1);
    setRestartAction(() => () => handleStartMockTest());
    setSubtopicAction(undefined);
    setActiveSession({
      id: sessionId,
      title: `Комплексный тест (${GRADE_LABELS[currentUser.grade]})`,
      questions,
      isMockExam: currentUser.grade === 'oge' || currentUser.grade === 'ege',
      examLabel,
      xpPerCorrect: 25,
    });
  };

  const handleStartMistakeReview = (items: MistakeItem[] = mistakes) => {
    if (items.length === 0) return;
    setActiveBlitzMode(null);
    setActiveSection('mistakes');
    setSessionNonce((n) => n + 1);
    setRestartAction(undefined);
    setSubtopicAction(undefined);
    setActiveSession({
      id: 'mistake-review',
      title: 'Тренировка по ошибкам',
      questions: items.map((m) => m.question),
      isReviewMode: true,
      xpPerCorrect: 20,
    });
  };

  const handleReopenAttempt = (record: AttemptRecord) => {
    setActiveBlitzMode(null);
    setActiveSection('history');
    setSessionNonce((n) => n + 1);
    setRestartAction(() => () => handleReopenAttempt(record));
    setSubtopicAction(undefined);
    setActiveSession({
      id: `history-${record.id}`,
      title: record.moduleTitle,
      subtitle: 'Повторное решение из истории',
      questions: [record.questionSnapshot],
      xpPerCorrect: 20,
      gradeLevelOverride: record.gradeLevel,
    });
  };

  const handleQuestionAnswered = (
    question: PlatformQuestion,
    isCorrect: boolean,
    xpGain: number,
    isReviewMode: boolean,
    sourceId: string,
    sourceTitle: string,
    gradeLevelOverride?: AttemptGradeLevel,
    userState?: unknown,
    customRawDelta?: number
  ): number => {
    if (!user) return 0;

    const { user: statsUpdatedUser, xpDelta } = recordAnswerStats(
      user,
      isCorrect,
      xpGain,
      isReviewMode,
      customRawDelta
    );

    let nextUser = statsUpdatedUser;
    if (isCorrect && !isReviewMode) {
      const solvedIds = [question.id, ...(question.constituentIds ?? [])];
      nextUser = markQuestionsSolved(statsUpdatedUser, solvedIds);
    }

    const { userAnswer, correctAnswer } = formatAttemptAnswers(question, userState);

    nextUser = appendAttemptHistory(nextUser, {
      questionId: question.id,
      moduleTitle: resolveAttemptModuleTitle(sourceId, sourceTitle, question),
      gradeLevel: resolveAttemptGradeLevel(
        sourceId,
        user.grade,
        question,
        gradeLevelOverride
      ),
      previewText: buildQuestionPreviewText(question),
      isCorrect,
      userAnswer,
      correctAnswer,
      questionSnapshot: question,
    });

    setUser(nextUser);

    const catKey = resolveAnalyticsCategoryKey(user.grade, sourceId, question);
    if (catKey) {
      setCategoryStats(recordCategoryAttempt(user.nickname, catKey, isCorrect));
    }
    setDailyChallenge(
      updateDailyChallengeOnAnswer(user.nickname, {
        isCorrect,
        isSprint: sourceId.startsWith('sprint-'),
      })
    );

    if (!isCorrect) {
      const nextMistakes = recordMistake(
        user.nickname,
        question,
        sourceId,
        sourceTitle,
        userAnswer
      );
      setMistakes(nextMistakes);
    } else if (isReviewMode) {
      const nextMistakes = incrementMistakeCorrectStreak(
        user.nickname,
        question.id
      );
      setMistakes(nextMistakes);
    }
    return xpDelta;
  };

  const handleMarkLearned = (questionId: string, fromReviewSession = false) => {
    if (!user) return;
    const nextMistakes = removeMistakeAsLearned(user.nickname, questionId);
    setMistakes(nextMistakes);
    setDailyChallenge(updateDailyChallengeOnMistakeLearned(user.nickname));
    if (fromReviewSession) {
      setUser(awardRedemptionXp(user, 10));
    }
  };

  const handleDeductHintXp = (): boolean => {
    if (!user) return false;
    const { user: updatedUser, spent } = deductHintXp(user, HINT_COST);
    if (spent) {
      setUser(updatedUser);
    }
    return spent;
  };

  const handleClaimDailyChallenge = () => {
    if (!user) return;
    const { user: updatedUser, challenge, awarded } = claimDailyChallengeReward(user);
    if (awarded) {
      setUser(updatedUser);
    }
    setDailyChallenge(challenge);
  };

  const handlePracticeWeakSpot = (categoryId: string) => {
    if (!user) return;
    const target = getAnalyticsCategoryTarget(user.grade, categoryId);
    if (!target) {
      setActiveSection('curriculum');
      return;
    }
    if (target.kind === 'module') {
      handleStartModule(target.module);
    } else {
      handleStartSprint(target.sprint);
    }
  };

  const handlePracticeKimTask = (examType: 'oge' | 'ege', taskNumber: number) => {
    const mod = getModuleTargetForKimTask(examType, taskNumber);
    if (!mod) {
      setActiveSection('curriculum');
      return;
    }
    handleStartModule(mod);
  };

  const handleStartBlitzDuel = (mode: BlitzModeId) => {
    setActiveSession(null);
    setActiveBlitzMode(mode);
  };

  const handleBlitzDuelFinished = (outcome: { won: boolean; xpReward: number }) => {
    const latestUser = getActiveUser() ?? user;
    if (!latestUser) return;
    const updatedUser = recordBlitzDuelOutcome(latestUser, outcome);
    setUser(updatedUser);
  };

  const handleSessionCompleted = (
    moduleId: string,
    mockExamResult?: Omit<MockExamRecord, 'id' | 'timestamp'>,
    accuracyPercent?: number
  ) => {
    const latestUser = getActiveUser() ?? user;
    if (!latestUser) return;

    let updatedUser = latestUser;
    if (mockExamResult) {
      updatedUser = appendMockExamRecord(updatedUser, mockExamResult);
      // Чистим черновик пробника после завершения, чтобы следующий заход был новым
      if (moduleId.startsWith('mock-')) {
        clearDraft(latestUser.nickname, moduleId);
      }
    }
    if (!moduleId.startsWith('history-') && moduleId !== 'mistake-review') {
      updatedUser = markModuleCompleted(updatedUser, moduleId);
    }
    if (updatedUser !== latestUser) {
      setUser(updatedUser);
    }

    // Отправляем процент выполнения в кабинет учителя, если ученик проходил назначенное задание
    const normalizeAssignKey = (raw: string) => {
      const noGrade = raw.includes('::') ? raw.split('::')[1] : raw;
      return noGrade.replace(/^custom_/, '').replace(/^sprint-/, '').trim();
    };

    const cleanModuleId = normalizeAssignKey(moduleId);
    const currentSessionTitle = activeSession?.title?.trim().toLowerCase() || '';

    const matchedAssignment =
      (activeAssignmentId
        ? studentAssignments.find((a) => a.assignId === activeAssignmentId)
        : undefined) ??
      studentAssignments.find((a) => {
        const isPending = a.status === 'new' || a.scorePercent === 0;
        if (!isPending) return false;

        const cleanSourceId = normalizeAssignKey(a.sourceId);
        const isSameId =
          cleanSourceId === cleanModuleId || a.sourceId === moduleId;
        const isSameTitle =
          Boolean(currentSessionTitle) &&
          a.title.trim().toLowerCase() === currentSessionTitle;

        return isSameId || isSameTitle;
      });


    if (matchedAssignment) {
      setActiveAssignmentId(null);

      const scorePercent =
        typeof accuracyPercent === 'number'
          ? accuracyPercent
          : mockExamResult && mockExamResult.maxScore > 0
          ? Math.round((mockExamResult.score / mockExamResult.maxScore) * 100)
          : 100;

      // Сразу убираем письмо из списка «новых» на экране ученика
      setStudentAssignments((prev) =>
        prev.map((a) =>
          a.assignId === matchedAssignment.assignId
            ? { ...a, status: 'done', scorePercent }
            : a
        )
      );

      completeAssignmentInCloud(matchedAssignment.assignId, scorePercent).then(
        () => {
          if (latestUser.nickname) {
            refreshStudentAssignments(latestUser.nickname);
          }
        }
      );
    }
 };
  const handleSaveEssay = (
    entry: Omit<SavedEssayRecord, 'id' | 'timestamp'> & { id?: string }
  ): SavedEssayRecord | void => {
    const latestUser = getActiveUser() ?? user;
    if (!latestUser) return;
    const { user: updatedUser, savedRecord } = saveEssayToArchive(latestUser, entry);
    setUser(updatedUser);
    return savedRecord;
  };

  const handleUpdateArchivedEssay = (record: SavedEssayRecord) => {
    const latestUser = getActiveUser() ?? user;
    if (!latestUser) return;
    const { user: updatedUser } = saveEssayToArchive(latestUser, record);
    saveEssayDraft(latestUser.nickname, record.questionId, record.studentText);
    setUser(updatedUser);
  };

  const handleDeleteArchivedEssay = (essayId: string) => {
    const latestUser = getActiveUser() ?? user;
    if (!latestUser) return;
    setUser(deleteSavedEssay(latestUser, essayId));
  };

  const handleOpenSavedEssayInEditor = (record: SavedEssayRecord) => {
    const latestUser = getActiveUser() ?? user;
    if (!latestUser) return;
    saveEssayDraft(latestUser.nickname, record.questionId, record.studentText);
    const question = resolveOpenEssayQuestionForArchive(record);
    setActiveBlitzMode(null);
    setActiveSection('saved_essays');
    setSessionNonce((n) => n + 1);
    setRestartAction(undefined);
    setSubtopicAction(undefined);
    setActiveSession({
      id: `saved-essay-${record.id}`,
      title: 'Редактирование сочинения',
      subtitle: record.promptTitle,
      questions: [question],
      xpPerCorrect: 20,
      essayArchiveId: record.id,
    });
  };

  if (isTeacherMode) {
    return <TeacherDashboard onExit={() => setIsTeacherMode(false)} />;
  }

  if (!user) {
    return (
      <AuthScreen
        onAuthenticated={handleAuthenticated}
        onTeacherLogin={() => setIsTeacherMode(true)}
      />
    );
  }

  const activeMentor = getMentorById(user.activeMentorId);
  const activeTheme = user.activeTheme || DEFAULT_THEME_ID;
  return (
    <div
      data-theme={activeTheme}
      className={`app-shell-bg relative min-h-screen bg-[#080B14] text-slate-100 overflow-x-hidden ${
        dyslexiaMode ? 'dyslexia-mode' : ''
      }`}
    >
      <NewYearGarland visible={activeTheme === 'winter_gala'} />
      <NewYearGarland visible={activeTheme === 'winter_gala'} />

      {user.pendingStreakReward && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-gradient-to-br from-amber-950/95 via-[#111827] to-violet-950/95 border border-amber-400/60 p-6 text-center shadow-2xl space-y-4">
            <div className="flex justify-center">
              {user.pendingStreakReward.giftId ? (
                <div className="w-20 h-20 rounded-2xl bg-[#080B14]/90 border border-amber-400/50 flex items-center justify-center shadow-[0_0_25px_rgba(245,158,11,0.35)]">
                  <GiftArtwork
                    giftId={user.pendingStreakReward.giftId}
                    className="w-12 h-12"
                  />
                </div>
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center shadow-[0_0_25px_rgba(245,158,11,0.3)]">
                  <Flame className="w-10 h-10 text-amber-400" />
                </div>
              )}
            </div>

            <div className="inline-block px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-xs font-bold text-amber-200 uppercase tracking-wider">
              Серия {user.pendingStreakReward.milestone} дней подряд!
            </div>

            <h3 className="font-display text-xl font-bold text-white">
              {user.pendingStreakReward.title}
            </h3>

            <p className="text-sm text-amber-100/90 leading-relaxed">
              {user.pendingStreakReward.subtitle}
            </p>

            <div className="flex items-center justify-center gap-3 pt-1">
              <span className="px-3 py-1.5 rounded-xl bg-violet-500/20 border border-violet-400/40 text-xs font-bold text-violet-200">
                +{user.pendingStreakReward.xp} XP
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-xs font-bold text-cyan-200">
                +{user.pendingStreakReward.shields} Щит от ошибок
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                const updated = updateUserProfile({
                  ...user,
                  pendingStreakReward: null,
                });
                setUser(updated);
              }}
              className="w-full mt-2 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-sm shadow-lg transition-all cursor-pointer"
            >
              Забрать награду!
            </button>
          </div>
        </div>
      )}
      
      <Sidebar
        user={user}
        activeSection={activeSection}
        mistakeCount={mistakes.length}
        dyslexiaMode={dyslexiaMode}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        onToggleDyslexiaMode={handleToggleDyslexiaMode}
        onSelectSection={(sec) => {
          setActiveSection(sec);
          setActiveSession(null);
          setActiveBlitzMode(null);
        }}
        onStartSprint={handleStartSprint}
        onStartMockTest={handleStartMockTest}
        onGradeChange={handleGradeChange}
        onTitleChange={handleTitleChange}
        onProfileRestored={handleAuthenticated}
        onLogout={handleLogout}
      />

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-2 px-3 py-2.5 bg-[#0B0F1D]/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="flex items-center gap-2 shrink-0">
          <LogoMark size={26} />
          <span className="font-display text-sm font-bold text-white whitespace-nowrap hidden sm:inline">
            могни КИМ
          </span>
        </div>

        <div className="flex-1 max-w-xs mx-1">
          <HeaderTaskSearch tasks={allSearchableTasks} />
        </div>

        {(user.antiBugShields ?? 0) > 0 && (
          <div
            title={`Антибаг-щит: защищает от штрафа -15 XP (осталось зарядов: ${user.antiBugShields})`}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-mono font-bold shrink-0"
          >
            <span>🛡️</span>
            <span>{user.antiBugShields}</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(true)}
          aria-label="Открыть меню"
          className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-200 hover:text-white cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content Workspace with Ambient Radial Glow */}
      <main className="relative lg:pl-64">
        <div
          aria-hidden="true"
          className="app-ambient-glow pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[680px] h-[280px] rounded-full bg-violet-600/10 blur-3xl"
        />

        {/* Поиск на компьютере (скрываем во время активного теста или дуэли) */}
        {!activeSession && !activeBlitzMode && (
          <div className="hidden lg:flex items-center justify-between gap-4 sticky top-0 z-30 px-8 py-3 bg-[#080B14]/80 backdrop-blur-md border-b border-slate-800/60">
            <div className="text-xs text-slate-400">
              Быстрый поиск заданий по слову, правилу или коду ФИПИ
            </div>
            <div className="w-96">
              <HeaderTaskSearch tasks={allSearchableTasks} />
            </div>
          </div>
        )}

        <div
          className={`relative z-10 mx-auto px-4 sm:px-6 lg:px-8 ${
            activeSection === 'rules_chat'
              ? 'max-w-none py-3 lg:py-4'
              : 'max-w-6xl py-6 lg:py-8'
          }`}
        >
          {!activeSession &&
            !activeBlitzMode &&
            (() => {
              const nextAsg = studentAssignments.find(
                (a) => a.status === 'new'
              );
              if (!nextAsg) return null;
              const newCount = studentAssignments.filter(
                (a) => a.status === 'new'
              ).length;
              const letter = getMentorLetterMessage(
                activeMentor?.id,
                user.nickname,
                nextAsg.title
              );

              return (
                <div className="mb-5 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-violet-600/15 via-indigo-600/15 to-emerald-600/15 border border-violet-500/40 flex flex-wrap items-center justify-between gap-4 shadow-lg shadow-violet-950/20">
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div className="w-11 h-11 rounded-2xl bg-violet-600/25 border border-violet-400/40 flex items-center justify-center text-violet-200 shrink-0 mt-0.5">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-violet-300">
                          {activeMentor
                            ? `Письмо от наставника · ${activeMentor.name}`
                            : 'Письмо от наставника'}
                        </span>
                        {newCount > 1 && (
                          <span className="px-2 py-0.5 rounded-full bg-violet-500/25 border border-violet-400/40 text-[10px] font-semibold text-violet-200">
                            +{newCount - 1} ещё
                          </span>
                        )}
                      </div>
                      <div className="text-sm sm:text-base font-bold text-white">
                        {letter.greeting}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {letter.body}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isLoadingAssignment}
                    onClick={() => handleStartAssignment(nextAsg)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-emerald-600/20 transition-colors cursor-pointer shrink-0"
                  >
                    <Play className="w-4 h-4" />
                    <span>
                      {isLoadingAssignment ? 'Открываем...' : 'Открыть задание'}
                    </span>
                  </button>
                </div>
              );
            })()}

          {activeSession ? (
            <TrainerSession
              key={`${activeSession.id}-${sessionNonce}`}
              session={activeSession}
              userXp={user.xp}
              activeUserId={user.nickname}
              activeMentor={activeMentor}
              onExit={() => {
                setActiveSession(null);
                setActiveAssignmentId(null);
                if (activeSection === 'mock_test') {
                  setActiveSection('dashboard');
                }
              }}
              onRestartFresh={restartAction}
              onSelectSubtopic={subtopicAction}
              onSaveEssay={handleSaveEssay}
              onQuestionAnswered={handleQuestionAnswered}
              onDeductHintXp={handleDeductHintXp}
              onMarkLearned={handleMarkLearned}
              onSessionCompleted={handleSessionCompleted}
            />
          ) : activeBlitzMode ? (
            <MentorBlitzDuel
              mode={activeBlitzMode}
              grade={user.grade}
              activeMentor={activeMentor}
              onExit={() => setActiveBlitzMode(null)}
              onDuelFinished={handleBlitzDuelFinished}
            />
          ) : activeSection === 'dashboard' ? (
            <DashboardView
              user={user}
              onUserUpdated={setUser}
              mistakes={mistakes}
              dailyChallenge={dailyChallenge ?? getDailyChallenge(user.nickname)}
              categoryStats={categoryStats ?? getCategoryStats(user.nickname)}
              recentLevelUp={recentLevelUp}
              onClaimDailyChallenge={handleClaimDailyChallenge}
              onPracticeWeakSpot={handlePracticeWeakSpot}
              onStartBlitzDuel={handleStartBlitzDuel}
              onOpenMistakesFolder={() => setActiveSection('mistakes')}
              onStartMistakeReview={() => handleStartMistakeReview(mistakes)}
              onStartSprint={handleStartSprint}
              onOpenSprints={() => setActiveSection('sprints')}
              onOpenCurriculum={() => setActiveSection('curriculum')}
              onStartMockTest={handleStartMockTest}
            />
          ) : activeSection === 'sprints' ? (
            <SprintsView
              grade={user.grade}
              activeMentor={activeMentor}
              duelsWon={user.duelsWon ?? 0}
              onStartSprint={handleStartSprint}
              onStartBlitzDuel={handleStartBlitzDuel}
            />
                             ) : activeSection === 'curriculum' ? (
            <CurriculumView
              grade={user.grade}
              completedModuleIds={user.completedModuleIds}
              difficulty={difficulty}
              activeEgeTab={activeEgeTab}
              onEgeTabChange={handleEgeTabChange}
              onDifficultyChange={handleDifficultyChange}
              onStartModule={handleStartModule}
            />
          ) : activeSection === 'shop' ? (
            <Shop user={user} onUserUpdated={setUser} />
          ) : activeSection === 'rules_chat' ? (
            <MentorRuleChat activeMentor={activeMentor} />
          ) : activeSection === 'leaderboard' ? (
            <StudentLeaderboard currentUser={user} />
          ) : activeSection === 'history' ? (
            <AttemptHistory
              attempts={user.attemptHistory ?? []}
              onReopenAttempt={handleReopenAttempt}
              onNavigateToCurriculum={() => setActiveSection('curriculum')}
            />
          ) : activeSection === 'mock_journal' ? (
            <MockExamJournal
              records={user.mockExamHistory ?? []}
              attempts={user.attemptHistory ?? []}
              grade={user.grade}
              onPracticeKimTask={handlePracticeKimTask}
              onReopenAttempt={handleReopenAttempt}
              onStartMockTest={handleStartNewMockVariant}
            />
          ) : activeSection === 'saved_essays' ? (
            <SavedEssaysArchive
              essays={user.savedEssays ?? []}
              onSaveUpdatedEssay={handleUpdateArchivedEssay}
              onDeleteEssay={handleDeleteArchivedEssay}
              onOpenInEditor={handleOpenSavedEssayInEditor}
              onNavigateToCurriculum={() => setActiveSection('curriculum')}
            />
          ) : (
            <MistakeFolderView
              mistakes={mistakes}
              onMarkLearned={(qId) => handleMarkLearned(qId, false)}
              onStartReviewSession={handleStartMistakeReview}
              onNavigateToSprints={() => setActiveSection('sprints')}
            />
          )}
        </div>
      </main>
      <BirthdayRockModal user={user} onUserUpdated={setUser} />
      <BugBountyModal user={user} onUserUpdated={setUser} />
    </div>
  );
}
