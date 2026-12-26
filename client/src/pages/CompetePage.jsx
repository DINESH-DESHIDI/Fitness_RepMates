import React, { useMemo, useState } from 'react';
import {
  Copy,
  Crown,
  Plus,
  Trophy,
  UserPlus,
  Users,
  Check,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Avatar, Modal, ProgressBar } from '../components/common/UI';
import { ActivityFeedItem, LeaderboardRow } from '../components/competition/CompetitionWidgets';
import { rankMembers } from '../utils/points';

const METRICS = [
  { key: 'weeklyPoints', label: 'Points', short: 'pts' },
  { key: 'weeklyWorkouts', label: 'Workouts', short: 'done' },
  { key: 'activeMinutes', label: 'Minutes', short: 'min' },
  { key: 'consistencyPct', label: 'Steady', short: 'rate' },
];

export default function CompetePage() {
  const {
    squad,
    activities,
    sendCheer,
    cheerActivity,
    createSquad,
    joinSquad,
    showToast,
  } = useApp();

  const [metric, setMetric] = useState('weeklyPoints');
  const [modalMode, setModalMode] = useState(null); // 'create' | 'join' | null
  const [squadNameInput, setSquadNameInput] = useState('');
  const [inviteInput, setInviteInput] = useState('');
  const [copied, setCopied] = useState(false);

  const ranked = useMemo(() => rankMembers(squad.members, metric), [squad.members, metric]);
  const leader = ranked[0];
  const me = ranked.find((m) => m.isMe) || ranked[0];
  const aboveMe = ranked.find((m) => m.rank === (me?.rank || 1) - 1);
  const currentMetricMeta = METRICS.find((m) => m.key === metric) || METRICS[0];

  const gapToNext = aboveMe ? Math.max(0, (aboveMe[metric] || 0) - (me[metric] || 0)) : 0;

  const podium = useMemo(() => {
    const byPoints = rankMembers(squad.members, 'weeklyPoints');
    return {
      first: byPoints[0],
      second: byPoints[1],
      third: byPoints[2],
    };
  }, [squad.members]);

  const handleCopyCode = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(squad.inviteCode).catch(() => {});
    }
    setCopied(true);
    showToast(`Copied invite code: ${squad.inviteCode}`);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (createSquad(squadNameInput)) {
      setSquadNameInput('');
      setModalMode(null);
    }
  };

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    if (joinSquad(inviteInput)) {
      setInviteInput('');
      setModalMode(null);
    }
  };

  return (
    <div className="app-content animate-in">
      {/* Header */}
      <div className="row-between">
        <div>
          <span className="eyebrow">Friend Competition</span>
          <h1 className="h1 mt-1">{squad.name}</h1>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setModalMode('join')}
            aria-label="Join squad"
            title="Join squad"
          >
            <UserPlus size={17} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setModalMode('create')}
            aria-label="Create squad"
            title="Create squad"
          >
            <Plus size={18} />
          </button>
        </div>
      </div>

      {/* Invite Code Bar */}
      <div className="code-box">
        <div>
          <div className="text-xs text-secondary">Squad Invite Code</div>
          <div className="code-text">{squad.inviteCode}</div>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopyCode}>
          {copied ? <Check size={14} color="#B7FF00" /> : <Copy size={14} />}
          {copied ? 'Copied' : 'Share'}
        </button>
      </div>

      {/* Weekly Leader / Podium Card */}
      <div className="card card-accent">
        <div className="row-between" style={{ marginBottom: 12 }}>
          <span className="badge badge-accent">
            <Crown size={12} />
            Weekly Leader: {leader?.isMe ? 'You' : leader?.name}
          </span>
          <span className="text-xs text-secondary">
            <Users size={12} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
            {squad.members.length} mates
          </span>
        </div>

        <div className="podium-grid">
          {/* 2nd */}
          {podium.second && (
            <div className="podium-slot">
              <span className="text-xs text-secondary" style={{ fontWeight: 800 }}>#2</span>
              <Avatar initials={podium.second.initials} color={podium.second.avatarColor} size="md" />
              <div className="text-xs truncate" style={{ fontWeight: 700, width: '100%' }}>
                {podium.second.isMe ? 'You' : podium.second.name}
              </div>
              <div className="text-xs text-secondary">{podium.second.weeklyPoints} pts</div>
            </div>
          )}

          {/* 1st */}
          {podium.first && (
            <div className="podium-slot first">
              <Crown size={16} color="#B7FF00" />
              <Avatar initials={podium.first.initials} color={podium.first.avatarColor} size="lg" ring />
              <div className="text-sm truncate" style={{ fontWeight: 800, width: '100%' }}>
                {podium.first.isMe ? 'You' : podium.first.name}
              </div>
              <div className="text-xs text-accent" style={{ fontWeight: 800 }}>
                {podium.first.weeklyPoints} pts
              </div>
            </div>
          )}

          {/* 3rd */}
          {podium.third && (
            <div className="podium-slot">
              <span className="text-xs" style={{ fontWeight: 800, color: '#FFD166' }}>#3</span>
              <Avatar initials={podium.third.initials} color={podium.third.avatarColor} size="md" />
              <div className="text-xs truncate" style={{ fontWeight: 700, width: '100%' }}>
                {podium.third.isMe ? 'You' : podium.third.name}
              </div>
              <div className="text-xs text-secondary">{podium.third.weeklyPoints} pts</div>
            </div>
          )}
        </div>

        {/* Friendly Gap Message */}
        <div className="mt-3">
          {aboveMe ? (
            <>
              <div className="row-between text-xs" style={{ marginBottom: 6 }}>
                <span className="text-secondary">
                  Just <strong className="text-accent">{gapToNext} {currentMetricMeta.short}</strong> behind{' '}
                  {aboveMe.name} (#{aboveMe.rank})
                </span>
                <span className="text-xs text-muted">Friendly pace</span>
              </div>
              <ProgressBar
                value={me[metric] || 0}
                max={Math.max(1, aboveMe[metric] || 1)}
                size="sm"
              />
            </>
          ) : (
            <div className="row" style={{ gap: 6, justifyContent: 'center' }}>
              <Sparkles size={14} color="#B7FF00" />
              <span className="text-xs text-accent" style={{ fontWeight: 700 }}>
                You’re leading the squad! Cheer your mates forward.
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Metric Toggle Tabs */}
      <div className="seg-tabs" role="tablist" aria-label="Compare leaderboard metric">
        {METRICS.map((m) => (
          <button
            key={m.key}
            type="button"
            role="tab"
            aria-selected={metric === m.key}
            className={`seg-tab ${metric === m.key ? 'active' : ''}`}
            onClick={() => setMetric(m.key)}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Leaderboard List */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 10 }}>
          <div className="row" style={{ gap: 6 }}>
            <Trophy size={16} color="#B7FF00" />
            <h2 className="h3">Weekly Standings</h2>
          </div>
          <span className="text-xs text-muted">Demo squad</span>
        </div>

        <div className="lb-list">
          {ranked.map((member) => (
            <LeaderboardRow
              key={member.id}
              member={member}
              metric={metric}
              metricLabel={currentMetricMeta.short}
              onCheer={sendCheer}
            />
          ))}
        </div>

        <div className="row-between mt-3" style={{ gap: 8 }}>
          <button type="button" className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => setModalMode('join')}>
            <UserPlus size={14} />
            Join Squad
          </button>
          <button type="button" className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => setModalMode('create')}>
            <Plus size={14} />
            Create Squad
          </button>
        </div>
      </div>

      {/* Squad Activity Feed */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 6 }}>
          <h2 className="h3">Squad Activity Feed</h2>
          <span className="text-xs text-muted">Cheer to motivate</span>
        </div>
        <div>
          {activities.slice(0, 8).map((item) => (
            <ActivityFeedItem key={item.id} item={item} onCheer={cheerActivity} />
          ))}
        </div>
      </div>

      {/* Create Squad Modal */}
      <Modal
        open={modalMode === 'create'}
        onClose={() => setModalMode(null)}
        title="Create a New Squad"
      >
        <form onSubmit={handleCreateSubmit} className="col" style={{ gap: 14 }}>
          <p className="text-sm text-secondary">
            Start a private fitness circle with your friends. You’ll get an invite code to share.
          </p>
          <div className="field">
            <label htmlFor="sq-name">Squad name</label>
            <input
              id="sq-name"
              className="input"
              placeholder="e.g. Hostel Morning Crew"
              value={squadNameInput}
              onChange={(e) => setSquadNameInput(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block">
            Create Squad & Get Code
          </button>
        </form>
      </Modal>

      {/* Join Squad Modal */}
      <Modal
        open={modalMode === 'join'}
        onClose={() => setModalMode(null)}
        title="Join a Squad"
      >
        <form onSubmit={handleJoinSubmit} className="col" style={{ gap: 14 }}>
          <p className="text-sm text-secondary">
            Enter a friend’s invite code. Try demo codes:{' '}
            <strong className="text-accent">CAMPUS4</strong>,{' '}
            <strong className="text-accent">HOSTEL9</strong>, or{' '}
            <strong className="text-accent">STEPUP2</strong>.
          </p>
          <div className="field">
            <label htmlFor="sq-code">Invite code</label>
            <input
              id="sq-code"
              className="input"
              placeholder="e.g. HOSTEL9"
              value={inviteInput}
              onChange={(e) => setInviteInput(e.target.value.toUpperCase())}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block">
            Join Squad
          </button>
        </form>
      </Modal>
    </div>
  );
}
