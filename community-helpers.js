// =========================================================================
// PDVR Gaming — VR Community, Challenges, Badges & Leaderboard Helpers
// Pure functions shared across Customer, Staff, and Admin portals.
// =========================================================================

export const DEFAULT_VR_GAMES = [
  { id: 'beat-saber', name: 'Beat Saber', category: 'Rhythm', active: true, sortOrder: 1 },
  { id: 'half-life-alyx', name: 'Half-Life: Alyx', category: 'Action', active: true, sortOrder: 2 },
  { id: 'arizona-sunshine-2', name: 'Arizona Sunshine 2', category: 'Co-op', active: true, sortOrder: 3 },
  { id: 'pistol-whip', name: 'Pistol Whip', category: 'Arcade', active: true, sortOrder: 4 },
  { id: 'superhot-vr', name: 'SUPERHOT VR', category: 'Action', active: true, sortOrder: 5 },
  { id: 'pavlov-vr', name: 'Pavlov VR', category: 'FPS', active: true, sortOrder: 6 },
  { id: 'gorilla-tag', name: 'Gorilla Tag', category: 'Social', active: true, sortOrder: 7 },
  { id: 'richies-plank', name: "Richie's Plank Experience", category: 'Thrill', active: true, sortOrder: 8 }
];

export const BADGE_CATALOG = [
  {
    id: 'first_jump',
    name: 'First Jump',
    tier: 'Bronze',
    icon: 'bolt',
    description: 'Complete your 1st paid VR game at PDVR Gaming.',
    check: (ctx) => ctx.paidPlays >= 1,
    progressText: (ctx) => `${Math.min(1, ctx.paidPlays)}/1 paid play`
  },
  {
    id: 'vr_explorer',
    name: 'VR Explorer',
    tier: 'Silver',
    icon: 'compass',
    description: 'Play 3 different VR titles to explore the arena.',
    check: (ctx) => ctx.uniqueGamesCount >= 3,
    progressText: (ctx) => `${Math.min(3, ctx.uniqueGamesCount)}/3 VR games`
  },
  {
    id: 'vr_champion',
    name: 'VR Champion',
    tier: 'Gold',
    icon: 'trophy',
    description: 'Complete and get approved for a Weekly VR Challenge.',
    check: (ctx) => ctx.challengesCompleted >= 1,
    progressText: (ctx) => `${Math.min(1, ctx.challengesCompleted)}/1 challenge`
  },
  {
    id: 'referral_master',
    name: 'Referral Master',
    tier: 'Emerald',
    icon: 'users',
    description: 'Invite 3+ friends who complete their 1st paid VR game.',
    check: (ctx) => ctx.qualifiedReferrals >= 3,
    progressText: (ctx) => `${Math.min(3, ctx.qualifiedReferrals)}/3 referrals`
  },
  {
    id: 'loyalty_legend',
    name: 'Loyalty Legend',
    tier: 'Amber',
    icon: 'gift',
    description: 'Complete a full 9-stamp card to unlock a Free VR Play.',
    check: (ctx) => ctx.completedCards >= 1,
    progressText: (ctx) => `${Math.min(1, ctx.completedCards)}/1 free play unlocked`
  },
  {
    id: 'arena_pro',
    name: 'Arena Pro',
    tier: 'Platinum',
    icon: 'medal',
    description: 'Reach 15 paid VR gaming sessions.',
    check: (ctx) => ctx.paidPlays >= 15,
    progressText: (ctx) => `${Math.min(15, ctx.paidPlays)}/15 paid plays`
  }
];

export const CHALLENGE_TYPE_META = {
  UNIQUE_GAMES: {
    label: 'Play Different VR Games',
    shortLabel: 'Game Variety',
    defaultTargetCount: 3,
    defaultRewardLabel: '+1 Bonus Stamp'
  },
  REFERRALS_WEEK: {
    label: 'Bring New Friends (1st Paid Play)',
    shortLabel: 'Squad Invite',
    defaultTargetCount: 3,
    defaultRewardLabel: '+1 Bonus Stamp'
  },
  GAME_SCORE_OR_BEAT: {
    label: 'Beat VR Game / Target Score',
    shortLabel: 'High Score / Boss',
    defaultTargetCount: 1,
    defaultRewardLabel: 'Special VR Reward'
  }
};

export function getWeekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getMonthKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getDayKeyFromDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentWeekDateRange(date = new Date()) {
  const cur = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = cur.getDay(); // 0 = Sun, 1 = Mon
  const diffToMon = day === 0 ? -6 : 1 - day;
  const mon = new Date(cur);
  mon.setDate(cur.getDate() + diffToMon);
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);
  return {
    startDate: getDayKeyFromDate(mon),
    endDate: getDayKeyFromDate(sun)
  };
}

