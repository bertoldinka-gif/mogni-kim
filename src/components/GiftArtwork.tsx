import React from 'react';

interface GiftArtworkProps {
  giftId: string;
  fallbackEmoji?: string;
  className?: string;
}

export const GiftArtwork: React.FC<GiftArtworkProps> = ({
  giftId,
  fallbackEmoji = '🎁',
  className = 'w-20 h-20',
}) => {
  switch (giftId) {
    // 1. Маска Анонимуса (изумрудный неон)
   case 'hacker-mask-priceless':
    case 'bug-bounty-mask':
      return (
        <div
          className={`rounded-2xl bg-gradient-to-b from-emerald-950/85 to-slate-950 border border-emerald-400/50 flex items-center justify-center shadow-[0_0_24px_rgba(16,185,129,0.28)] ${className}`}
        >
          <svg
            viewBox="0 0 120 120"
            className="w-[78%] h-[78%] drop-shadow-[0_0_8px_rgba(52,211,153,0.75)]"
            fill="none"
          >
            <path
              d="M60 12C35 12 22 28 22 54C22 82 38 104 60 108C82 104 98 82 98 54C98 28 85 12 60 12Z"
              fill="#0A1412"
              stroke="#34D399"
              strokeWidth="3"
            />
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
            <path d="M35 49C40 45 48 45 53 49C48 52 40 52 35 49Z" fill="#34D399" />
            <path d="M85 49C80 45 72 45 67 49C72 52 80 52 85 49Z" fill="#34D399" />
            <path
              d="M60 46L57 65L63 65"
              stroke="#34D399"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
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
            <path
              d="M44 80C50 86 70 86 76 80"
              stroke="#6EE7B7"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path d="M60 88L56 101L60 105L64 101L60 88Z" fill="#34D399" />
          </svg>
        </div>
      );

    // 2. Золотое перо Пушкина (тёплое янтарно-золотое свечение)
    case 'pushkin-quill':
      return (
        <div
          className={`rounded-2xl bg-gradient-to-b from-amber-950/80 to-slate-950 border border-amber-400/50 flex items-center justify-center shadow-[0_0_24px_rgba(251,191,36,0.25)] ${className}`}
        >
          <svg
            viewBox="0 0 120 120"
            className="w-[78%] h-[78%] drop-shadow-[0_0_8px_rgba(251,191,36,0.75)]"
            fill="none"
          >
            {/* Чернильница */}
            <path
              d="M36 86H72L78 102H30L36 86Z"
              fill="#1C1408"
              stroke="#FBBF24"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <rect
              x="43"
              y="79"
              width="22"
              height="7"
              rx="2"
              fill="#1C1408"
              stroke="#FDE68A"
              strokeWidth="2.2"
            />
            {/* Перо */}
            <path
              d="M54 80C58 55 72 28 96 18C94 42 82 62 59 75"
              fill="#291D0A"
              stroke="#FBBF24"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Стержень пера и бородки */}
            <path
              d="M52 84C62 62 76 38 95 19"
              stroke="#FDE68A"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path d="M72 34L64 31" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
            <path d="M81 44L88 46" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
            <path d="M65 48L57 46" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
            {/* Искры вдохновения */}
            <circle cx="34" cy="34" r="2.2" fill="#FDE68A" />
            <circle cx="44" cy="22" r="1.6" fill="#FBBF24" />
            <circle cx="92" cy="70" r="2" fill="#FDE68A" />
          </svg>
        </div>
      );

    // 3. Тоник «Six-Seven» (неоновый циан + маджента)
    case 'tonic-67':
      return (
        <div
          className={`rounded-2xl bg-gradient-to-b from-cyan-950/85 to-slate-950 border border-cyan-400/50 flex items-center justify-center shadow-[0_0_24px_rgba(34,211,238,0.28)] ${className}`}
        >
          <svg
            viewBox="0 0 120 120"
            className="w-[78%] h-[78%] drop-shadow-[0_0_8px_rgba(34,211,238,0.75)]"
            fill="none"
          >
            {/* Трубочка */}
            <path
              d="M68 32L78 14L90 16"
              stroke="#F472B6"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Банка */}
            <rect
              x="38"
              y="32"
              width="44"
              height="70"
              rx="10"
              fill="#081822"
              stroke="#22D3EE"
              strokeWidth="3"
            />
            <path d="M38 42H82" stroke="#67E8F9" strokeWidth="2.2" />
            <path d="M38 92H82" stroke="#67E8F9" strokeWidth="2.2" />
            {/* Неоновая надпись 67 */}
            <text
              x="60"
              y="74"
              textAnchor="middle"
              fill="#F472B6"
              fontFamily="monospace"
              fontWeight="bold"
              fontSize="24"
            >
              67
            </text>
            {/* Пузырьки */}
            <circle cx="28" cy="48" r="2.5" stroke="#22D3EE" strokeWidth="2" />
            <circle cx="93" cy="60" r="3" stroke="#F472B6" strokeWidth="2" />
            <circle cx="30" cy="78" r="1.8" fill="#67E8F9" />
          </svg>
        </div>
      );

    // 4. Свиток Розенталя (магический фиолетово-индиговый неон)
    case 'rosenthal-scroll':
      return (
        <div
          className={`rounded-2xl bg-gradient-to-b from-violet-950/85 to-slate-950 border border-violet-400/50 flex items-center justify-center shadow-[0_0_24px_rgba(167,139,250,0.28)] ${className}`}
        >
          <svg
            viewBox="0 0 120 120"
            className="w-[78%] h-[78%] drop-shadow-[0_0_8px_rgba(167,139,250,0.75)]"
            fill="none"
          >
            {/* Полотно свитка */}
            <path
              d="M34 26H86V94H34V26Z"
              fill="#130D24"
              stroke="#A78BFA"
              strokeWidth="2.8"
            />
            {/* Верхний и нижний валики */}
            <rect
              x="26"
              y="20"
              width="68"
              height="10"
              rx="5"
              fill="#1E1438"
              stroke="#C4B5FD"
              strokeWidth="2.6"
            />
            <rect
              x="26"
              y="90"
              width="68"
              height="10"
              rx="5"
              fill="#1E1438"
              stroke="#C4B5FD"
              strokeWidth="2.6"
            />
            {/* Руны и строки правил */}
            <path d="M44 44H76" stroke="#C4B5FD" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M44 56H70" stroke="#A78BFA" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M44 68H76" stroke="#C4B5FD" strokeWidth="2.4" strokeLinecap="round" />
            {/* Сургучная печать «Р» */}
            <circle cx="72" cy="77" r="7" fill="#4C1D95" stroke="#F472B6" strokeWidth="2" />
          </svg>
        </div>
      );

    // 5. Ядерная кнопка ФИПИ (красно-оранжевый тревожный неон)
    case 'fipi-nuke':
      return (
        <div
          className={`rounded-2xl bg-gradient-to-b from-rose-950/85 to-slate-950 border border-rose-500/55 flex items-center justify-center shadow-[0_0_24px_rgba(244,63,94,0.3)] ${className}`}
        >
          <svg
            viewBox="0 0 120 120"
            className="w-[78%] h-[78%] drop-shadow-[0_0_8px_rgba(244,63,94,0.8)]"
            fill="none"
          >
            {/* Основание пульта */}
            <path
              d="M22 76H98L104 98H16L22 76Z"
              fill="#1C0B10"
              stroke="#FB7185"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Откидная защитная крышка */}
            <path
              d="M26 76L36 28H84L78 52"
              stroke="#FBBF24"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Большая красная кнопка */}
            <path
              d="M38 76V62C38 53 47 48 60 48C73 48 82 53 82 62V76"
              fill="#4C0519"
              stroke="#F43F5E"
              strokeWidth="3"
            />
            <ellipse cx="60" cy="58" rx="14" ry="4" stroke="#FDA4AF" strokeWidth="1.8" />
            {/* Полоски опасности */}
            <path d="M34 87H86" stroke="#FBBF24" strokeWidth="2.4" strokeDasharray="6 4" />
          </svg>
        </div>
      );

    // 6. Сова-хранитель ударений (неоновый индиго + золотые глаза)
    case 'orthoepy-owl':
      return (
        <div
          className={`rounded-2xl bg-gradient-to-b from-indigo-950/85 to-slate-950 border border-indigo-400/50 flex items-center justify-center shadow-[0_0_24px_rgba(129,140,248,0.28)] ${className}`}
        >
          <svg
            viewBox="0 0 120 120"
            className="w-[78%] h-[78%] drop-shadow-[0_0_8px_rgba(129,140,248,0.75)]"
            fill="none"
          >
            {/* Силуэт совы и ушки */}
            <path
              d="M34 24L45 34C50 31 70 31 75 34L86 24L84 48C88 56 88 78 76 92C68 100 52 100 44 92C32 78 32 56 36 48L34 24Z"
              fill="#0F1229"
              stroke="#818CF8"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Большие светящиеся глаза */}
            <circle cx="48" cy="58" r="11" fill="#1E1B4B" stroke="#FBBF24" strokeWidth="2.6" />
            <circle cx="72" cy="58" r="11" fill="#1E1B4B" stroke="#FBBF24" strokeWidth="2.6" />
            <circle cx="48" cy="58" r="5" fill="#FDE68A" />
            <circle cx="72" cy="58" r="5" fill="#FDE68A" />
            <circle cx="48" cy="58" r="2.2" fill="#0F1229" />
            <circle cx="72" cy="58" r="2.2" fill="#0F1229" />
            {/* Клюв */}
            <path
              d="M60 64L54 74L60 78L66 74L60 64Z"
              fill="#FBBF24"
              stroke="#FDE68A"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Лапки */}
            <path d="M50 96L48 104M50 96L54 104" stroke="#818CF8" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M70 96L68 104M70 96L74 104" stroke="#818CF8" strokeWidth="2.2" strokeLinecap="round" />
            {/* Знак ударения над головой */}
            <path d="M60 6L60 14" stroke="#FDE68A" strokeWidth="3" strokeLinecap="round" />
            <path d="M52 14L68 14" stroke="#FDE68A" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
      );

    // 7. Кристалл 100-балльника (ледяной голубой + фиолетовый неон)
    case 'hundred-crystal':
      return (
        <div
          className={`rounded-2xl bg-gradient-to-b from-sky-950/85 to-slate-950 border border-sky-400/55 flex items-center justify-center shadow-[0_0_26px_rgba(56,189,248,0.32)] ${className}`}
        >
          <svg
            viewBox="0 0 120 120"
            className="w-[78%] h-[78%] drop-shadow-[0_0_8px_rgba(56,189,248,0.75)]"
            fill="none"
          >
            {/* Внешний контур кристалла */}
            <path
              d="M60 10L96 36L104 74L60 110L16 74L24 36L60 10Z"
              fill="#081826"
              stroke="#38BDF8"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Внутренние грани */}
            <path d="M60 10L60 110" stroke="#7DD3FC" strokeWidth="2" />
            <path d="M24 36L60 56L96 36" stroke="#7DD3FC" strokeWidth="2" strokeLinejoin="round" />
            <path d="M16 74L60 56L104 74" stroke="#7DD3FC" strokeWidth="2" strokeLinejoin="round" />
            <path d="M60 56L60 110" stroke="#A78BFA" strokeWidth="1.8" />
            {/* Блик */}
            <path
              d="M38 36L46 48L40 52"
              stroke="#E0F2FE"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="86" cy="46" r="2.4" fill="#E0F2FE" />
            <circle cx="34" cy="78" r="2" fill="#A78BFA" />
          </svg>
        </div>
      );

    // 8. Виниловая пластинка «100 баллов на ЕГЭ» (неоновая фуксия + золото)
    case 'casablancas-vinyl-100':
      return (
        <div
          className={`rounded-2xl bg-gradient-to-b from-fuchsia-950/85 to-slate-950 border border-fuchsia-400/55 flex items-center justify-center shadow-[0_0_26px_rgba(232,121,249,0.32)] ${className}`}
        >
          <svg
            viewBox="0 0 120 120"
            className="w-[78%] h-[78%] drop-shadow-[0_0_8px_rgba(232,121,249,0.75)]"
            fill="none"
          >
            {/* Диск */}
            <circle cx="60" cy="60" r="46" fill="#1A0A24" stroke="#E879F9" strokeWidth="3" />
            {/* Дорожки винила */}
            <circle cx="60" cy="60" r="38" stroke="#C084FC" strokeWidth="1.4" />
            <circle cx="60" cy="60" r="31" stroke="#E879F9" strokeWidth="1.2" />
            <circle cx="60" cy="60" r="24" stroke="#C084FC" strokeWidth="1.2" />
            {/* Золотой пятак в центре */}
            <circle cx="60" cy="60" r="15" fill="#FBBF24" stroke="#FDE68A" strokeWidth="2.4" />
            <circle cx="60" cy="60" r="4" fill="#1A0A24" stroke="#FDE68A" strokeWidth="1.6" />
            {/* Блик на диске */}
            <path
              d="M28 42C36 32 48 26 60 25"
              stroke="#FDE68A"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="92" cy="76" r="2.2" fill="#F472B6" />
          </svg>
        </div>
      );

    default:
      return (
        <div
          className={`rounded-2xl bg-slate-900/90 border border-slate-700/70 flex items-center justify-center text-3xl ${className}`}
        >
          {fallbackEmoji}
        </div>
      );
  }
};
