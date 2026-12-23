import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Shield, ShieldAlert, Sparkles, Terminal, X } from 'lucide-react';
import { UserProfile } from '../types/platform';
import { loadUserGifts, OwnedGiftRecord, saveUserGifts } from '../data/giftsData';
import { updateUserProfile } from '../utils/storage';

interface BugBountyModalProps {
  user: UserProfile;
  onUserUpdated: (updated: UserProfile) => void;
}

// Указывайте никнейм (в любом регистре) и общее количество подарков, которое должно быть у ученика:
const HACKER_REWARDS: Record<string, number> = {
  'sadovnik_5267': 1,
  'Злата10': 1,
  'юл казьюл': 3,
  'солька': 1,
  'папочка': 1,
  'Андрей': 1
};

const HACKER_TITLE = 'Белый Хакер КИМ';
const GIFT_ID = 'hacker-mask-priceless';

export const BugBountyModal: React.FC<BugBountyModalProps> = ({
  user,
  onUserUpdated,
}) => {
  const normalizedNick = user.nickname.trim().toLowerCase();
  const isPreview =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('previewHacker') === '1';

  const targetCount = useMemo(() => {
    if (isPreview) return 1;
    const entry = Object.entries(HACKER_REWARDS).find(
      ([nick]) => nick.trim().toLowerCase() === normalizedNick
    );
    return entry ? entry[1] : 0;
  }, [isPreview, normalizedNick]);

  const [isOpen, setIsOpen] = useState(false);
  const [claimed, setClaimed] = useState(false);

    const ownerKey = user.id || user.nickname;

  useEffect(() => {
    if (isPreview) {
      setIsOpen(true);
      return;
    }
    if (targetCount <= 0) return;

    try {
      const fromUser = Array.isArray(user.gifts) ? user.gifts : [];
      const fromStorage = loadUserGifts(ownerKey);
      const merged = Array.from(
        new Map<string, OwnedGiftRecord>(
          [...fromUser, ...fromStorage].map((g) => [g.uid, g])
        ).values()
      );
      const ownedMasksCount = merged.filter((g) => g.giftId === GIFT_ID).length;
      const storageKey = `mogni_bug_bounty_wave_${targetCount}_${normalizedNick}`;
      const waveClaimed = localStorage.getItem(storageKey) === '1';

      if (!waveClaimed && ownedMasksCount < targetCount) {
        setIsOpen(true);
      }
    } catch {
      setIsOpen(true);
    }
  }, [isPreview, targetCount, normalizedNick, ownerKey, user.gifts]);

  if (!isOpen) return null;

  const handleClaim = () => {
    if (claimed) return;

    const fromUser = Array.isArray(user.gifts) ? user.gifts : [];
    const fromStorage = loadUserGifts(ownerKey);
    const currentGifts = Array.from(
      new Map<string, OwnedGiftRecord>(
        [...fromUser, ...fromStorage].map((g) => [g.uid, g])
      ).values()
    );
    const ownedMasksCount = currentGifts.filter((g) => g.giftId === GIFT_ID).length;
    let nextGifts = currentGifts;

    if (isPreview || ownedMasksCount < targetCount) {
      const nextSerial = ownedMasksCount + 1;
      const maskGift: OwnedGiftRecord = {
        uid: `bug_bounty_${Date.now()}`,
        giftId: GIFT_ID,
        serialNumber: nextSerial,
        purchasedAt: new Date().toLocaleDateString('ru-RU'),
        mentorId: null,
        mentorSignature:
          nextSerial > 1
            ? `Повторная награда (#${nextSerial}) от создателя платформы «могни КИМ» за неоценимый вклад в развитие сайта!`
            : 'Личная награда от создателя платформы «могни КИМ» за помощь в улучшении сайта и внимательность к деталям.',
      };
      nextGifts = [maskGift, ...currentGifts];
      saveUserGifts(ownerKey, nextGifts);
    }

    const currentTitles = Array.isArray(user.unlockedTitles)
      ? user.unlockedTitles
      : [];
    const nextTitles = currentTitles.includes(HACKER_TITLE)
      ? currentTitles
      : [...currentTitles, HACKER_TITLE];

    const persistedUser = updateUserProfile({
      ...user,
      gifts: nextGifts,
      unlockedTitles: nextTitles,
      activeTitle: HACKER_TITLE,
      antiBugShields: (user.antiBugShields ?? 0) + 3,
    });

    try {
      const storageKey = `mogni_bug_bounty_wave_${targetCount}_${normalizedNick}`;
      localStorage.setItem(storageKey, '1');
    } catch {
      // ignore
    }

    setClaimed(true);
    onUserUpdated(persistedUser);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-lg rounded-3xl border border-emerald-400/50 bg-[#050A0E] p-6 sm:p-8 shadow-[0_0_60px_rgba(16,185,129,0.25)] text-slate-100 overflow-hidden font-mono">
        {/* Фоновая матричная подсветка */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-60 h-60 rounded-full bg-emerald-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 w-60 h-60 rounded-full bg-cyan-500/15 blur-3xl"
        />

        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="Закрыть окно"
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-900/90 border border-emerald-500/30 text-emerald-400 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative z-10 space-y-5">
          {/* Верхняя строка терминала */}
          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <Terminal className="w-4 h-4 shrink-0" />
            <span>ROOT@MOGNI-KIM:~$ ./grant_bug_bounty.sh --user="{user.nickname}"</span>
          </div>

          {/* Авторская SVG-отрисовка маски Анонимуса в неоново-изумрудном стиле */}
          <div className="mx-auto w-28 h-28 rounded-2xl bg-gradient-to-b from-emerald-950/80 to-slate-950 border border-emerald-400/50 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.3)]">
            <svg
              viewBox="0 0 120 120"
              className="w-22 h-22 drop-shadow-[0_0_10px_rgba(52,211,153,0.75)]"
              fill="none"
            >
              {/* Контур маски */}
              <path
                d="M60 12C35 12 22 28 22 54C22 82 38 104 60 108C82 104 98 82 98 54C98 28 85 12 60 12Z"
                fill="#0A1412"
                stroke="#34D399"
                strokeWidth="3"
              />
              {/* Брови */}
              <path
                d="M34 42C40 36 49 36 54 41"
                stroke="#34D399"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M86 42C80 36 71 36 66 41"
                stroke="#34D399"
                strokeWidth="3"
                strokeLinecap="round"
              />
              {/* Прищуренные глаза */}
              <path
                d="M35 49C40 45 48 45 53 49C48 52 40 52 35 49Z"
                fill="#34D399"
              />
              <path
                d="M85 49C80 45 72 45 67 49C72 52 80 52 85 49Z"
                fill="#34D399"
              />
              {/* Тонкий нос */}
              <path
                d="M60 46L57 65L63 65"
                stroke="#34D399"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Усы с загнутыми вверх кончиками */}
              <path
                d="M60 72C53 72 47 76 38 71C36 70 35 67 37 65"
                stroke="#34D399"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M60 72C67 72 73 76 82 71C84 70 85 67 83 65"
                stroke="#34D399"
                strokeWidth="3"
                strokeLinecap="round"
              />
              {/* Ухмылка */}
              <path
                d="M44 80C50 86 70 86 76 80"
                stroke="#6EE7B7"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Эспаньолка на подбородке */}
              <path
                d="M60 88L56 101L60 105L64 101L60 88Z"
                fill="#34D399"
              />
            </svg>
          </div>

          <div className="text-center space-y-2 font-sans">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-xs font-bold tracking-wider uppercase text-emerald-300">
              <ShieldAlert className="w-3.5 h-3.5" />
              PRICELESS · BUG BOUNTY REWARD
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Благодарность от создателя сайта
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Привет, <strong className="text-emerald-300">{user.nickname}</strong>! Ты нашёл баг на платформе и помог сделать «могни КИМ» лучше. За такую внимательность тебе вручается эксклюзивная бесценная награда, которую невозможно купить ни за какие баллы.
            </p>
          </div>

                    {/* Состав награды */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-sans text-xs">
            <div className="p-3.5 rounded-2xl bg-emerald-950/35 border border-emerald-500/40 space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-300 font-bold">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Артефакт · Бесценно</span>
              </div>
              <p className="text-slate-200 font-medium">
                Маска Белого Хакера (Zero-Day Edition) с личной подписью автора на полку
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-cyan-950/35 border border-cyan-500/40 space-y-1">
              <div className="flex items-center gap-1.5 text-cyan-300 font-bold">
                <Award className="w-4 h-4 shrink-0" />
                <span>Легендарный титул</span>
              </div>
              <p className="text-slate-200 font-medium">
                Статус «{HACKER_TITLE}» в профиле и рейтинге
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-teal-950/35 border border-teal-400/40 space-y-1">
              <div className="flex items-center gap-1.5 text-teal-300 font-bold">
                <Shield className="w-4 h-4 shrink-0" />
                <span>Антибаг-щит · ×3</span>
              </div>
              <p className="text-slate-200 font-medium">
                3 заряда защиты: спасают от списания −15 XP при ошибке в заданиях
              </p>
            </div>
          </div>

          {!claimed ? (
            <button
              type="button"
              onClick={handleClaim}
              className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-400 hover:from-emerald-400 hover:to-cyan-300 text-slate-950 font-sans font-bold text-sm sm:text-base shadow-lg shadow-emerald-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Принять бесценную награду</span>
            </button>
          ) : (
            <div className="space-y-3 font-sans">
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs sm:text-sm text-emerald-200 text-center font-medium">
                Награда активирована! Маска Белого Хакера уже на твоей полке, титул «{HACKER_TITLE}» установлен, а 3 заряда Антибаг-щита готовы защищать твой XP.
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Вернуться в систему
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