export function isChallengeActiveOnDay(challenge, dayKey = getDayKeyFromDate()) {
  if (!challenge || !challenge.active) return false;
  if (challenge.startDate && dayKey < challenge.startDate) return false;
  if (challenge.endDate && dayKey > challenge.endDate) return false;
  return true;
}

export function collectCustomerUniqueGames(cust, extraGames = []) {
  const set = new Set();
  const add = (g) => {
    const clean = String(g || '').trim();
    if (clean) set.add(clean);
  };
  (cust?.weeklyStats?.uniqueGames || []).forEach(add);
  (cust?.allUniqueGames || []).forEach(add);
  (cust?.recentHistory || []).forEach((h) => add(h?.gameName));
  (extraGames || []).forEach(add);
  return Array.from(set).slice(0, 50);
}

export function computeUpdatedBadges(cust, extraContext = {}) {
  const existing = Array.isArray(cust?.badges) ? cust.badges : [];
  const byId = new Map(existing.map((b) => [b.id, b]));

  const uniqueGames = collectCustomerUniqueGames(cust, extraContext.extraGames || []);
  const ctx = {
    paidPlays: Number(extraContext.paidPlays ?? cust?.paidPlays ?? 0),
    uniqueGamesCount: Math.max(uniqueGames.length, Number(extraContext.uniqueGamesCount || 0)),
    challengesCompleted: Number(extraContext.challengesCompleted ?? cust?.challengesCompleted ?? 0),
    qualifiedReferrals: Number(extraContext.qualifiedReferrals ?? cust?.qualifiedReferrals ?? 0),
    completedCards: Number(
      extraContext.completedCards ??
      ((cust?.freeRedeemed || 0) + (cust?.bankedFreePlays || 0))
    )
  };

  const nowIso = extraContext.nowIso || new Date().toISOString();
  const newlyUnlocked = [];
  const merged = [];

  for (const def of BADGE_CATALOG) {
    const prev = byId.get(def.id);
    if (prev) {
      merged.push(prev);
    } else if (def.check(ctx)) {
      const badge = {
        id: def.id,
        name: def.name,
        tier: def.tier,
        unlockedAt: nowIso
      };
      merged.push(badge);
      newlyUnlocked.push(badge);
    }
  }

  return { badges: merged, newlyUnlocked, badgeCtx: ctx };
}

export function getBadgeProgressList(cust, communityProfile = null) {
  const existing = Array.isArray(cust?.badges) ? cust.badges : [];
  const unlockedMap = new Map(existing.map((b) => [b.id, b]));
  const uniqueGames = collectCustomerUniqueGames(cust, communityProfile?.weeklyUniqueGames || []);

  const ctx = {
    paidPlays: Number(cust?.paidPlays || 0),
    uniqueGamesCount: Math.max(uniqueGames.length, Number(communityProfile?.weeklyUniqueGamesCount || 0)),
    challengesCompleted: Number(cust?.challengesCompleted || 0),
    qualifiedReferrals: Number(cust?.qualifiedReferrals || 0),
    completedCards: Number((cust?.freeRedeemed || 0) + (cust?.bankedFreePlays || 0))
  };

  return BADGE_CATALOG.map((def) => {
    const unlocked = unlockedMap.get(def.id) || (def.check(ctx) ? { id: def.id, name: def.name, unlockedAt: null } : null);
    return {
      ...def,
      unlocked: Boolean(unlocked),
      unlockedAt: unlocked?.unlockedAt || null,
      progressLabel: def.progressText(ctx)
    };
  });
}

