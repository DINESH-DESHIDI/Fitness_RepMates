import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  ACHIEVEMENT_DEFS,
  AVATAR_COLORS,
  createInitialDemoState,
  WORKOUT_CATALOG,
} from '../data/seedData';
import { getTodayKey, POINT_RULES, rankMembers } from '../utils/points';
import { clearLocalState, loadLocalState, saveLocalState, saveToken } from '../utils/storage';
import { api } from '../services/api';

const AppContext = createContext(null);

function makeInitials(name = 'You') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function AppProvider({ children }) {
  const [state, setState] = useState(() => loadLocalState() || createInitialDemoState());
  const [backendStatus, setBackendStatus] = useState({ checked: false, online: false, mode: 'demo' });
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, variant = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  // Persist locally whenever state changes
  useEffect(() => {
    saveLocalState(state);
  }, [state]);

  // Check if optional Express API is reachable
  useEffect(() => {
    let active = true;
    if (!api.isConfigured()) {
      setBackendStatus({ checked: true, online: false, mode: 'demo' });
      return undefined;
    }
    api
      .health()
      .then((res) => {
        if (!active) return;
        setBackendStatus({
          checked: true,
          online: true,
          mode: res.dbConnected ? 'live' : 'demo',
        });
      })
      .catch(() => {
        if (!active) return;
        setBackendStatus({ checked: true, online: false, mode: 'demo' });
      });
    return () => {
      active = false;
    };
  }, []);

  // Keep squad member entry for "me" synced with user profile
  const rankedMembers = useMemo(() => {
    return rankMembers(state.squad.members, 'weeklyPoints');
  }, [state.squad.members]);

  const meMember = useMemo(() => {
    return rankedMembers.find((m) => m.isMe || m.id === state.user.id) || rankedMembers[0];
  }, [rankedMembers, state.user.id]);

  const achievements = useMemo(() => {
    const view = {
      ...state,
      meStats: meMember || { weeklyWorkouts: 0, weeklyPoints: 0 },
    };
    return ACHIEVEMENT_DEFS.map((def) => ({
      ...def,
      isUnlocked: def.unlocked(view),
    }));
  }, [state, meMember]);

  const completeOnboarding = useCallback(
    (form) => {
      const cleanName = (form.name || '').trim() || 'Alex';
      const initials = makeInitials(cleanName);
      setState((prev) => {
        const members = prev.squad.members.map((m) =>
          m.isMe
            ? { ...m, name: 'You', initials, avatarColor: form.avatarColor || m.avatarColor }
            : m
        );
        return {
          ...prev,
          user: {
            ...prev.user,
            name: cleanName,
            initials,
            avatarColor: form.avatarColor || prev.user.avatarColor,
            fitnessGoal: form.fitnessGoal || prev.user.fitnessGoal,
            fitnessLevel: form.fitnessLevel || prev.user.fitnessLevel,
            preferredDuration: Number(form.preferredDuration) || 15,
            workoutLocation: form.workoutLocation || prev.user.workoutLocation,
            equipment: form.equipment || prev.user.equipment,
            onboarded: true,
          },
          squad: { ...prev.squad, members },
        };
      });
      showToast(`Welcome to REP MATES, ${cleanName}!`);
    },
    [showToast]
  );

  const startDemoGuest = useCallback(() => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, onboarded: true, isDemo: true },
    }));
    showToast('Exploring Campus Fit Squad (Demo Mode)');
  }, [showToast]);

  const updateProfile = useCallback(
    (updates) => {
      const cleanName = updates.name ? updates.name.trim() : state.user.name;
      const initials = makeInitials(cleanName);
      setState((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          ...updates,
          name: cleanName,
          initials,
        },
        squad: {
          ...prev.squad,
          members: prev.squad.members.map((m) =>
            m.isMe
              ? {
                  ...m,
                  initials,
                  avatarColor: updates.avatarColor || m.avatarColor,
                }
              : m
          ),
        },
      }));
      showToast('Profile updated');
    },
    [state.user.name, showToast]
  );

  const toggleNotification = useCallback((key) => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        notifications: {
          ...prev.user.notifications,
          [key]: !prev.user.notifications[key],
        },
      },
    }));
  }, []);

  const toggleComebackMode = useCallback(() => {
    setState((prev) => {
      const next = !prev.user.comebackMode;
      showToast(
        next ? 'Comeback Mode preview ON — no guilt, gentle restart!' : 'Comeback Mode turned off',
        next ? 'warn' : 'success'
      );
      return {
        ...prev,
        user: { ...prev.user, comebackMode: next },
      };
    });
  }, [showToast]);

  const completeWorkout = useCallback(
    (workoutId) => {
      const workout = WORKOUT_CATALOG.find((w) => w.id === workoutId);
      if (!workout) return { awarded: 0, duplicate: false };

      const todayKey = getTodayKey();
      const dedupeKey = `workout:${workout.id}:${todayKey}`;

      let result = { awarded: 0, duplicate: false, bonuses: [] };

      setState((prev) => {
        if (prev.completedKeys.includes(dedupeKey)) {
          result = { awarded: 0, duplicate: true, bonuses: [] };
          return prev;
        }

        const bonuses = [];
        let earned = POINT_RULES.WORKOUT_COMPLETE;
        let nextDailyDate = prev.dailyActivityDoneDate;

        if (prev.dailyActivityDoneDate !== todayKey) {
          earned += POINT_RULES.DAILY_ACTIVITY;
          nextDailyDate = todayKey;
          bonuses.push(`+${POINT_RULES.DAILY_ACTIVITY} Daily Activity`);
        }

        const currentMe = prev.squad.members.find((m) => m.isMe) || {
          weeklyWorkouts: 0,
          weeklyPoints: 0,
          activeMinutes: 0,
          consistencyPct: 0,
        };
        const newWorkouts = currentMe.weeklyWorkouts + 1;
        let nextConsistencyClaimed = prev.consistencyBonusClaimed;

        if (!prev.consistencyBonusClaimed && newWorkouts >= (prev.user.weeklyGoal || 5)) {
          earned += POINT_RULES.WEEKLY_CONSISTENCY;
          nextConsistencyClaimed = true;
          bonuses.push(`+${POINT_RULES.WEEKLY_CONSISTENCY} Weekly Consistency Goal`);
        }

        const prevRank = rankMembers(prev.squad.members, 'weeklyPoints').find((m) => m.isMe)?.rank || 4;

        const updatedMembers = prev.squad.members.map((m) =>
          m.isMe
            ? {
                ...m,
                weeklyWorkouts: newWorkouts,
                weeklyPoints: m.weeklyPoints + earned,
                activeMinutes: m.activeMinutes + workout.duration,
                consistencyPct: Math.min(100, m.consistencyPct + 8),
                lastActive: 'Just now',
              }
            : m
        );

        const newRank = rankMembers(updatedMembers, 'weeklyPoints').find((m) => m.isMe)?.rank || prevRank;
        const rankDelta = prevRank - newRank;

        const finalMembers = updatedMembers.map((m) =>
          m.isMe && rankDelta > 0 ? { ...m, rankDelta } : m
        );

        // Update joined challenge progress
        const updatedChallenges = prev.challenges.map((ch) => {
          if (!ch.joined || ch.claimed) return ch;
          if (ch.id === 'ch-consistency') {
            return { ...ch, current: Math.min(ch.target, ch.current + 1) };
          }
          if (ch.id === 'ch-minutes') {
            return { ...ch, current: Math.min(ch.target, ch.current + workout.duration) };
          }
          if (ch.id === 'ch-squad') {
            return { ...ch, current: Math.min(ch.target, ch.current + 1) };
          }
          if (ch.id === 'ch-weekend') {
            return { ...ch, current: Math.min(ch.target, ch.current + 1) };
          }
          if (ch.id === 'ch-comeback') {
            return { ...ch, current: Math.min(ch.target, ch.current + 1) };
          }
          return ch;
        });

        // Update weekly chart for today's weekday label
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const todayLabel = dayNames[new Date().getDay()];
        const updatedChart = prev.weeklyChart.map((d) =>
          d.day === todayLabel
            ? { ...d, minutes: d.minutes + workout.duration, workouts: d.workouts + 1 }
            : d
        );

        const newActivities = [
          {
            id: `act-${Date.now()}`,
            userId: prev.user.id,
            userName: 'You',
            initials: prev.user.initials,
            avatarColor: prev.user.avatarColor,
            type: 'workout',
            description: `completed a ${workout.duration}-minute ${workout.title} workout.`,
            points: earned,
            createdAt: new Date().toISOString(),
            cheers: [],
            sample: false,
          },
          ...prev.activities,
        ];

        if (rankDelta > 0) {
          newActivities.unshift({
            id: `act-rank-${Date.now()}`,
            userId: prev.user.id,
            userName: 'You',
            initials: prev.user.initials,
            avatarColor: prev.user.avatarColor,
            type: 'rank',
            description: `moved up ${rankDelta} position${rankDelta > 1 ? 's' : ''} in ${prev.squad.name}!`,
            points: 0,
            createdAt: new Date().toISOString(),
            cheers: [],
            sample: false,
          });
        }

        const newHistory = [
          {
            id: `wh-${Date.now()}`,
            workoutId: workout.id,
            title: workout.title,
            duration: workout.duration,
            pointsEarned: earned,
            completedAt: new Date().toISOString(),
            sample: false,
          },
          ...prev.workoutHistory,
        ];

        result = { awarded: earned, duplicate: false, bonuses, rankDelta };

        return {
          ...prev,
          user: {
            ...prev.user,
            totalPoints: prev.user.totalPoints + earned,
            weeklyPoints: prev.user.weeklyPoints + earned,
            activeMinutes: prev.user.activeMinutes + workout.duration,
            comebackMode: false,
          },
          squad: { ...prev.squad, members: finalMembers },
          challenges: updatedChallenges,
          weeklyChart: updatedChart,
          activities: newActivities.slice(0, 30),
          workoutHistory: newHistory.slice(0, 30),
          completedKeys: [...prev.completedKeys, dedupeKey],
          dailyActivityDoneDate: nextDailyDate,
          consistencyBonusClaimed: nextConsistencyClaimed,
          comebackWins: prev.user.comebackMode ? prev.comebackWins + 1 : prev.comebackWins,
        };
      });

      if (result.duplicate) {
        showToast('Already logged today — no duplicate points added.', 'warn');
      } else {
        showToast(`+${result.awarded} pts earned! Nice work!`);
      }
      return result;
    },
    [showToast]
  );

  const sendCheer = useCallback(
    (targetMemberId, message) => {
      setState((prev) => {
        const target = prev.squad.members.find((m) => m.id === targetMemberId);
        if (!target) return prev;
        const members = prev.squad.members.map((m) =>
          m.id === targetMemberId ? { ...m, cheersReceived: (m.cheersReceived || 0) + 1 } : m
        );
        const cheerActivity = {
          id: `act-cheer-${Date.now()}`,
          userId: prev.user.id,
          userName: 'You',
          initials: prev.user.initials,
          avatarColor: prev.user.avatarColor,
          type: 'cheer',
          description: `cheered ${target.name}: "${message}"`,
          points: 0,
          createdAt: new Date().toISOString(),
          cheers: [],
          sample: false,
        };
        return {
          ...prev,
          squad: { ...prev.squad, members },
          activities: [cheerActivity, ...prev.activities].slice(0, 30),
          cheersSentCount: prev.cheersSentCount + 1,
        };
      });
      showToast(`Sent "${message}"`);
    },
    [showToast]
  );

  const cheerActivity = useCallback(
    (activityId, message) => {
      setState((prev) => ({
        ...prev,
        activities: prev.activities.map((a) =>
          a.id === activityId ? { ...a, cheers: [...a.cheers, message] } : a
        ),
        cheersSentCount: prev.cheersSentCount + 1,
      }));
      showToast(`Cheered: "${message}"`);
    },
    [showToast]
  );

  const createSquad = useCallback(
    (name) => {
      const clean = (name || '').trim();
      if (clean.length < 3) {
        showToast('Enter a squad name (at least 3 chars).', 'warn');
        return false;
      }
      const code =
        clean
          .replace(/[^A-Za-z0-9]/g, '')
          .slice(0, 4)
          .toUpperCase()
          .padEnd(4, 'X') + Math.floor(10 + Math.random() * 89);

      setState((prev) => ({
        ...prev,
        squad: {
          ...prev.squad,
          id: `sq-${Date.now()}`,
          name: clean,
          inviteCode: code,
          weeklyWinnerNote: `You started ${clean}! Share ${code} to invite friends.`,
        },
        activities: [
          {
            id: `act-sq-${Date.now()}`,
            userId: prev.user.id,
            userName: 'You',
            initials: prev.user.initials,
            avatarColor: prev.user.avatarColor,
            type: 'squad',
            description: `created the squad "${clean}".`,
            points: 0,
            createdAt: new Date().toISOString(),
            cheers: [],
            sample: false,
          },
          ...prev.activities,
        ],
      }));
      showToast(`Created "${clean}" (${code})`);
      return true;
    },
    [showToast]
  );

  const joinSquad = useCallback(
    (code) => {
      const normalized = (code || '').trim().toUpperCase();
      if (normalized.length < 4) {
        showToast('Enter a valid invite code.', 'warn');
        return false;
      }
      const nameMap = {
        CAMPUS4: 'Campus Fit Squad',
        HOSTEL9: 'Hostel Morning Crew',
        STEPUP2: 'StepUp Friends',
      };
      const squadName = nameMap[normalized] || `Squad ${normalized}`;
      setState((prev) => ({
        ...prev,
        squad: {
          ...prev.squad,
          name: squadName,
          inviteCode: normalized,
        },
        activities: [
          {
            id: `act-join-${Date.now()}`,
            userId: prev.user.id,
            userName: 'You',
            initials: prev.user.initials,
            avatarColor: prev.user.avatarColor,
            type: 'squad',
            description: `joined ${squadName} using code ${normalized}.`,
            points: 0,
            createdAt: new Date().toISOString(),
            cheers: [],
            sample: false,
          },
          ...prev.activities,
        ],
      }));
      showToast(`Joined ${squadName}!`);
      return true;
    },
    [showToast]
  );

  const toggleChallenge = useCallback(
    (challengeId) => {
      setState((prev) => {
        const target = prev.challenges.find((c) => c.id === challengeId);
        if (!target) return prev;
        const joining = !target.joined;
        const updatedChallenges = prev.challenges.map((c) => {
          if (c.id !== challengeId) return c;
          const participants = joining
            ? Array.from(new Set([...c.participants, prev.user.initials]))
            : c.participants.filter((p) => p !== prev.user.initials);
          return { ...c, joined: joining, participants };
        });

        const updatedActivities = joining
          ? [
              {
                id: `act-ch-${Date.now()}`,
                userId: prev.user.id,
                userName: 'You',
                initials: prev.user.initials,
                avatarColor: prev.user.avatarColor,
                type: 'challenge',
                description: `joined the ${target.title}.`,
                points: 0,
                createdAt: new Date().toISOString(),
                cheers: [],
                sample: false,
              },
              ...prev.activities,
            ]
          : prev.activities;

        showToast(joining ? `Joined ${target.title}!` : `Left ${target.title}`);
        return {
          ...prev,
          challenges: updatedChallenges,
          activities: updatedActivities,
        };
      });
    },
    [showToast]
  );

  const claimChallengeReward = useCallback(
    (challengeId) => {
      setState((prev) => {
        const target = prev.challenges.find((c) => c.id === challengeId);
        if (!target || !target.joined || target.claimed || target.current < target.target) {
          return prev;
        }
        const bonus = target.rewardPoints || POINT_RULES.WEEKLY_CHALLENGE;
        showToast(`Challenge complete! +${bonus} bonus pts`);
        return {
          ...prev,
          user: {
            ...prev.user,
            totalPoints: prev.user.totalPoints + bonus,
            weeklyPoints: prev.user.weeklyPoints + bonus,
          },
          squad: {
            ...prev.squad,
            members: prev.squad.members.map((m) =>
              m.isMe ? { ...m, weeklyPoints: m.weeklyPoints + bonus } : m
            ),
          },
          challenges: prev.challenges.map((c) =>
            c.id === challengeId ? { ...c, claimed: true } : c
          ),
          activities: [
            {
              id: `act-claim-${Date.now()}`,
              userId: prev.user.id,
              userName: 'You',
              initials: prev.user.initials,
              avatarColor: prev.user.avatarColor,
              type: 'challenge',
              description: `completed the ${target.title} (+${bonus} pts).`,
              points: bonus,
              createdAt: new Date().toISOString(),
              cheers: [],
              sample: false,
            },
            ...prev.activities,
          ],
        };
      });
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    clearLocalState();
    saveToken('');
    const fresh = createInitialDemoState();
    fresh.user.onboarded = true;
    setState(fresh);
    showToast('Demo data reset to defaults');
  }, [showToast]);

  const value = {
    state,
    user: state.user,
    squad: state.squad,
    rankedMembers,
    meMember,
    challenges: state.challenges,
    activities: state.activities,
    workoutHistory: state.workoutHistory,
    weeklyChart: state.weeklyChart,
    achievements,
    workouts: WORKOUT_CATALOG,
    avatarColors: AVATAR_COLORS,
    backendStatus,
    toasts,
    completedToday: state.dailyActivityDoneDate === getTodayKey(),
    showToast,
    completeOnboarding,
    startDemoGuest,
    updateProfile,
    toggleNotification,
    toggleComebackMode,
    completeWorkout,
    sendCheer,
    cheerActivity,
    createSquad,
    joinSquad,
    toggleChallenge,
    claimChallengeReward,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
