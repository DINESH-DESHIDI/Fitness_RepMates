export const POINT_RULES = {
  WORKOUT_COMPLETE: 50,
  DAILY_ACTIVITY: 20,
  WEEKLY_CHALLENGE: 100,
  WEEKLY_CONSISTENCY: 50,
  CHEER_SENT: 0, // Keeping cheers purely social so they aren't farmed
};

export const LEAGUES = [
  { name: 'Starter Spark', minPoints: 0, maxPoints: 199, color: '#A4AEA5' },
  { name: 'Momentum Crew', minPoints: 200, maxPoints: 399, color: '#7BDFF2' },
  { name: 'Campus Mover', minPoints: 400, maxPoints: 699, color: '#B7FF00' },
  { name: 'Squad Captain', minPoints: 700, maxPoints: 1099, color: '#FFD166' },
  { name: 'All-Star Mate', minPoints: 1100, maxPoints: Infinity, color: '#B7FF00' },
];

export function getLeagueInfo(points) {
  const idx = LEAGUES.findIndex((l) => points >= l.minPoints && points <= l.maxPoints);
  const current = LEAGUES[idx === -1 ? 0 : idx];
  const next = LEAGUES[idx + 1] || null;
  if (!next) {
    return {
      current,
      next: null,
      progressPct: 100,
      pointsToNext: 0,
    };
  }
  const span = next.minPoints - current.minPoints;
  const progressPct = Math.min(100, Math.max(0, Math.round(((points - current.minPoints) / span) * 100)));
  return {
    current,
    next,
    progressPct,
    pointsToNext: Math.max(0, next.minPoints - points),
  };
}

export function getMotivationMessage({ completedToday, weeklyWorkouts, weeklyGoal, comebackMode }) {
  if (comebackMode) {
    return 'Welcome back! Your progress is still here. Let’s take one small step today.';
  }
  if (completedToday && weeklyWorkouts >= weeklyGoal) {
    return 'Weekly goal unlocked! Your squad is proud of your consistency.';
  }
  if (completedToday) {
    return 'Strong work today! You kept your squad energy moving forward.';
  }
  if (weeklyWorkouts === weeklyGoal - 1) {
    return "You're just one workout away from your weekly goal.";
  }
  if (weeklyWorkouts === 0) {
    return 'One small workout can change your day.';
  }
  return "Your squad is waiting. Let's move!";
}

export function rankMembers(members, metric = 'weeklyPoints') {
  const sorted = [...members].sort((a, b) => {
    if ((b[metric] || 0) !== (a[metric] || 0)) {
      return (b[metric] || 0) - (a[metric] || 0);
    }
    return (b.weeklyPoints || 0) - (a.weeklyPoints || 0);
  });
  return sorted.map((m, idx) => ({ ...m, rank: idx + 1 }));
}

export function getRelativeTime(isoOrDate) {
  if (!isoOrDate) return 'just now';
  const diffMs = Date.now() - new Date(isoOrDate).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'Yesterday';
  return `${days}d ago`;
}

export function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}