export function buildCommunityProfilePayload(cust, existingProfile = null, delta = {}) {
  const now = delta.now || new Date();
  const nowIso = delta.nowIso || now.toISOString();
  const curWeek = getWeekKey(now);
  const curMonth = getMonthKey(now);

  const sameWeek = existingProfile?.currentWeekKey === curWeek;
  const sameMonth = existingProfile?.currentMonthKey === curMonth;

  const baseWeekPlays = sameWeek ? Number(existingProfile?.weeklyPlays || 0) : 0;
  const baseWeekGames = sameWeek && Array.isArray(existingProfile?.weeklyUniqueGames)
    ? [...existingProfile.weeklyUniqueGames]
    : [];
  const baseWeekRefs = sameWeek ? Number(existingProfile?.weeklyReferrals || 0) : 0;
  const baseMonthPlays = sameMonth ? Number(existingProfile?.monthlyPlays || 0) : 0;
  const baseMonthRefs = sameMonth ? Number(existingProfile?.monthlyReferrals || 0) : 0;

  const addGame = String(delta.gameName || '').trim();
  if (addGame && !baseWeekGames.some((g) => g.toLowerCase() === addGame.toLowerCase()) && baseWeekGames.length < 50) {
    baseWeekGames.push(addGame);
  }

  const paidDelta = Number(delta.paidDelta || 0);
  const stampsDelta = Number(delta.stampsDelta || 0);
  const refDelta = Number(delta.refDelta || 0);
  const challengeDelta = Number(delta.challengeDelta || 0);

  const totalPaidPlays = Math.max(0, Number(cust?.paidPlays ?? existingProfile?.totalPaidPlays ?? 0));
  const totalStampsEarned = Math.max(
    0,
    Number(existingProfile?.totalStampsEarned ?? ((cust?.freeRedeemed || 0) * 9 + (cust?.bankedFreePlays || 0) * 9 + (cust?.stamps || 0))) + stampsDelta
  );
  const qualifiedReferrals = Math.max(0, Number(cust?.qualifiedReferrals ?? existingProfile?.qualifiedReferrals ?? 0));
  const challengesCompleted = Math.max(
    0,
    Number(cust?.challengesCompleted ?? existingProfile?.challengesCompleted ?? 0) + challengeDelta
  );

  const badges = Array.isArray(delta.badges)
    ? delta.badges
    : (Array.isArray(cust?.badges) ? cust.badges : (existingProfile?.badges || []));

  return {
    id: cust.id,
    name: String(cust.name || existingProfile?.name || cust.id).slice(0, 80),
    totalPaidPlays,
    totalStampsEarned,
    qualifiedReferrals,
    challengesCompleted,
    badges: badges.slice(0, 30),
    currentWeekKey: curWeek,
    weeklyPlays: Math.max(0, baseWeekPlays + paidDelta),
    weeklyUniqueGames: baseWeekGames.slice(0, 50),
    weeklyUniqueGamesCount: baseWeekGames.length,
    weeklyReferrals: Math.max(0, baseWeekRefs + refDelta),
    currentMonthKey: curMonth,
    monthlyPlays: Math.max(0, baseMonthPlays + paidDelta),
    monthlyReferrals: Math.max(0, baseMonthRefs + refDelta),
    updatedAt: nowIso
  };
}

export function rankLeaderboard(profiles, { period = 'WEEKLY', category = 'TOP_GAMERS', now = new Date() } = {}) {
  const curWeek = getWeekKey(now);
  const curMonth = getMonthKey(now);

  const normalized = (profiles || []).map((p) => {
    const weekActive = p.currentWeekKey === curWeek;
    const monthActive = p.currentMonthKey === curMonth;
    const periodPlays = period === 'WEEKLY'
      ? (weekActive ? Number(p.weeklyPlays || 0) : 0)
      : (monthActive ? Number(p.monthlyPlays || 0) : 0);
    const periodRefs = period === 'WEEKLY'
      ? (weekActive ? Number(p.weeklyReferrals || 0) : 0)
      : (monthActive ? Number(p.monthlyReferrals || 0) : 0);
    const uniqueGamesCount = weekActive ? Number(p.weeklyUniqueGamesCount || 0) : 0;
    const totalPlays = Number(p.totalPaidPlays || 0);
    const totalRefs = Number(p.qualifiedReferrals || 0);
    const challenges = Number(p.challengesCompleted || 0);
    const badgesCount = Array.isArray(p.badges) ? p.badges.length : 0;

    // Composite gaming score prioritizes current period plays + challenges + badges + referrals
    const gamerScore = (periodPlays * 15) + (totalPlays * 5) + (challenges * 30) + (badgesCount * 15) + (periodRefs * 20) + (totalRefs * 5);

    return {
      ...p,
      periodPlays,
      periodRefs,
      uniqueGamesCount,
      totalPlays,
      totalRefs,
      challenges,
      badgesCount,
      gamerScore
    };
  });

  const sorted = [...normalized].sort((a, b) => {
    if (category === 'MOST_ACTIVE') {
      return (b.periodPlays - a.periodPlays) ||
        (b.uniqueGamesCount - a.uniqueGamesCount) ||
        (b.totalPlays - a.totalPlays);
    }
    if (category === 'REFERRAL_CHAMPIONS') {
      return (b.periodRefs - a.periodRefs) ||
        (b.totalRefs - a.totalRefs) ||
        (b.periodPlays - a.periodPlays);
    }
    // TOP_GAMERS
    return (b.gamerScore - a.gamerScore) ||
      (b.totalPlays - a.totalPlays) ||
      (b.challenges - a.challenges);
  });

  if (category === 'MOST_ACTIVE') {
    return sorted.filter((r) => r.periodPlays > 0 || r.totalPlays > 0).slice(0, 20);
  }
  if (category === 'REFERRAL_CHAMPIONS') {
    return sorted.filter((r) => r.periodRefs > 0 || r.totalRefs > 0).slice(0, 20);
  }
  return sorted.filter((r) => r.gamerScore > 0 || r.totalPlays > 0).slice(0, 20);
}

