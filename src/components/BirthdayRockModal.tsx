import React, { useEffect, useRef, useState } from 'react';
import {
  Disc3,
  Gift,
  Music,
  Pause,
  Play,
  Sparkles,
  UserCheck,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { UserProfile } from '../types/platform';
import {
  getMentorSignatureForGift,
  loadUserGifts,
  OwnedGiftRecord,
  saveUserGifts,
} from '../data/giftsData';
import { updateUserProfile } from '../utils/storage';

interface BirthdayRockModalProps {
  user: UserProfile;
  onUserUpdated: (updated: UserProfile) => void;
}

const TARGET_NICKNAME = 'xiwerqzzz';
const CLAIM_STORAGE_KEY = 'mogni_bday_2026_claimed_v2_xiwerqzzz';
const AUDIO_SRC = `${import.meta.env.BASE_URL}strokes-bday.mp3`;

function isBirthdayWindowActive(): boolean {
  const now = new Date();
  const start = new Date(2026, 11, 11, 0, 0, 0);
  const end = new Date(2027, 0, 31, 23, 59, 59);
  return now >= start && now <= end;
}

export const BirthdayRockModal: React.FC<BirthdayRockModalProps> = ({
  user,
  onUserUpdated,
}) => {
  const isPreviewMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('previewBday') === '1';

  const isTargetUser =
    isPreviewMode ||
    user.nickname.trim().toLowerCase() === TARGET_NICKNAME.toLowerCase();

  const [isOpen, setIsOpen] = useState(false);
  const [openedEnvelope, setOpenedEnvelope] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (isPreviewMode) {
      setIsOpen(true);
      return;
    }
    if (!isTargetUser || !isBirthdayWindowActive()) return;
    try {
      const alreadyClaimed = localStorage.getItem(CLAIM_STORAGE_KEY) === '1';
      const existingGifts = loadUserGifts(user.id);
      const hasVinyl = existingGifts.some(
        (g) => g.giftId === 'casablancas-vinyl-100'
      );
      const hasMentor =
        Array.isArray(user.unlockedMentors) &&
        user.unlockedMentors.includes('casablancas');

      if (!alreadyClaimed && (!hasVinyl || !hasMentor)) {
        setIsOpen(true);
      }
    } catch {
      setIsOpen(true);
    }
  }, [isPreviewMode, isTargetUser, user.id, user.unlockedMentors]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, []);

  if (!isOpen) return null;

  const startMusic = () => {
    if (!audioRef.current) {
      const audio = new Audio(AUDIO_SRC);
      audio.loop = true;
      audio.volume = 0.65;
      audioRef.current = audio;
    }
    audioRef.current
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  };

  const stopMusic = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
  };

  const handleOpenEnvelope = () => {
    setOpenedEnvelope(true);
    startMusic();
  };

  const handleToggleMusic = () => {
    if (isPlaying) {
      stopMusic();
    } else {
      startMusic();
    }
  };

    const handleClaimGifts = () => {
    if (claimed) return;

    // 1. Выдаём эксклюзивный винил «100 баллов на ЕГЭ» на полку по user.id
    const currentGifts = loadUserGifts(user.id);
    const alreadyHasVinyl = currentGifts.some(
      (g) => g.giftId === 'casablancas-vinyl-100'
    );
    if (!alreadyHasVinyl) {
      const vinylRecord: OwnedGiftRecord = {
        uid: `bday_vinyl_${Date.now()}`,
        giftId: 'casablancas-vinyl-100',
        serialNumber: 1,
        purchasedAt: new Date().toLocaleDateString('ru-RU'),
        mentorId: 'casablancas',
        mentorSignature: getMentorSignatureForGift(
          'casablancas',
          'Джулиан Касабланкос'
        ),
      };
      saveUserGifts(user.id, [vinylRecord, ...currentGifts]);
    }

    // 2. Начисляем +500 XP, открываем наставника Касабланкоса и сохраняем в localStorage + YDB
    const currentUnlocked = Array.isArray(user.unlockedMentors)
      ? user.unlockedMentors
      : [];
    const nextUnlocked = currentUnlocked.includes('casablancas')
      ? currentUnlocked
      : [...currentUnlocked, 'casablancas'];

    const persistedUser = updateUserProfile({
      ...user,
      xp: (user.xp ?? 0) + 500,
      unlockedMentors: nextUnlocked,
      activeMentorId: 'casablancas',
    });

    try {
      localStorage.setItem(CLAIM_STORAGE_KEY, '1');
    } catch {
      // ignore
    }

    setClaimed(true);
    onUserUpdated(persistedUser);
  };

  const handleClose = () => {
    stopMusic();
    setIsOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg rounded-3xl border border-cyan-400/40 bg-gradient-to-br from-[#0B1124] via-[#131936] to-[#090D1A] p-6 sm:p-8 shadow-[0_0_50px_rgba(34,211,238,0.22)] text-slate-100 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-cyan-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-20 w-56 h-56 rounded-full bg-violet-600/25 blur-3xl"
        />

        <button
          type="button"
          onClick={handleClose}
          aria-label="Закрыть поздравление"
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {!openedEnvelope ? (
          <div className="relative z-10 text-center space-y-5 py-4">
            <div className="mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500/25 to-violet-600/25 border border-cyan-400/50 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Disc3
                className="w-10 h-10 text-cyan-300 animate-spin"
                style={{ animationDuration: '6s' }}
              />
            </div>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-xs font-semibold text-cyan-200">
                <Sparkles className="w-3.5 h-3.5" />
                Backstage Pass · 11 декабря
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                С Днём рождения, {user.nickname}!
              </h2>
              <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                Для тебя пришёл секретный бэкстейдж-конверт из Нью-Йорка с виниловой пластинкой и особым гостем тренажёра.
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenEnvelope}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-white font-semibold text-sm sm:text-base shadow-lg shadow-cyan-500/25 transition-all cursor-pointer"
            >
              <Music className="w-5 h-5" />
              <span>Открыть открытку и включить трек</span>
            </button>
          </div>
        ) : (
          <div className="relative z-10 space-y-5">
            <div className="flex items-center justify-between gap-3 pr-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center font-display font-bold text-cyan-200 text-lg">
                  ДК
                </div>
                <div>
                  <div className="text-xs text-cyan-300 font-semibold">
                    Специальный гость
                  </div>
                  <div className="font-display font-bold text-white text-base sm:text-lg">
                    Джулиан Касабланкос
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleToggleMusic}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-xs font-semibold text-cyan-200 cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Пауза</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>The Strokes</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#080B14]/85 border border-slate-800 space-y-2 text-sm text-slate-200 leading-relaxed">
              <p className="font-semibold text-white">
                «Хэй, {user.nickname}! С Днём рождения!»
              </p>
              <p>
                Пусть этот год звучит мощно, как лучший концерт в Нью-Йорке, а каждый вариант ЕГЭ и любая ловушка ФИПИ проходятся на одном дыхании — без единой фальшивой ноты.
              </p>
              <p className="text-cyan-200/90">
                Теперь я в твоей команде наставников. Забирай праздничный дроп и погнали за соткой!
              </p>
            </div>

                       <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-900/90 border border-cyan-500/30 flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-cyan-300 font-semibold">
                  <Gift className="w-4 h-4" />
                  <span>Винил #1</span>
                </div>
                <span className="text-slate-300">
                  Пластинка «100 баллов на ЕГЭ» на полку
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/90 border border-amber-500/30 flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-amber-300 font-semibold">
                  <Zap className="w-4 h-4" />
                  <span>+500 XP</span>
                </div>
                <span className="text-slate-300">
                  Праздничный бонус на баланс
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/90 border border-violet-500/30 flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-violet-300 font-semibold">
                  <UserCheck className="w-4 h-4" />
                  <span>Наставник</span>
                </div>
                <span className="text-slate-300">
                  Джулиан Касабланкос открыт!
                </span>
              </div>
            </div>

            {!claimed ? (
              <button
                type="button"
                onClick={handleClaimGifts}
                className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-sm sm:text-base shadow-lg shadow-emerald-500/20 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Volume2 className="w-5 h-5" />
                <span>Забрать винил, +500 XP и наставника!</span>
              </button>
            ) : (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs sm:text-sm text-emerald-200 text-center font-medium">
                  Подарки зачислены! Виниловая пластинка #1 уже на твоей полке, +500 XP на балансе, а Джулиан Касабланкос выбран наставником!
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Вернуться в тренажёр
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

