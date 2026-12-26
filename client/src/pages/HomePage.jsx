import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  Play,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Avatar, BrandLogo, DemoBadge, ProgressBar } from '../components/common/UI';
import { ActivityFeedItem } from '../components/competition/CompetitionWidgets';
import { getLeagueInfo, getMotivationMessage } from '../utils/points';

export default function HomePage() {
  const navigate = useNavigate();
  const {
    user,
    squad,
    meMember,
    rankedMembers,
    challenges,
    activities,
    workouts,
    completedToday,
    backendStatus,
    cheerActivity,
  } = useApp();

  const [selectedDuration, setSelectedDuration] = useState(
    user.comebackMode ? 5 : user.preferredDuration || 15
  );

  const recommendedWorkout = useMemo(() => {
    return workouts.find((w) => w.duration === selectedDuration) || workouts[2];
  }, [workouts, selectedDuration]);

  const weeklyWorkouts = meMember?.weeklyWorkouts || 0;
  const weeklyGoal = user.weeklyGoal || 5;
  const currentRank = meMember?.rank || 3;
  const nextRankMember = rankedMembers.find((m) => m.rank === currentRank - 1);
  const pointsToNext = nextRankMember
    ? Math.max(0, nextRankMember.weeklyPoints - (meMember?.weeklyPoints || 0))
    : 0;

  const activeChallenge = challenges.find((c) => c.joined && !c.claimed) || challenges[0];
  const league = getLeagueInfo(user.totalPoints);
  const motivation = getMotivationMessage({
    completedToday,
    weeklyWorkouts,
    weeklyGoal,
    comebackMode: user.comebackMode,
  });

  const greetingTime = (() => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  return (
    <div className="app-content animate-in">
      {/* Top Bar */}
      <div className="top-bar">
        <BrandLogo />
        <div className="row" style={{ gap: 8 }}>
          <DemoBadge mode={backendStatus.mode} />
          <Link to="/profile" aria-label="Open profile">
            <Avatar initials={user.initials} color={user.avatarColor} size="sm" ring />
          </Link>
        </div>
      </div>

      {/* Greeting */}
      <div className="col" style={{ gap: 4 }}>
        <span className="text-sm text-secondary">{greetingTime}, {user.name}</span>
        <h1 className="h1">{motivation}</h1>
      </div>

      {/* Comeback Mode Friendly Card */}
      {user.comebackMode && (
        <div className="card card-warm">
          <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
            <span
              className="option-icon"
              style={{ background: 'rgba(255, 209, 102, 0.18)', color: '#FFD166' }}
            >
              <Sparkles size={18} />
            </span>
            <div className="col" style={{ flex: 1, gap: 4 }}>
              <span className="badge badge-warning" style={{ alignSelf: 'flex-start' }}>
                Comeback Mode Active
              </span>
              <h3 className="h3">Your progress is safe here.</h3>
              <p className="text-xs text-secondary" style={{ lineHeight: 1.45 }}>
                No streaks erased, no guilt. Try our gentle 5-minute Desk Break Recharge to rebuild momentum.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm mt-2"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => navigate('/workout/w-5')}
              >
                <Play size={13} fill="currentColor" />
                Start 5-min Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hero Stats: Points, Rank & Weekly Progress */}
      <div className="card card-accent">
        <div className="row-between">
          <div className="col" style={{ gap: 2 }}>
            <span className="eyebrow">This Week</span>
            <div className="row" style={{ alignItems: 'baseline', gap: 6 }}>
              <span className="stat-xl text-accent">{meMember?.weeklyPoints || user.weeklyPoints}</span>
              <span className="text-sm text-secondary">pts</span>
            </div>
          </div>
          <Link
            to="/compete"
            className="card-compact"
            style={{
              background: 'rgba(5, 7, 6, 0.5)',
              border: '1px solid var(--accent-border)',
              borderRadius: 16,
              textAlign: 'right',
            }}
          >
            <div className="row" style={{ gap: 5, justifyContent: 'flex-end' }}>
              <Trophy size={14} color="#B7FF00" />
              <span style={{ fontWeight: 800, fontSize: '1.15rem' }}>#{currentRank}</span>
            </div>
            <div className="text-xs text-secondary">
              {nextRankMember ? `${pointsToNext} pts to #${currentRank - 1}` : 'Leading squad!'}
            </div>
          </Link>
        </div>

        <div className="mt-3">
          <div className="row-between text-xs" style={{ marginBottom: 6 }}>
            <span className="text-secondary">
              Weekly goal: <strong style={{ color: '#F4F7F2' }}>{weeklyWorkouts}</strong> / {weeklyGoal} workouts
            </span>
            <span className="text-accent" style={{ fontWeight: 700 }}>
              {league.current.name}
            </span>
          </div>
          <ProgressBar value={weeklyWorkouts} max={weeklyGoal} size="lg" />
        </div>

        <div className="grid-3 mt-3">
          <div
            style={{
              background: 'rgba(5,7,6,0.42)',
              borderRadius: 12,
              padding: '8px 10px',
              border: '1px solid var(--border-soft)',
            }}
          >
            <div className="text-xs text-muted">Daily</div>
            <div className="row" style={{ gap: 4, marginTop: 2 }}>
              {completedToday ? (
                <>
                  <CheckCircle2 size={14} color="#B7FF00" />
                  <span className="text-sm" style={{ fontWeight: 800, color: '#B7FF00' }}>Done</span>
                </>
              ) : (
                <>
                  <Zap size={14} color="#FFD166" />
                  <span className="text-sm" style={{ fontWeight: 800 }}>+20 pts</span>
                </>
              )}
            </div>
          </div>
          <div
            style={{
              background: 'rgba(5,7,6,0.42)',
              borderRadius: 12,
              padding: '8px 10px',
              border: '1px solid var(--border-soft)',
            }}
          >
            <div className="text-xs text-muted">Active min</div>
            <div className="text-sm" style={{ fontWeight: 800, marginTop: 2 }}>
              {meMember?.activeMinutes || 0} min
            </div>
          </div>
          <div
            style={{
              background: 'rgba(5,7,6,0.42)',
              borderRadius: 12,
              padding: '8px 10px',
              border: '1px solid var(--border-soft)',
            }}
          >
            <div className="text-xs text-muted">Consistency</div>
            <div className="text-sm" style={{ fontWeight: 800, marginTop: 2 }}>
              {meMember?.consistencyPct || 0}%
            </div>
          </div>
        </div>
      </div>

      {/* Today's Workout Suggestion + Quick Duration Picker */}
      <div className="card">
        <div className="row-between">
          <div>
            <div className="eyebrow">Today’s Workout</div>
            <h2 className="h2 mt-1">{recommendedWorkout.title}</h2>
          </div>
          <span className="badge badge-accent">
            <Flame size={12} />
            +50 pts
          </span>
        </div>

        <p className="text-xs text-secondary mt-1">
          {recommendedWorkout.focus} · {recommendedWorkout.equipment} · {recommendedWorkout.exercises.length} moves
        </p>

        <div className="duration-grid mt-3" role="group" aria-label="Choose workout duration">
          {[5, 10, 15, 20, 30].map((dur) => (
            <button
              key={dur}
              type="button"
              className={`duration-btn ${selectedDuration === dur ? 'active' : ''}`}
              onClick={() => setSelectedDuration(dur)}
            >
              <strong>{dur}</strong>
              <span>min</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-primary btn-block mt-3"
          onClick={() => navigate(`/workout/${recommendedWorkout.id}`)}
        >
          <Play size={16} fill="currentColor" />
          Start {recommendedWorkout.duration}-Minute Workout
        </button>
      </div>

      {/* Active Squad Challenge Preview */}
      {activeChallenge && (
        <Link to="/challenges" className="card" style={{ display: 'block' }}>
          <div className="row-between">
            <span className="eyebrow">Active Squad Challenge</span>
            <ChevronRight size={16} color="#A4AEA5" />
          </div>
          <div className="row-between mt-2">
            <h3 className="h3 min-w-0 truncate">{activeChallenge.title}</h3>
            <span className="badge badge-info">+{activeChallenge.rewardPoints} pts</span>
          </div>
          <div className="mt-2">
            <div className="row-between text-xs" style={{ marginBottom: 6 }}>
              <span className="text-secondary">
                {activeChallenge.current} / {activeChallenge.target} {activeChallenge.unit}
              </span>
              <span className="text-accent" style={{ fontWeight: 700 }}>
                <Clock size={11} style={{ display: 'inline', verticalAlign: '-1px', marginRight: 3 }} />
                {activeChallenge.duration}
              </span>
            </div>
            <ProgressBar value={activeChallenge.current} max={activeChallenge.target} size="sm" />
          </div>
        </Link>
      )}

      {/* Squad Quick Peek */}
      <Link to="/compete" className="card card-compact" style={{ display: 'block' }}>
        <div className="row-between">
          <div className="row" style={{ gap: 10 }}>
            <div className="avatar-stack">
              {rankedMembers.slice(0, 4).map((m) => (
                <Avatar key={m.id} initials={m.initials} color={m.avatarColor} size="sm" />
              ))}
            </div>
            <div className="col" style={{ gap: 1 }}>
              <span className="h3" style={{ fontSize: '0.92rem' }}>{squad.name}</span>
              <span className="text-xs text-secondary">
                {rankedMembers[0]?.isMe ? 'You lead!' : `${rankedMembers[0]?.name} leads (${rankedMembers[0]?.weeklyPoints} pts)`}
              </span>
            </div>
          </div>
          <span className="text-xs text-accent row" style={{ gap: 2, fontWeight: 700 }}>
            View <ArrowRight size={14} />
          </span>
        </div>
      </Link>

      {/* Recent Friend Activities */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 6 }}>
          <h3 className="h3">Recent Friend Activity</h3>
          <Link to="/compete" className="text-xs text-accent" style={{ fontWeight: 700 }}>
            See all
          </Link>
        </div>
        <div>
          {activities.slice(0, 3).map((item) => (
            <ActivityFeedItem key={item.id} item={item} onCheer={cheerActivity} />
          ))}
        </div>
      </div>
    </div>
  );
}
