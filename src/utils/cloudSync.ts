import { loadUserGifts, OwnedGiftRecord } from '../data/giftsData';
import {
  CategoryStatsMap,
  DailyChallengeState,
  MistakeItem,
  PlatformQuestion,
  UserProfile,
} from '../types/platform';
import { getDailyChallenge } from './storage';

export const CLOUD_SYNC_URL = 'https://functions.yandexcloud.net/d4eofjo9oghagp8kdcio';
export const TEACHER_ACCESS_CODE = 'TEACHERLANA2026';

export interface CloudStudentPayload {
  user: UserProfile;
  mistakes?: MistakeItem[];
  categoryStats?: CategoryStatsMap | null;
  gifts?: OwnedGiftRecord[];
  dailyChallenge?: DailyChallengeState | null;
}

export interface CloudStudentSummary {
  profileId: string;
  displayName: string;
  grade: string;
  payload: CloudStudentPayload | null;
}

export interface CloudLoginResult {
  ok: boolean;
  found: boolean;
  payload?: CloudStudentPayload;
  error?: string;
}

const syncTimers = new Map<string, number>();

function compactUserForCloud(user: UserProfile): UserProfile {
  return {
    ...user,
    attemptHistory: (user.attemptHistory ?? []).slice(0, 120).map((att) => ({
      ...att,
      questionSnapshot: att.questionSnapshot
        ? {
            ...att.questionSnapshot,
            ...('passage' in att.questionSnapshot && att.questionSnapshot.passage
              ? { passage: undefined }
              : {}),
            ...('sourceText' in att.questionSnapshot && att.questionSnapshot.sourceText
              ? { sourceText: undefined }
              : {}),
          }
        : att.questionSnapshot,
    })),
  };
}

export function scheduleCloudSync(
  user: UserProfile,
  extra?: {
    mistakes?: MistakeItem[];
    categoryStats?: CategoryStatsMap | null;
    gifts?: OwnedGiftRecord[];
    dailyChallenge?: DailyChallengeState | null;
  }
): void {
  if (typeof window === 'undefined' || !user?.nickname) return;

  const profileId = user.nickname.trim().toLowerCase();
  const giftOwnerKey = user.id || user.nickname;
  const existingTimer = syncTimers.get(profileId);
  if (existingTimer) {
    window.clearTimeout(existingTimer);
  }

  const timerId = window.setTimeout(() => {
    syncTimers.delete(profileId);

    let mistakes = extra?.mistakes;
    if (!mistakes) {
      try {
        const raw = localStorage.getItem(`mogni_kim_mistakes_v1_${profileId}`);
        mistakes = raw ? (JSON.parse(raw) as MistakeItem[]) : [];
      } catch {
        mistakes = [];
      }
    }

    let categoryStats = extra?.categoryStats;
    if (categoryStats === undefined) {
      try {
        const raw = localStorage.getItem(`mogni_kim_cat_stats_v1_${profileId}`);
        categoryStats = raw ? (JSON.parse(raw) as CategoryStatsMap) : null;
      } catch {
        categoryStats = null;
      }
    }

    let gifts = extra?.gifts;
    if (!gifts) {
      try {
        const byOwner = loadUserGifts(giftOwnerKey);
        const byLower = loadUserGifts(profileId);
        const fromUser = Array.isArray(user.gifts) ? user.gifts : [];
        const merged = new Map<string, OwnedGiftRecord>();
        for (const item of [...fromUser, ...byOwner, ...byLower]) {
          if (item && item.uid) merged.set(item.uid, item);
        }
        gifts = Array.from(merged.values());
      } catch {
        gifts = Array.isArray(user.gifts) ? user.gifts : [];
      }
    }

    let dailyChallenge = extra?.dailyChallenge;
    if (dailyChallenge === undefined) {
      try {
        dailyChallenge = getDailyChallenge(user.nickname);
      } catch {
        dailyChallenge = null;
      }
    }

    const payload: CloudStudentPayload = {
      user: compactUserForCloud(user),
      mistakes: (mistakes ?? []).slice(0, 80),
      categoryStats,
      gifts,
      dailyChallenge,
    };

    fetch(CLOUD_SYNC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        profileId,
        displayName: user.nickname,
        grade: user.grade,
        payload,
      }),
      credentials: 'omit',
    }).catch(() => {
      // Локальное сохранение уже произошло в storage.ts
    });
  }, 1200);

  syncTimers.set(profileId, timerId);
}

export async function loadProfileFromCloud(
  nickname: string
): Promise<CloudStudentPayload | null> {
  const profileId = nickname.trim().toLowerCase();
  if (!profileId) return null;

  try {
    const url = `${CLOUD_SYNC_URL}?action=load&profileId=${encodeURIComponent(profileId)}`;
    const res = await fetch(url, { method: 'GET', credentials: 'omit' });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.ok && data?.profile?.payload?.user) {
      return data.profile.payload as CloudStudentPayload;
    }
    return null;
  } catch {
    return null;
  }
}

