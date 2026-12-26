import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  Cell,
} from 'recharts';
import {
  Edit3,
  Flame,
  Footprints,
  Heart,
  RefreshCw,
  Sparkles,
  Trophy,
  Users,
  Bell,
  Clock,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  Avatar,
  DemoBadge,
  Modal,
  ProgressBar,
  ToggleSwitch,
} from '../components/common/UI';
import { getLeagueInfo, getRelativeTime } from '../utils/points';

const ACH_ICONS = {
  Footprints,
  Users,
  Flame,
  Heart,
  Trophy,
  Sparkles,
};

const GOALS = ['General fitness', 'Strength', 'Weight management', 'Flexibility'];
const LEVELS = ['Beginner', 'Getting back into it', 'Lightly active'];

export default function ProfilePage() {
  const {
    user,
    meMember,
    weeklyChart,
    workoutHistory,
    achievements,
    avatarColors,
    backendStatus,
    updateProfile,
    toggleNotification,
    toggleComebackMode,
    resetDemoData,
  } = useApp();

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({
    name: user.name,
    fitnessGoal: user.fitnessGoal,
    fitnessLevel: user.fitnessLevel,
    weeklyGoal: user.weeklyGoal || 5,
    avatarColor: user.avatarColor,
  });

  const league = getLeagueInfo(user.totalPoints);
  const unlockedCount = achievements.filter((a) => a.isUnlocked).length;

  const openEdit = () => {
    setForm({
      name: user.name,
      fitnessGoal: user.fitnessGoal,
      fitnessLevel: user.fitnessLevel,
      weeklyGoal: user.weeklyGoal || 5,
      avatarColor: user.avatarColor,
    });
    setEditOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return;
    updateProfile({
      ...form,
      weeklyGoal: Number(form.weeklyGoal) || 5,
    });
    setEditOpen(false);
  };

  return (
    <div className="app-content animate-in">
      {/* Header */}
      <div className="row-between">
        <div>
          <span className="eyebrow">Your Journey</span>
          <h1 className="h1 mt-1">Profile</h1>
        </div>
        <DemoBadge mode={backendStatus.mode} />
      </div>

      {/* User Profile Card */}
      <div className="card card-accent">
        <div className="row" style={{ gap: 14 }}>
          <Avatar initials={user.initials} color={user.avatarColor} size="lg" ring />
          <div className="col min-w-0" style={{ flex: 1, gap: 3 }}>
            <div className="row-between">
              <h2 className="h2 truncate">{user.name}</h2>
              <button type="button" className="icon-btn" onClick={openEdit} aria-label="Edit profile">
                <Edit3 size={16} />
              </button>
            </div>
            <div className="row-wrap" style={{ gap: 6 }}>
              <span className="badge badge-accent">{user.fitnessGoal}</span>
              <span className="badge">{user.fitnessLevel}</span>
            </div>
          </div>
        </div>

        <div className="grid-3 mt-3">
          <div>
            <div className="text-xs text-secondary">Total pts</div>
            <div className="stat-lg text-accent mt-1">{user.totalPoints}</div>
          </div>
          <div>
            <div className="text-xs text-secondary">Workouts</div>
            <div className="stat-lg mt-1">{workoutHistory.length}</div>
          </div>
          <div>
            <div className="text-xs text-secondary">Active min</div>
            <div className="stat-lg mt-1">{meMember?.activeMinutes || user.activeMinutes}</div>
          </div>
        </div>

        {/* League Progress */}
        <div className="mt-3">
          <div className="row-between text-xs" style={{ marginBottom: 6 }}>
            <span className="text-secondary">
              League: <strong style={{ color: '#F4F7F2' }}>{league.current.name}</strong>
            </span>
            <span className="text-accent" style={{ fontWeight: 700 }}>
              {league.next ? `${league.pointsToNext} pts to ${league.next.name}` : 'Max league!'}
            </span>
          </div>
          <ProgressBar value={league.progressPct} max={100} size="sm" />
        </div>
      </div>

      {/* Weekly Workout Chart (Recharts) */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 8 }}>
          <div>
            <h3 className="h3">Weekly Active Minutes</h3>
            <span className="text-xs text-secondary">Consistency over intensity</span>
          </div>
          <span className="badge badge-accent">{meMember?.consistencyPct || 80}% steady</span>
        </div>

        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyChart} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#A4AEA5', fontSize: 11, fontWeight: 600 }}
              />
              <Tooltip
                cursor={{ fill: 'rgba(183, 255, 0, 0.06)' }}
                contentStyle={{
                  background: '#121A14',
                  border: '1px solid rgba(183, 255, 0, 0.28)',
                  borderRadius: 12,
                  color: '#F4F7F2',
                  fontSize: 12,
                }}
                formatter={(val) => [`${val} min`, 'Active']}
              />
              <Bar dataKey="minutes" radius={[8, 8, 4, 4]} maxBarSize={28}>
                {weeklyChart.map((entry, idx) => (
                  <Cell
                    key={`cell-${idx}`}
                    fill={entry.minutes > 0 ? '#B7FF00' : 'rgba(244, 247, 242, 0.12)'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Achievements */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 10 }}>
          <h3 className="h3">Achievements</h3>
          <span className="text-xs text-accent" style={{ fontWeight: 700 }}>
            {unlockedCount} / {achievements.length} unlocked
          </span>
        </div>
        <div className="ach-grid">
          {achievements.map((ach) => {
            const Icon = ACH_ICONS[ach.icon] || Trophy;
            return (
              <div key={ach.id} className={`ach-card ${ach.isUnlocked ? 'unlocked' : 'locked'}`}>
                <span className="ach-icon">
                  <Icon size={17} />
                </span>
                <strong className="text-xs" style={{ fontSize: '0.82rem' }}>{ach.title}</strong>
                <span className="text-xs text-secondary" style={{ lineHeight: 1.35 }}>
                  {ach.description}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Workout History */}
      <div className="card">
        <h3 className="h3" style={{ marginBottom: 8 }}>Workout History</h3>
        <div className="col" style={{ gap: 8 }}>
          {workoutHistory.slice(0, 6).map((w) => (
            <div
              key={w.id}
              className="row-between"
              style={{
                padding: '10px 12px',
                borderRadius: 14,
                background: 'rgba(244,247,242,0.03)',
                border: '1px solid var(--border-soft)',
              }}
            >
              <div className="col" style={{ gap: 2 }}>
                <strong className="text-sm">{w.title}</strong>
                <span className="text-xs text-muted">
                  <Clock size={11} style={{ display: 'inline', verticalAlign: '-1px', marginRight: 3 }} />
                  {w.duration} min · {getRelativeTime(w.completedAt)}
                  {w.sample ? ' · sample' : ''}
                </span>
              </div>
              <span className="badge badge-accent">+{w.pointsEarned} pts</span>
            </div>
          ))}
        </div>
      </div>

      {/* Preferences & Comeback Mode Preview */}
      <div className="card">
        <div className="row" style={{ gap: 6, marginBottom: 10 }}>
          <Bell size={16} color="#B7FF00" />
          <h3 className="h3">Preferences</h3>
        </div>
        <div className="col" style={{ gap: 12 }}>
          <div className="row-between">
            <div className="col" style={{ gap: 1 }}>
              <span className="text-sm" style={{ fontWeight: 700 }}>Preview Comeback Mode</span>
              <span className="text-xs text-secondary">Test the guilt-free return banner on Home</span>
            </div>
            <ToggleSwitch
              checked={user.comebackMode}
              onChange={toggleComebackMode}
              label="Toggle Comeback Mode preview"
            />
          </div>
          <div className="divider" />
          <div className="row-between">
            <div className="col" style={{ gap: 1 }}>
              <span className="text-sm" style={{ fontWeight: 700 }}>Daily movement reminders</span>
              <span className="text-xs text-secondary">Gentle nudge for quick 5–15 min sessions</span>
            </div>
            <ToggleSwitch
              checked={user.notifications?.dailyReminder}
              onChange={() => toggleNotification('dailyReminder')}
              label="Toggle daily reminders"
            />
          </div>
          <div className="row-between">
            <div className="col" style={{ gap: 1 }}>
              <span className="text-sm" style={{ fontWeight: 700 }}>Squad cheers & updates</span>
              <span className="text-xs text-secondary">Know when friends send encouragement</span>
            </div>
            <ToggleSwitch
              checked={user.notifications?.squadCheers}
              onChange={() => toggleNotification('squadCheers')}
              label="Toggle squad cheers notifications"
            />
          </div>
        </div>
      </div>

      {/* Reset Demo */}
      <button type="button" className="btn btn-secondary btn-block" onClick={resetDemoData}>
        <RefreshCw size={15} />
        Reset Demo Data
      </button>

      {/* Edit Profile Modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Profile">
        <form onSubmit={handleSave} className="col" style={{ gap: 14 }}>
          <div className="row-wrap" style={{ justifyContent: 'center' }}>
            {avatarColors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setForm((f) => ({ ...f, avatarColor: c }))}
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: c,
                  border: form.avatarColor === c ? '3px solid #F4F7F2' : '2px solid transparent',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {form.avatarColor === c && <Check size={14} color="#050706" strokeWidth={3} />}
              </button>
            ))}
          </div>

          <div className="field">
            <label htmlFor="edit-name">Name</label>
            <input
              id="edit-name"
              className="input"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="edit-goal">Fitness goal</label>
            <select
              id="edit-goal"
              className="select"
              value={form.fitnessGoal}
              onChange={(e) => setForm((f) => ({ ...f, fitnessGoal: e.target.value }))}
            >
              {GOALS.map((g) => (
                <option key={g} value={g} style={{ background: '#0E1410' }}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="edit-level">Fitness level</label>
            <select
              id="edit-level"
              className="select"
              value={form.fitnessLevel}
              onChange={(e) => setForm((f) => ({ ...f, fitnessLevel: e.target.value }))}
            >
              {LEVELS.map((l) => (
                <option key={l} value={l} style={{ background: '#0E1410' }}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="edit-weekly">Weekly workout goal (days)</label>
            <input
              id="edit-weekly"
              className="input"
              type="number"
              min={1}
              max={7}
              value={form.weeklyGoal}
              onChange={(e) => setForm((f) => ({ ...f, weeklyGoal: e.target.value }))}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            Save Changes
          </button>
        </form>
      </Modal>
    </div>
  );
}
