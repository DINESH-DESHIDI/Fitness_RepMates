import React from 'react';
import { Award, CheckCircle2, Clock } from 'lucide-react';
import { Avatar, ProgressBar } from '../common/UI';

const PARTICIPANT_COLORS = {
  RH: '#7BDFF2',
  AJ: '#FFD166',
  AX: '#B7FF00',
  KR: '#F9A8D4',
};

export function ChallengeCard({ challenge, onToggle, onClaim }) {
  const isComplete = challenge.current >= challenge.target;
  const pct = Math.min(100, Math.round((challenge.current / challenge.target) * 100));

  return (
    <div className={`card ${challenge.joined && isComplete && !challenge.claimed ? 'card-accent' : ''}`}>
      <div className="row-between" style={{ alignItems: 'flex-start' }}>
        <div className="col" style={{ gap: 4, flex: 1 }}>
          <div className="row-wrap" style={{ gap: 6 }}>
            <span
              className={`badge ${
                challenge.category === 'Squad'
                  ? 'badge-info'
                  : challenge.category === 'Comeback'
                    ? 'badge-warning'
                    : 'badge-accent'
              }`}
            >
              {challenge.category}
            </span>
            <span className="badge">
              <Clock size={11} />
              {challenge.duration}
            </span>
          </div>
          <h3 className="h3 mt-1">{challenge.title}</h3>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ color: '#B7FF00', fontWeight: 800, fontSize: '0.92rem' }}>
            +{challenge.rewardPoints}
          </div>
          <div className="text-xs text-muted">pts</div>
        </div>
      </div>

      <p className="text-sm text-secondary mt-2" style={{ lineHeight: 1.45 }}>
        {challenge.description}
      </p>

      <div className="mt-3">
        <div className="row-between text-xs" style={{ marginBottom: 6 }}>
          <span className="text-secondary">
            Progress: <strong style={{ color: '#F4F7F2' }}>{challenge.current}</strong> / {challenge.target}{' '}
            {challenge.unit}
          </span>
          <span className="text-accent" style={{ fontWeight: 800 }}>
            {pct}%
          </span>
        </div>
        <ProgressBar
          value={challenge.current}
          max={challenge.target}
          tone={challenge.category === 'Comeback' ? 'warning' : 'accent'}
        />
      </div>

      <div className="row-between mt-3">
        <div className="row" style={{ gap: 8 }}>
          <div className="avatar-stack">
            {challenge.participants.slice(0, 4).map((init) => (
              <Avatar
                key={init}
                initials={init}
                color={PARTICIPANT_COLORS[init] || '#A4AEA5'}
                size="sm"
              />
            ))}
          </div>
          <span className="text-xs text-muted">{challenge.participants.length} joined</span>
        </div>

        {challenge.claimed ? (
          <span className="badge badge-accent">
            <CheckCircle2 size={13} />
            Claimed
          </span>
        ) : challenge.joined && isComplete ? (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onClaim(challenge.id)}>
            <Award size={14} />
            Claim +{challenge.rewardPoints}
          </button>
        ) : (
          <button
            type="button"
            className={`btn btn-sm ${challenge.joined ? 'btn-secondary' : 'btn-primary'}`}
            onClick={() => onToggle(challenge.id)}
          >
            {challenge.joined ? 'Joined ✓' : 'Join'}
          </button>
        )}
      </div>
    </div>
  );
}
