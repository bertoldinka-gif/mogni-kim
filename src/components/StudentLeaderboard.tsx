import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Crown,
  Flame,
  Gift,
  Medal,
  RefreshCw,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { GIFT_CATALOG, OwnedGiftRecord } from '../data/giftsData';
import { MENTORS } from '../data/petsData';
import { GRADE_LABELS } from '../data/curriculum';
import { GradeLevel, UserProfile } from '../types/platform';
import {
  CloudStudentSummary,
  listStudentsFromCloud,
} from '../utils/cloudSync';
import { MentorAvatar } from './MentorAvatar';
import { ensureRestoredStudentGifts } from '../utils/storage';

interface StudentLeaderboardProps {
  currentUser: UserProfile;
}

interface RankedStudent {
  profileId: string;
  displayName: string;
  grade: GradeLevel;
  streak: number;
  xp: number;
  totalCorrect: number;
  giftsCount: number;
  giftsValue: number;
  ratingScore: number;
  activeMentorId: string | null;
  activeTitle: string;
  isCurrentUser: boolean;
}

const GIFT_PRICE_MAP = new Map<string, number>(
  GIFT_CATALOG.map((item) => [item.id, item.cost])
);

const GIFT_META_MAP = new Map(
  GIFT_CATALOG.map((item) => [item.id, item])
);

function calculateGiftsValue(gifts: OwnedGiftRecord[]): number {
  let total = 0;
  for (const g of gifts) {
    const meta = GIFT_META_MAP.get(g.giftId);
    const basePrice =
      !meta || meta.cost === 0 || meta.cost >= 9000 ? 1500 : meta.cost;
    const upgradeBonus = g.upgraded ? 500 : 0;
    total += basePrice + upgradeBonus;
  }
  return total;
}

