import React, { useState } from 'react';
import { Heart, TrendingUp, Minus } from 'lucide-react';
import { Avatar } from '../common/UI';
import { CHEER_MESSAGES } from '../../data/seedData';
import { getRelativeTime } from '../../utils/points';

export function LeaderboardRow({ member, metric, metricLabel, onCheer }) {
  const [openCheer, setOpenCheer] = useState(false);

  const rankClass =
    member.rank === 1 ? 'top-1' : member.rank === 2 ? 'top-2' : member.rank === 3 ? 'top-3' : '';

  const valueDisplay =
    metric === 'consistencyPct'
      ? `${member[metric]}%`
      : metric === 'activeMinutes'
        ? `${member[metric]}m`
        : member[metric];

  return (
    <div className={`lb-row ${member.isMe ? 'is-me' : ''}`}>
      <div style={{ width: '100%' }}>
        <div className="row" style={{ gap: 10 }}>
          <span className={`lb-rank ${rankClass}`}>{member.rank}</span>
          <Avatar
            initials={member.initials}
            color={member.avatarColor}
            size="md"
            ring={member.rank === 1 || member.isMe}
          />
          <div className="lb-meta">
            <div className="row" style={{ gap: 6 }}>
              <span className="h3 truncate" style={{ fontSize: '0.94rem' }}>
                {member.isMe ? 'You' : member.name}
              </span>
              {member.rankDelta > 0 ? (
                <span className="lb-delta up" title="Rank moved up">
                  <TrendingUp size={12} />+{member.rankDelta}
                </span>
              ) : (
                <span className="lb-delta same">
                  <Minus size={11} />
                </span>
              )}
            </div>
            <div className="text-xs text-secondary truncate">
              {member.weeklyWorkouts} workouts · {member.activeMinutes} min
            </div>
          </div>

          <div className="lb-score">
            <div
              style={{
                fontWeight: 800,
                fontSize: '1.05rem',
                color: member.isMe || member.rank === 1 ? '#B7FF00' : '#F4F7F2',
                lineHeight: 1.1,
              }}
            >
              {valueDisplay}
            </div>
            <div className="text-xs text-muted">{metricLabel}</div>
          </div>
        </div>

        {!member.isMe && onCheer && (
          <div className="row-between" style={{ marginTop: 8, paddingLeft: 34 }}>
            <span className="text-xs text-muted">
              Active {member.lastActive} · {member.cheersReceived || 0} cheers
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ padding: '5px 10px', fontSize: '0.72rem' }}
              onClick={() => setOpenCheer((o) => !o)}
            >
              <Heart size={12} color="#B7FF00" />
              Cheer
            </button>
          </div>
        )}

        {openCheer && !member.isMe && (
          <div className="cheer-popover" style={{ paddingLeft: 34 }}>
            {CHEER_MESSAGES.map((msg) => (
              <button
                key={msg}
                type="button"
                className="cheer-pill"
                onClick={() => {
                  onCheer(member.id, msg);
                  setOpenCheer(false);
                }}
              >
                {msg}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ActivityFeedItem({ item, onCheer }) {
  const [showPicker, setShowPicker] = useState(false);

  return (
    <div className="feed-item">
      <Avatar initials={item.initials} color={item.avatarColor} size="sm" />
      <div className="col min-w-0" style={{ flex: 1, gap: 4 }}>
        <p className="text-sm" style={{ lineHeight: 1.4 }}>
          <strong style={{ color: '#F4F7F2' }}>{item.userName}</strong>{' '}
          <span className="text-secondary">{item.description}</span>
        </p>
        <div className="row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
          <div className="row" style={{ gap: 6 }}>
            <span className="text-xs text-muted">{getRelativeTime(item.createdAt)}</span>
            {item.points > 0 && (
              <span className="badge badge-accent" style={{ fontSize: '0.66rem', padding: '1px 7px' }}>
                +{item.points} pts
              </span>
            )}
            {item.sample && (
              <span className="text-xs text-muted" style={{ opacity: 0.7 }}>
                · sample
              </span>
            )}
          </div>
          {onCheer && (
            <button
              type="button"
              className="btn-ghost"
              style={{
                padding: '2px 8px',
                fontSize: '0.72rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                borderRadius: 999,
              }}
              onClick={() => setShowPicker((v) => !v)}
            >
              <Heart size={12} color={item.cheers.length > 0 ? '#B7FF00' : '#A4AEA5'} />
              {item.cheers.length > 0 ? `${item.cheers.length}` : 'Cheer'}
            </button>
          )}
        </div>
        {item.cheers.length > 0 && (
          <div className="row-wrap" style={{ gap: 4, marginTop: 2 }}>
            {item.cheers.slice(-3).map((c, idx) => (
              <span
                key={`${item.id}-c-${idx}`}
                className="text-xs"
                style={{
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: 'rgba(183, 255, 0, 0.08)',
                  color: '#B7FF00',
                }}
              >
                {c}
              </span>
            ))}
          </div>
        )}
        {showPicker && (
          <div className="cheer-popover">
            {CHEER_MESSAGES.slice(0, 3).map((msg) => (
              <button
                key={msg}
                type="button"
                className="cheer-pill"
                onClick={() => {
                  onCheer(item.id, msg);
                  setShowPicker(false);
                }}
              >
                {msg}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
