import React, { useMemo, useState } from 'react';
import { Award, Flame, Sparkles, Target } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ChallengeCard } from '../components/challenges/ChallengeCard';
import { POINT_RULES } from '../utils/points';

const FILTERS = ['All', 'Joined', 'Squad', 'Individual', 'Comeback'];

export default function ChallengesPage() {
  const { challenges, toggleChallenge, claimChallengeReward } = useApp();
  const [filter, setFilter] = useState('All');

  const joinedCount = challenges.filter((c) => c.joined).length;
  const readyCount = challenges.filter(
    (c) => c.joined && !c.claimed && c.current >= c.target
  ).length;

  const filtered = useMemo(() => {
    if (filter === 'All') return challenges;
    if (filter === 'Joined') return challenges.filter((c) => c.joined);
    return challenges.filter((c) => c.category === filter);
  }, [challenges, filter]);

  return (
    <div className="app-content animate-in">
      <div>
        <span className="eyebrow">Weekly Goals</span>
        <h1 className="h1 mt-1">Challenges</h1>
        <p className="text-sm text-secondary mt-1">
          Join friendly solo or squad challenges. Every workout moves your progress forward automatically.
        </p>
      </div>

      {/* Points Summary Strip */}
      <div className="card card-accent">
        <div className="grid-3">
          <div>
            <div className="text-xs text-secondary">Joined</div>
            <div className="stat-lg text-accent mt-1">{joinedCount}</div>
          </div>
          <div>
            <div className="text-xs text-secondary">Ready to claim</div>
            <div className="stat-lg mt-1" style={{ color: readyCount > 0 ? '#FFD166' : '#F4F7F2' }}>
              {readyCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-secondary">Bonus reward</div>
            <div className="stat-lg mt-1">+{POINT_RULES.WEEKLY_CHALLENGE}</div>
          </div>
        </div>
        <div className="divider mt-3" />
        <div className="row-wrap mt-2" style={{ gap: 6 }}>
          <span className="badge">
            <Flame size={11} color="#B7FF00" />
            Workout: +{POINT_RULES.WORKOUT_COMPLETE}
          </span>
          <span className="badge">
            <Sparkles size={11} color="#FFD166" />
            Daily: +{POINT_RULES.DAILY_ACTIVITY}
          </span>
          <span className="badge">
            <Award size={11} color="#7BDFF2" />
            Consistency: +{POINT_RULES.WEEKLY_CONSISTENCY}
          </span>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="chip-row" role="tablist" aria-label="Filter challenges">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={filter === f}
            className={`chip ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Challenge Cards */}
      <div className="col" style={{ gap: 12 }}>
        {filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 28 }}>
            <Target size={28} color="#A4AEA5" style={{ margin: '0 auto 8px' }} />
            <div className="h3">No challenges in this filter</div>
            <p className="text-xs text-secondary mt-1">
              Switch back to “All” to discover challenges for your squad.
            </p>
          </div>
        ) : (
          filtered.map((ch) => (
            <ChallengeCard
              key={ch.id}
              challenge={ch}
              onToggle={toggleChallenge}
              onClaim={claimChallengeReward}
            />
          ))
        )}
      </div>
    </div>
  );
}