export const StudentLeaderboard: React.FC<StudentLeaderboardProps> = ({
  currentUser,
}) => {
  const [students, setStudents] = useState<CloudStudentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [gradeFilter, setGradeFilter] = useState<'all' | GradeLevel>('all');

  const loadLeaderboard = async () => {
    setLoading(true);
    try {
      const list = await listStudentsFromCloud();
      setStudents(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadLeaderboard();
  }, []);

  const rankedList = useMemo<RankedStudent[]>(() => {
    const rows: RankedStudent[] = [];

       for (const st of students) {
      const u = st.payload?.user;
      if (!u) continue;
const enrichedUser = ensureRestoredStudentGifts({
  ...u,
  nickname: u.nickname || st.displayName || st.profileId,
  gifts: Array.isArray(st.payload?.gifts) && st.payload.gifts.length > 0
    ? st.payload.gifts
    : u.gifts,
});

      const normalizedId = (st.profileId || '').trim().toLowerCase();
      const normalizedNick = (u.nickname || '').trim().toLowerCase();
      if (normalizedId === 'солька' || normalizedNick === 'солька') continue;

      const isMe =
        normalizedId === currentUser.nickname.trim().toLowerCase() ||
        normalizedNick === currentUser.nickname.trim().toLowerCase();

      const streak = Math.max(0, isMe ? currentUser.streak : u.streak ?? 0);
      const xp = Math.max(0, isMe ? currentUser.xp : u.xp ?? 0);
      const totalCorrect = Math.max(
        0,
        isMe ? currentUser.totalCorrect : u.totalCorrect ?? 0
      );

            const rawGifts = isMe
        ? currentUser.gifts ?? enrichedUser.gifts ?? []
        : enrichedUser.gifts ?? [];
      const giftsArray = Array.isArray(rawGifts) ? rawGifts : [];
      const giftsValue = calculateGiftsValue(giftsArray);

      const ratingScore =
        xp * 1 + totalCorrect * 10 + streak * 50 + giftsValue;

      const grade = (
        isMe ? currentUser.grade : u.grade || st.grade || 'ege'
      ) as GradeLevel;

      rows.push({
        profileId: st.profileId,
        displayName: st.displayName || u.nickname || st.profileId,
        grade,
        streak,
        xp,
        totalCorrect,
        giftsCount: giftsArray.length,
        giftsValue,
        ratingScore,
        activeMentorId: isMe
          ? currentUser.activeMentorId ?? null
          : u.activeMentorId ?? null,
        activeTitle: isMe
          ? currentUser.activeTitle || 'Новичок ФИПИ'
          : u.activeTitle || 'Новичок ФИПИ',
        isCurrentUser: isMe,
      });
    }

    const filtered =
      gradeFilter === 'all'
        ? rows
        : rows.filter((r) => r.grade === gradeFilter);

    return filtered.sort((a, b) => b.ratingScore - a.ratingScore);
  }, [students, currentUser, gradeFilter]);

  const topThree = rankedList.slice(0, 3);
  const myRankIndex = rankedList.findIndex((r) => r.isCurrentUser);

  const filterOptions: Array<{ id: 'all' | GradeLevel; label: string }> = [
    { id: 'all', label: 'Все ученики' },
    { id: 'grades_2_4', label: '2–4 классы' },
    { id: 'grades_5_6', label: '5–6 классы' },
    { id: 'grades_7_8', label: '7–8 классы' },
    { id: 'oge', label: 'ОГЭ' },
    { id: 'ege', label: 'ЕГЭ' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-amber-950/40 via-[#111827]/90 to-violet-950/40 border border-amber-500/30">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-xs font-semibold text-amber-200">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>Зал славы «могни КИМ»</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Рейтинг учеников
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Общий балл складывается из{' '}
            <strong className="text-violet-300">XP (×1)</strong>,{' '}
            <strong className="text-emerald-300">
              решённых заданий (×10)
            </strong>
            ,{' '}
            <strong className="text-amber-300">
              дней непрерывного стрика (×50)
            </strong>{' '}
            и{' '}
            <strong className="text-cyan-300">
              стоимости коллекции подарков
            </strong>
            .
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-center">
          {myRankIndex !== -1 && (
            <div className="px-3.5 py-2 rounded-xl bg-violet-600/20 border border-violet-400/40 text-right">
              <div className="text-[11px] text-violet-300">Ваше место</div>
              <div className="font-display text-lg font-bold text-white">
                #{myRankIndex + 1}{' '}
                <span className="text-xs font-normal text-slate-400">
                  из {rankedList.length}
                </span>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => void loadLeaderboard()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700 hover:border-amber-400/50 text-xs font-medium text-slate-200 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Обновить</span>
          </button>
        </div>
      </div>

      {/* Grade filter tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {filterOptions.map((tab) => {
          const active = gradeFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setGradeFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-sm'
                  : 'bg-[#111827]/70 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="p-10 rounded-2xl bg-[#111827]/70 border border-slate-800 text-center text-sm text-slate-400">
          Загружаем таблицу лидеров из облака...
        </div>
      ) : rankedList.length === 0 ? (
        <div className="p-10 rounded-2xl bg-[#111827]/70 border border-slate-800 text-center text-sm text-slate-400">
          В выбранной категории пока нет участников.
        </div>
      ) : (
        <>
          {/* Top-3 Podium */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topThree.map((st, idx) => {
              const mentor = MENTORS.find((m) => m.id === st.activeMentorId);
              const medalStyles =
                idx === 0
                  ? 'from-amber-500/20 via-[#111827] to-yellow-900/20 border-amber-400/60 shadow-[0_0_25px_rgba(245,158,11,0.18)]'
                  : idx === 1
                  ? 'from-slate-400/15 via-[#111827] to-slate-800/40 border-slate-400/50'
                  : 'from-orange-700/20 via-[#111827] to-amber-950/30 border-orange-500/40';

              return (
                <div
                  key={st.profileId}
                  className={`relative p-5 rounded-2xl bg-gradient-to-br border ${medalStyles} flex flex-col justify-between gap-4`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {mentor ? (
                        <MentorAvatar
                          mentor={mentor}
                          size="md"
                          className="shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-xl bg-slate-800/90 border border-slate-700 flex items-center justify-center font-display font-bold text-base text-slate-200 shrink-0">
                          {st.displayName.slice(0, 1).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-display font-bold text-base text-white">
                            {st.displayName}
                          </span>
                          {st.isCurrentUser && (
                            <span className="px-1.5 py-0.5 rounded bg-violet-500/25 text-[10px] font-bold text-violet-200">
                              Вы
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400">
                          {st.activeTitle}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {GRADE_LABELS[st.grade] ?? st.grade}
                        </div>
                      </div>
                    </div>

                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-display font-bold text-sm shrink-0 ${
                        idx === 0
                          ? 'bg-amber-400 text-slate-950'
                          : idx === 1
                          ? 'bg-slate-300 text-slate-950'
                          : 'bg-orange-400 text-slate-950'
                      }`}
                    >
                      {idx === 0 ? (
                        <Crown className="w-5 h-5" />
                      ) : idx === 1 ? (
                        <Medal className="w-5 h-5" />
                      ) : (
                        <Medal className="w-5 h-5" />
                      )}
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <div className="text-[11px] uppercase tracking-wide text-slate-400">
                        Рейтинг
                      </div>
                      <div className="font-display text-2xl font-bold text-white">
                        {st.ratingScore.toLocaleString('ru-RU')}
                      </div>
                    </div>
                    <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] font-semibold text-amber-200">
                      <Flame className="w-3.5 h-3.5 text-amber-400" />
                      <span>{st.streak} дн.</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-900/70 border border-slate-800">
                      <Zap className="w-3.5 h-3.5 text-violet-400" />
                      <div className="text-[11px] text-slate-300">
                        {st.xp.toLocaleString('ru-RU')} XP
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-900/70 border border-slate-800">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <div className="text-[11px] text-slate-300">
                        {st.totalCorrect.toLocaleString('ru-RU')}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-900/70 border border-slate-800 col-span-2">
                      <Gift className="w-3.5 h-3.5 text-cyan-400" />
                      <div className="text-[11px] text-slate-300">
                        {st.giftsValue.toLocaleString('ru-RU')} XP /{' '}
                        {st.giftsCount} шт.
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Full Table */}
          <div className="overflow-x-auto rounded-2xl bg-[#111827]/70 border border-slate-800">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-left text-[11px] uppercase tracking-wide text-slate-400">
                  <th className="px-4 py-3 font-semibold">Место</th>
                  <th className="px-4 py-3 font-semibold">Ученик</th>
                  <th className="px-4 py-3 font-semibold">Стрик</th>
                  <th className="px-4 py-3 font-semibold">Опыт</th>
                  <th className="px-4 py-3 font-semibold">Решено</th>
                  <th className="px-4 py-3 font-semibold">Подарки</th>
                  <th className="px-4 py-3 font-semibold text-right">
                    Общий балл
                  </th>
                </tr>
              </thead>
              <tbody>
                {rankedList.map((st, idx) => {
                  const mentor = MENTORS.find(
                    (m) => m.id === st.activeMentorId
                  );
                  return (
                    <tr
                      key={st.profileId}
                      className={`border-b border-slate-800/70 last:border-b-0 ${
                        st.isCurrentUser
                          ? 'bg-violet-600/15 border-violet-500/40'
                          : 'hover:bg-slate-900/50'
                      }`}
                    >
                      <td className="px-4 py-3">
                        {idx === 0 ? (
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-400 text-slate-950">
                            <Crown className="w-4 h-4" />
                          </span>
                        ) : idx === 1 ? (
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-300 text-slate-950">
                            <Medal className="w-4 h-4" />
                          </span>
                        ) : idx === 2 ? (
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-orange-400 text-slate-950">
                            <Medal className="w-4 h-4" />
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-slate-400">
                            #{idx + 1}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          {mentor ? (
                            <MentorAvatar
                              mentor={mentor}
                              size="sm"
                              className="shrink-0"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-display font-bold text-xs text-slate-200 shrink-0">
                              {st.displayName.slice(0, 1).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-white">
                                {st.displayName}
                              </span>
                              {st.isCurrentUser && (
                                <span className="px-1.5 py-0.5 rounded bg-violet-500/25 text-[10px] font-bold text-violet-200">
                                  Вы
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {st.activeTitle}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {GRADE_LABELS[st.grade] ?? st.grade}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-amber-300">
                          <Flame className="w-3.5 h-3.5" />
                          {st.streak} дн.
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-violet-300">
                          <Zap className="w-3.5 h-3.5" />
                          {st.xp.toLocaleString('ru-RU')}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {st.totalCorrect.toLocaleString('ru-RU')}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {st.giftsValue > 0 ? (
                          <span className="inline-flex items-center gap-1 text-cyan-300">
                            <Gift className="w-3.5 h-3.5" />
                            {st.giftsValue.toLocaleString('ru-RU')} XP /{' '}
                            {st.giftsCount} шт.
                          </span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="font-display font-bold text-white">
                          {st.ratingScore.toLocaleString('ru-RU')}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};
