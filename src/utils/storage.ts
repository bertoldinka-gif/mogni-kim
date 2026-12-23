function ensureRestoredStudentGifts(user: UserProfile): UserProfile {
  const normNick = (user.nickname || '').trim().toLowerCase();
  if (normNick !== 'злата10' && normNick !== 'sadovnik_5267') {
    return user;
  }

  const ownerKey = user.id || user.nickname;
  const lowerKey = normNick;

  // Собираем все текущие подарки без дубликатов по uid
  const existing = Array.from(
    new Map<string, OwnedGiftRecord>(
      [
        ...(Array.isArray(user.gifts) ? user.gifts : []),
        ...loadUserGifts(ownerKey),
        ...loadUserGifts(lowerKey),
      ]
        .filter((g): g is OwnedGiftRecord => Boolean(g && g.uid))
        .map((g) => [g.uid, g])
    ).values()
  );

  const mentor =
    MENTORS.find((m) => m.id === user.activeMentorId) ?? MENTORS[0] ?? null;

  if (normNick === 'злата10') {
    const hasRestoredNuke = existing.some(
      (g) => g.uid === 'restored_zlata_fipi_nuke' || g.giftId === 'fipi-nuke'
    );
    const hasRestoredScroll = existing.some(
      (g) =>
        g.uid === 'restored_zlata_rosenthal_scroll' ||
        g.giftId === 'rosenthal-scroll'
    );

    if (hasRestoredNuke && hasRestoredScroll) {
      return user.gifts?.length === existing.length
        ? user
        : { ...user, gifts: existing };
    }

    const nextGifts = [...existing];

    if (!hasRestoredNuke) {
      const nukeMeta = GIFT_CATALOG.find((g) => g.id === 'fipi-nuke')!;
      nextGifts.push({
        uid: 'restored_zlata_fipi_nuke',
        giftId: 'fipi-nuke',
        serialNumber: nextGifts.length + 1,
        purchasedAt: '2026-12-10T12:00:00.000Z',
        mentorId: mentor?.id ?? null,
        mentorSignature:
          getMentorSignatureForGift(mentor?.id, mentor?.name) ||
          'Автограф наставника на лимитированной кнопке ФИПИ!',
        upgraded: {
          rarityId: 'cyberpunk',
          rarityName: 'Киберпанк Неон',
          perk: '+15% к защите от хитрых ловушек составителей',
          legend:
            'Артефакт перекован в неоновой кузнице кода и светится электрическим разрядом.',
          upgradedAt: '2026-12-12T12:00:00.000Z',
        },
      });
    }

    if (!hasRestoredScroll) {
      const scrollMeta = GIFT_CATALOG.find((g) => g.id === 'rosenthal-scroll')!;
      nextGifts.push({
        uid: 'restored_zlata_rosenthal_scroll',
        giftId: 'rosenthal-scroll',
        serialNumber: nextGifts.length + 1,
        purchasedAt: '2026-12-11T12:00:00.000Z',
        mentorId: mentor?.id ?? null,
        mentorSignature:
          getMentorSignatureForGift(mentor?.id, mentor?.name) ||
          'Автограф наставника на свитке Розенталя!',
        upgraded: {
          rarityId: 'upside_down',
          rarityName: 'Изнанка архива',
          perk: 'Открывает тайные исключения из справочника Розенталя',
          legend:
            'Манускрипт побывал на обратной стороне грамматики и впитал силу всех редких правил.',
          upgradedAt: '2026-12-13T12:00:00.000Z',
        },
      });
    }

    saveUserGifts(ownerKey, nextGifts);
    if (lowerKey !== ownerKey) {
      saveUserGifts(lowerKey, nextGifts);
    }

    return {
      ...user,
      gifts: nextGifts,
    };
  }

  // normNick === 'sadovnik_5267'
  const goldUpgradeData = {
    rarityId: 'gold' as const,
    rarityName: 'Императорское золото',
    perk: '+25% к авторитету в Зале славы «могни КИМ»',
    legend:
      'Артефакт покрыт сусальным золотом высшей пробы и сияет императорским блеском.',
    upgradedAt: '2026-12-15T12:00:00.000Z',
  };

  let changed = false;
  const nextGifts = existing.map((g) => {
    if (
      g.giftId === 'hacker-mask-priceless' &&
      g.upgraded?.rarityId !== 'gold'
    ) {
      changed = true;
      return {
        ...g,
        upgraded: goldUpgradeData,
      };
    }
    return g;
  });

  const hasCrystal = nextGifts.some(
    (g) =>
      g.uid === 'restored_sadovnik_hundred_crystal' ||
      g.giftId === 'hundred-crystal'
  );

  if (!hasCrystal) {
    changed = true;
    const crystalMeta = GIFT_CATALOG.find((g) => g.id === 'hundred-crystal')!;
    nextGifts.push({
      uid: 'restored_sadovnik_hundred_crystal',
      giftId: 'hundred-crystal',
      serialNumber: nextGifts.length + 1,
      purchasedAt: '2026-12-14T12:00:00.000Z',
      mentorId: mentor?.id ?? null,
      mentorSignature:
        getMentorSignatureForGift(mentor?.id, mentor?.name) ||
        'Кристалл 100-балльника с императорским золотом!',
      upgraded: goldUpgradeData,
    });
  }

  if (!changed) {
    return user.gifts?.length === nextGifts.length
      ? user
      : { ...user, gifts: nextGifts };
  }

  saveUserGifts(ownerKey, nextGifts);
  if (lowerKey !== ownerKey) {
    saveUserGifts(lowerKey, nextGifts);
  }

  return {
    ...user,
    gifts: nextGifts,
  };
}

function normalizeUser(u: UserProfile): UserProfile {
  const rawThemes = Array.isArray(u.unlockedThemes) ? u.unlockedThemes : [];
  const unlockedThemes = Array.from(new Set([DEFAULT_THEME_ID, ...rawThemes]));
  const activeTheme =
    u.activeTheme && unlockedThemes.includes(u.activeTheme)
      ? u.activeTheme
      : DEFAULT_THEME_ID;

  return ensureRestoredStudentGifts({
    ...u,
    xp: Math.max(0, u.xp ?? 0),
    antiBugShields: Math.max(0, u.antiBugShields ?? 0),
    activeDays: u.activeDays ?? (u.lastActiveDate ? [u.lastActiveDate] : []),
    unlockedMentors: u.unlockedMentors ?? [],
    activeMentorId: u.activeMentorId ?? null,
    unlockedTitles:
      u.unlockedTitles && u.unlockedTitles.length > 0
        ? u.unlockedTitles
        : [DEFAULT_TITLE],
    activeTitle: u.activeTitle || DEFAULT_TITLE,
    unlockedThemes,
    activeTheme,
    solvedQuestionIds: Array.isArray(u.solvedQuestionIds)
      ? Array.from(new Set(u.solvedQuestionIds))
      : [],
    attemptHistory: Array.isArray(u.attemptHistory)
      ? u.attemptHistory.slice(0, MAX_ATTEMPT_HISTORY)
      : [],
    mockExamHistory: Array.isArray(u.mockExamHistory)
      ? u.mockExamHistory.slice(0, MAX_MOCK_EXAM_HISTORY)
      : [],
    savedEssays: Array.isArray(u.savedEssays) ? u.savedEssays : [],
    duelsWon: Math.max(0, u.duelsWon ?? 0),
    claimedStreakMilestones: Array.isArray(u.claimedStreakMilestones)
      ? u.claimedStreakMilestones
      : [],
  });
}
