import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Award, Calendar, Coins, Gift, Hash, Sparkles, X, Zap } from 'lucide-react';
import { getGiftSellPrice } from '../utils/storage';
import {
  GIFT_CATALOG,
  GIFT_UPGRADE_COST,
  GIFT_UPGRADE_RARITIES,
  OwnedGiftRecord,
  loadUserGifts,
} from '../data/giftsData';
import { getMentorById } from '../data/petsData';
import { UserProfile } from '../types/platform';
import { HackerMaskIcon } from './HackerMaskIcon';
import { GiftArtwork } from './GiftArtwork';

interface GiftsShelfProps {
  user: UserProfile;
  onUpgradeGift?: (giftUid: string) => { ok: boolean; error?: string };
  onSellGift?: (giftUid: string) => { ok: boolean; earnedXp?: number; error?: string };
}

export const GiftsShelf: React.FC<GiftsShelfProps> = ({
  user,
  onUpgradeGift,
  onSellGift,
}) => {
   const resolveGifts = (): OwnedGiftRecord[] => {
    const byId = user.id ? loadUserGifts(user.id) : [];
    const byNick = user.nickname ? loadUserGifts(user.nickname) : [];
    const fromUser = Array.isArray(user.gifts) ? user.gifts : [];
    return Array.from(
      new Map<string, OwnedGiftRecord>(
        [...fromUser, ...byId, ...byNick]
          .filter((g): g is OwnedGiftRecord => Boolean(g && g.uid))
          .map((g) => [g.uid, g])
      ).values()
    );
  };

  const [ownedGifts, setOwnedGifts] = useState<OwnedGiftRecord[]>(() =>
    resolveGifts()
  );
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [upgradeError, setUpgradeError] = useState<string | null>(null);
  const [confirmSell, setConfirmSell] = useState(false);

  useEffect(() => {
    setOwnedGifts(resolveGifts());
  }, [user.id, user.nickname, user.xp, user.gifts]);

  const selectedRecord = ownedGifts.find((g) => g.uid === selectedUid) ?? null;
  const selectedMeta = selectedRecord
    ? GIFT_CATALOG.find((c) => c.id === selectedRecord.giftId)
    : null;
  const selectedRarity = selectedRecord?.upgraded
    ? GIFT_UPGRADE_RARITIES.find((r) => r.id === selectedRecord.upgraded?.rarityId)
    : null;

  const handleUpgradeClick = () => {
    if (!selectedRecord || !onUpgradeGift || isUpgrading) return;
    setUpgradeError(null);
    setIsUpgrading(true);

    window.setTimeout(() => {
      const res = onUpgradeGift(selectedRecord.uid);
      setIsUpgrading(false);
      if (!res.ok) {
        setUpgradeError(res.error ?? 'Не удалось улучшить подарок.');
        return;
      }
      setOwnedGifts(resolveGifts());
    }, 650);
  };

  const selectedSellPrice = selectedRecord
    ? getGiftSellPrice(selectedRecord.giftId, Boolean(selectedRecord.upgraded))
    : 0;

  const handleSellClick = () => {
    if (!selectedRecord || !onSellGift || isUpgrading) return;
    if (!confirmSell) {
      setConfirmSell(true);
      return;
    }
    const res = onSellGift(selectedRecord.uid);
    if (!res.ok) {
      setUpgradeError(res.error ?? 'Не удалось продать подарок.');
      setConfirmSell(false);
      return;
    }
    setConfirmSell(false);
    setSelectedUid(null);
    setOwnedGifts(resolveGifts());
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-900/75 backdrop-blur-md border border-slate-800/80 space-y-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-300">
            <Gift className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display text-sm sm:text-base font-bold text-white">
              Полка коллекционных подарков
            </h3>
            <p className="text-[11px] text-slate-400">
              Нажмите на подарок, чтобы открыть карточку или улучшить его до редкого NFT-статуса
            </p>
          </div>
        </div>
        <span className="font-mono-num text-xs px-2.5 py-1 rounded-lg bg-slate-950/70 border border-slate-800 text-slate-300 shrink-0">
          {ownedGifts.length} шт.
        </span>
      </div>

      {ownedGifts.length === 0 ? (
        <div className="p-4 rounded-xl bg-[#080B14]/60 border border-dashed border-slate-800 text-center text-xs text-slate-400">
          На вашей полке пока пусто. Загляните в{' '}
          <span className="text-amber-300 font-medium">Магазин → Витрина подарков</span>, чтобы
          забрать первый трофей!
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
          {ownedGifts.map((item) => {
            const meta = GIFT_CATALOG.find((c) => c.id === item.giftId);
            if (!meta) return null;
            const rarity = item.upgraded
              ? GIFT_UPGRADE_RARITIES.find((r) => r.id === item.upgraded?.rarityId)
              : null;

                       const isLightCard = rarity?.id === 'white';

            return (
              <button
                key={item.uid}
                type="button"
                onClick={() => {
                  setUpgradeError(null);
                  setSelectedUid(item.uid);
                }}
                className={`group relative p-3 rounded-xl border text-center transition-all duration-200 cursor-pointer flex flex-col items-center justify-between gap-1.5 ${
                  rarity
                    ? `${rarity.cardBg} ${rarity.borderGlow} hover:scale-[1.03]`
                    : 'bg-[#080B14]/80 border-slate-800 hover:border-violet-500/50 hover:bg-slate-900'
                }`}
              >
                <span
                  className={`font-mono-num text-[10px] self-end ${
                    isLightCard ? 'text-slate-600 font-semibold' : 'text-slate-400'
                  }`}
                >
                  #{item.serialNumber}
                </span>
                <div className="group-hover:scale-110 transition-transform flex items-center justify-center">
                  <GiftArtwork
                    giftId={meta.id}
                    fallbackEmoji={meta.emoji}
                    className="w-11 h-11 sm:w-12 sm:h-12"
                  />
                </div>
                <span
                  className={`text-[11px] line-clamp-1 w-full ${
                    isLightCard
                      ? 'font-bold text-slate-900'
                      : 'font-medium text-slate-200'
                  }`}
                >
                  {meta.name}
                </span>
                {rarity && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border ${rarity.badgeColor}`}
                  >
                    ✨ {rarity.patternSymbol}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Telegram-style Gift Card Modal */}
      {createPortal(
        <AnimatePresence>
          {selectedRecord && selectedMeta && (
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto"
              onClick={() => setSelectedUid(null)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 8 }}
                onClick={(e) => e.stopPropagation()}
                className={
                  'relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border p-6 space-y-5 ' +
                  (selectedRarity
                    ? selectedRarity.cardBg + ' ' + selectedRarity.borderGlow
                    : 'bg-slate-900 border-slate-700/90 shadow-2xl')
                }
              >
                                <button
                  type="button"
                  onClick={() => setSelectedUid(null)}
                  className={`absolute top-4 right-4 p-1.5 rounded-lg transition-colors cursor-pointer ${
                    selectedRarity?.id === 'white'
                      ? 'bg-slate-900/10 hover:bg-slate-900/20 text-slate-700 hover:text-slate-950'
                      : 'bg-black/30 hover:bg-black/50 text-slate-300 hover:text-white'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="flex flex-col items-center text-center space-y-2 pt-1">
                  <motion.div
                    animate={
                      isUpgrading
                        ? { rotate: [0, -12, 12, -10, 10, 0], scale: [1, 1.18, 0.95, 1.15, 1] }
                        : { rotate: 0, scale: 1 }
                    }
                    transition={{ duration: 0.6 }}
                    className="flex items-center justify-center"
                  >
                    <GiftArtwork
                      giftId={selectedMeta.id}
                      fallbackEmoji={selectedMeta.emoji}
                      className="w-24 h-24"
                    />
                  </motion.div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 font-mono-num text-xs px-2.5 py-0.5 rounded-full border ${
                        selectedRarity?.id === 'white'
                          ? 'bg-slate-900/10 border-slate-300 text-slate-800 font-semibold'
                          : 'bg-black/40 border-white/15 text-slate-200'
                      }`}
                    >
                      <Hash className="w-3 h-3 text-amber-500" />
                      Экземпляр #{selectedRecord.serialNumber}
                                       <span
                      className={`inline-flex items-center gap-1 font-mono-num text-xs px-2.5 py-0.5 rounded-full border ${
                        selectedRarity?.id === 'white'
                          ? 'bg-white/90 border-slate-300 text-slate-900 font-semibold shadow-xs'
                          : 'bg-black/40 border-white/15 text-slate-200'
                      }`}
                    >
                        <Sparkles className="w-3 h-3" />
                        {selectedRarity.name}
                      </span>
                    )}
                  </div>

                  <h4
                    className={`font-display text-xl font-bold ${
                      selectedRarity?.id === 'white'
                        ? 'text-slate-900'
                        : 'text-white'
                    }`}
                  >
                    {selectedMeta.name}
                  </h4>
                  <p
                    className={`text-xs leading-relaxed ${
                      selectedRarity?.id === 'white'
                        ? 'text-slate-700'
                        : 'text-slate-300'
                    }`}
                  >
                    {selectedMeta.description}
                  </p>
                </div>

                               {/* Metadata Table */}
                <div
                  className={`rounded-xl border p-3.5 space-y-2.5 text-xs ${
                    selectedRarity?.id === 'white'
                      ? 'bg-slate-900/5 border-slate-300/90'
                      : 'bg-black/40 border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`flex items-center gap-1.5 ${
                        selectedRarity?.id === 'white'
                          ? 'text-slate-600 font-medium'
                          : 'text-slate-400'
                      }`}
                    >
                      <Calendar
                        className={`w-3.5 h-3.5 ${
                          selectedRarity?.id === 'white'
                            ? 'text-violet-600'
                            : 'text-violet-400'
                        }`}
                      />
                      Дата получения:
                    </span>
                    <span
                      className={`font-mono-num font-semibold ${
                        selectedRarity?.id === 'white'
                          ? 'text-slate-900'
                          : 'text-slate-200'
                      }`}
                    >
                      {selectedRecord.purchasedAt}
                    </span>
                  </div>

                  <div
                    className={`pt-2 border-t space-y-1 ${
                      selectedRarity?.id === 'white'
                        ? 'border-slate-300/80'
                        : 'border-white/10'
                    }`}
                  >
                    <span
                      className={`flex items-center gap-1.5 ${
                        selectedRarity?.id === 'white'
                          ? 'text-slate-600 font-medium'
                          : 'text-slate-400'
                      }`}
                    >
                      <Award
                        className={`w-3.5 h-3.5 ${
                          selectedRarity?.id === 'white'
                            ? 'text-amber-600'
                            : 'text-amber-400'
                        }`}
                      />
                      Подпись наставника (
                      {getMentorById(selectedRecord.mentorId)?.name ?? 'Хранитель'}):
                    </span>
                    <p
                      className={`italic leading-relaxed ${
                        selectedRarity?.id === 'white'
                          ? 'text-slate-800 font-medium'
                          : 'text-slate-200'
                      }`}
                    >
                      {selectedRecord.mentorSignature}
                    </p>
                  </div>
                </div>

                              {/* Upgraded Legend or Upgrade CTA */}
                {selectedRecord.upgraded ? (
                  <div
                    className={`rounded-xl border p-4 space-y-2 ${
                      selectedRarity?.id === 'white'
                        ? 'bg-slate-900/90 border-slate-300 shadow-sm'
                        : 'bg-black/50 border-amber-400/35'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                      <Sparkles className="w-4 h-4" />
                      <span>Коллекционная легенда артефакта</span>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      {selectedRecord.upgraded.legend}
                    </p>
                  </div>
                ) : (
                  onUpgradeGift && (
                    <div className="space-y-2">
                      <button
                        type="button"
                        disabled={isUpgrading || user.xp < GIFT_UPGRADE_COST}
                        onClick={handleUpgradeClick}
                        className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-fuchsia-600 to-cyan-600 hover:from-amber-400 hover:to-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed text-xs sm:text-sm font-bold text-white shadow-lg shadow-fuchsia-950/40 transition-all cursor-pointer flex items-center justify-center gap-2"
                      >
                        <span>
                          {isUpgrading
                            ? 'Перековываем артефакт...'
                            : user.xp < GIFT_UPGRADE_COST
                            ? 'Нужно ' + GIFT_UPGRADE_COST + ' XP для улучшения'
                            : 'Улучшить за ' + GIFT_UPGRADE_COST + ' XP ✨'}
                        </span>
                      </button>

                      {upgradeError && (
                        <p className="text-[11px] text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
                          {upgradeError}
                        </p>
                      )}

                      <p className="text-[11px] text-slate-400 text-center">
                        Ваш баланс: {user.xp} XP
                      </p>
                    </div>
                  )
                )}

                {/* Кнопка продажи подарка */}
                {onSellGift && selectedRecord.giftId !== 'hacker-mask-priceless' && (
                  <div
                    className={`pt-2 border-t ${
                      selectedRarity?.id === 'white'
                        ? 'border-slate-300'
                        : 'border-white/10'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={isUpgrading}
                      onClick={handleSellClick}
                      className={`w-full py-2.5 px-4 rounded-xl border text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        confirmSell
                          ? 'bg-rose-600/90 border-rose-400 text-white shadow-lg shadow-rose-950/50'
                          : 'bg-slate-950/85 hover:bg-rose-950/80 border-slate-700/80 hover:border-rose-500/40 text-slate-200 hover:text-rose-200'
                      }`}
                    >
                      <Coins className="w-3.5 h-3.5 text-amber-400" />
                      <span>
                        {confirmSell
                          ? `Точно продать за +${selectedSellPrice} XP?`
                          : `Продать подарок (+${selectedSellPrice} XP)`}
                      </span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setConfirmSell(false);
                    setSelectedUid(null);
                  }}
                  className={`w-full text-center text-xs underline cursor-pointer ${
                    selectedRarity?.id === 'white'
                      ? 'text-slate-600 hover:text-slate-950 font-medium'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Закрыть
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
};