export async function loginWithCloud(
  nickname: string,
  password: string
): Promise<CloudLoginResult> {
  const profileId = nickname.trim().toLowerCase();
  if (!profileId) {
    return { ok: false, found: false };
  }

  try {
    const res = await fetch(`${CLOUD_SYNC_URL}?action=login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId, password }),
      credentials: 'omit',
    });
    const data = await res.json();

    if (data?.found === false) {
      return { ok: true, found: false };
    }

    if (data?.ok && data?.found && data?.profile?.payload?.user) {
      return {
        ok: true,
        found: true,
        payload: data.profile.payload as CloudStudentPayload,
      };
    }

    if (data?.found && !data?.ok) {
      return {
        ok: false,
        found: true,
        error: data?.error || 'Неверный пароль.',
      };
    }

    return { ok: false, found: false };
  } catch {
    return { ok: false, found: false };
  }
}

export async function setStudentPasswordInCloud(
  profileId: string,
  newPassword: string
): Promise<boolean> {
  const normalizedId = profileId.trim().toLowerCase();
  if (!normalizedId) return false;

  try {
    const res = await fetch(`${CLOUD_SYNC_URL}?action=set_password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        teacherCode: TEACHER_ACCESS_CODE,
        profileId: normalizedId,
        newPassword,
      }),
      credentials: 'omit',
    });
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data?.ok);
  } catch {
    return false;
  }
}

export async function listStudentsFromCloud(): Promise<CloudStudentSummary[]> {
  try {
    const url = `${CLOUD_SYNC_URL}?action=list`;
    const res = await fetch(url, { method: 'GET', credentials: 'omit' });
    if (!res.ok) return [];
    const data = await res.json();
    if (data?.ok && Array.isArray(data.students)) {
      return data.students as CloudStudentSummary[];
    }
    return [];
  } catch {
    return [];
  }
}

// --- LMS: Конструктор заданий и назначение «писем» ученикам ---

export interface CustomTaskSummary {
  taskId: string;
  grade: string;
  title: string;
  taskType: 'fill_letters' | 'multi_choice' | 'text_cloze';
  createdAt: string;
}

export interface CustomTaskFull extends CustomTaskSummary {
  payload: {
    questions: PlatformQuestion[];
  } | null;
}

export interface StudentAssignmentItem {
  assignId: string;
  studentId: string;
  sourceType: 'bank' | 'sprint' | 'custom';
  sourceId: string;
  title: string;
  status: 'new' | 'done';
  scorePercent: number;
  createdAt: string;
  updatedAt: string;
}

export async function saveCustomTaskToCloud(params: {
  taskId?: string;
  grade: string;
  title: string;
  taskType: 'fill_letters' | 'multi_choice' | 'text_cloze';
  questions: PlatformQuestion[];
}): Promise<string | null> {
  try {
    const res = await fetch(`${CLOUD_SYNC_URL}?action=save_custom_task`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        taskId: params.taskId,
        grade: params.grade,
        title: params.title,
        taskType: params.taskType,
        payload: { questions: params.questions },
      }),
      credentials: 'omit',
    });
    const data = await res.json();
    return data?.ok ? data.taskId : null;
  } catch {
    return null;
  }
}

export async function listCustomTasksFromCloud(
  grade?: string
): Promise<CustomTaskSummary[]> {
  try {
    const query = grade ? `&grade=${encodeURIComponent(grade)}` : '';
    const res = await fetch(`${CLOUD_SYNC_URL}?action=list_custom_tasks${query}`, {
      method: 'GET',
      credentials: 'omit',
    });
    const data = await res.json();
    return data?.ok && Array.isArray(data.tasks) ? data.tasks : [];
  } catch {
    return [];
  }
}

export async function getCustomTaskFromCloud(
  taskId: string
): Promise<CustomTaskFull | null> {
  try {
    const res = await fetch(
      `${CLOUD_SYNC_URL}?action=get_custom_task&taskId=${encodeURIComponent(taskId)}`,
      { method: 'GET', credentials: 'omit' }
    );
    const data = await res.json();
    return data?.ok ? data.task : null;
  } catch {
    return null;
  }
}

export async function sendAssignmentToCloud(params: {
  studentIds: string[];
  sourceType: 'bank' | 'sprint' | 'custom';
  sourceId: string;
  title: string;
}): Promise<Array<{ assignId: string; studentId: string }>> {
  try {
    const res = await fetch(`${CLOUD_SYNC_URL}?action=send_assignment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      credentials: 'omit',
    });
    const data = await res.json();
    return data?.ok && Array.isArray(data.assignments) ? data.assignments : [];
  } catch {
    return [];
  }
}

export async function listAssignmentsFromCloud(
  studentId?: string
): Promise<StudentAssignmentItem[]> {
  try {
    const query = studentId ? `&studentId=${encodeURIComponent(studentId)}` : '';
    const res = await fetch(`${CLOUD_SYNC_URL}?action=list_assignments${query}`, {
      method: 'GET',
      credentials: 'omit',
    });
    const data = await res.json();
    return data?.ok && Array.isArray(data.assignments) ? data.assignments : [];
  } catch {
    return [];
  }
}

export async function completeAssignmentInCloud(
  assignId: string,
  scorePercent: number
): Promise<boolean> {
  try {
    const res = await fetch(`${CLOUD_SYNC_URL}?action=complete_assignment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assignId, scorePercent }),
      credentials: 'omit',
      keepalive: true,
    });
    const data = await res.json();
    return Boolean(data?.ok);
  } catch {
    return false;
  }
}

export async function saveProfileToCloud(params: {
  profileId: string;
  displayName: string;
  grade: string;
  payload: CloudStudentPayload;
}): Promise<boolean> {
  try {
    const res = await fetch(CLOUD_SYNC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        profileId: params.profileId,
        displayName: params.displayName,
        grade: params.grade,
        payload: {
          ...params.payload,
          user: compactUserForCloud(params.payload.user),
        },
      }),
      credentials: 'omit',
    });
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data?.ok);
  } catch {
    return false;
  }
}