export function evaluateChallengeOnPlay({
  challenge,
  existingProgress,
  cust,
  gameName = '',
  score = null,
  beatGame = false,
  newQualifiedReferralId = null,
  nowIso = new Date().toISOString()
}) {
  const progressId = `${challenge.id}_${cust.id}`;
  const prev = existingProgress || {
    id: progressId,
    challengeId: challenge.id,
    challengeTitle: challenge.title,
    memberId: cust.id,
    ownerUid: cust.ownerUid || null,
    memberName: cust.name,
    type: challenge.type,
    progressCount: 0,
    targetCount: Number(challenge.targetCount || 1),
    uniqueGames: [],
    bestScore: null,
    beatAchieved: false,
    qualifiedReferralIds: [],
    proofNote: '',
    submittedScore: null,
    status: 'IN_PROGRESS',
    rewardGranted: false,
    rewardType: challenge.rewardType || 'STAMP',
    rewardLabel: challenge.rewardLabel || '+1 Bonus Stamp',
    submittedAt: null,
    reviewedAt: null,
    reviewedBy: null,
    reviewNote: null,
    updatedAt: nowIso
  };

  if (prev.rewardGranted || prev.status === 'APPROVED') {
    return { nextProgress: prev, changed: false, shouldAutoReward: false };
  }

  let next = {
    ...prev,
    challengeTitle: challenge.title,
    memberName: cust.name,
    ownerUid: cust.ownerUid ?? prev.ownerUid ?? null,
    targetCount: Number(challenge.targetCount || prev.targetCount || 1),
    rewardType: challenge.rewardType || prev.rewardType || 'STAMP',
    rewardLabel: challenge.rewardLabel || prev.rewardLabel || '+1 Bonus Stamp',
    updatedAt: nowIso
  };

  let changed = false;
  let requirementMet = false;

  if (challenge.type === 'UNIQUE_GAMES') {
    const cleanGame = String(gameName || '').trim();
    const games = Array.isArray(prev.uniqueGames) ? [...prev.uniqueGames] : [];
    if (cleanGame && !games.some((g) => g.toLowerCase() === cleanGame.toLowerCase()) && games.length < 50) {
      games.push(cleanGame);
      changed = true;
    }
    next.uniqueGames = games;
    next.progressCount = games.length;
    requirementMet = games.length >= next.targetCount;
  } else if (challenge.type === 'REFERRALS_WEEK') {
    const refs = Array.isArray(prev.qualifiedReferralIds) ? [...prev.qualifiedReferralIds] : [];
    if (newQualifiedReferralId && !refs.includes(newQualifiedReferralId) && refs.length < 50) {
      refs.push(newQualifiedReferralId);
      changed = true;
    }
    next.qualifiedReferralIds = refs;
    next.progressCount = refs.length;
    requirementMet = refs.length >= next.targetCount;
  } else if (challenge.type === 'GAME_SCORE_OR_BEAT') {
    const targetGame = String(challenge.targetGame || '').trim().toLowerCase();
    const playedGame = String(gameName || '').trim().toLowerCase();
    const gameMatches = !targetGame || playedGame === targetGame;

    if (gameMatches) {
      const numericScore = (score !== null && score !== undefined && score !== '' && !Number.isNaN(Number(score)))
        ? Number(score)
        : null;
      if (numericScore !== null && (next.bestScore === null || numericScore > next.bestScore)) {
        next.bestScore = numericScore;
        changed = true;
      }
      if (beatGame && !next.beatAchieved) {
        next.beatAchieved = true;
        changed = true;
      }
      const scoreMet = challenge.targetScore !== null && challenge.targetScore !== undefined && Number(challenge.targetScore) > 0
        ? (next.bestScore !== null && next.bestScore >= Number(challenge.targetScore))
        : false;
      const beatMet = challenge.requireBeat ? Boolean(next.beatAchieved) : Boolean(beatGame);
      requirementMet = (challenge.requireBeat && challenge.targetScore > 0)
        ? (beatMet && scoreMet)
        : (scoreMet || beatMet);
      if (requirementMet) {
        next.progressCount = next.targetCount;
      }
    }
  }

  if (!changed && !requirementMet) {
    return { nextProgress: prev, changed: false, shouldAutoReward: false };
  }

  let shouldAutoReward = false;
  if (requirementMet) {
    if (challenge.requiresApproval) {
      if (next.status !== 'PENDING_APPROVAL') {
        next.status = 'PENDING_APPROVAL';
        next.submittedAt = next.submittedAt || nowIso;
        changed = true;
      }
    } else {
      next.status = 'APPROVED';
      next.rewardGranted = true;
      next.reviewedAt = nowIso;
      next.reviewedBy = 'AUTO_SYSTEM';
      next.reviewNote = 'Verified at VR booth';
      shouldAutoReward = true;
      changed = true;
    }
  }

  return { nextProgress: next, changed, shouldAutoReward };
}
