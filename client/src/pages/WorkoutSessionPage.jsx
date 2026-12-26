import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ChevronLeft,
  Clock,
  Flame,
  HeartPulse,
  Sparkles,
  Trophy,
  Wind,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal, ProgressBar } from '../components/common/UI';
import { ExerciseRow } from '../components/workout/ExerciseRow';

export default function WorkoutSessionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { workouts, completeWorkout, squad } = useApp();

  const workout = useMemo(
    () => workouts.find((w) => w.id === id) || workouts[2],
    [workouts, id]
  );

  const [completedIds, setCompletedIds] = useState([]);
  const [resultModal, setResultModal] = useState(null);

  const toggleExercise = (exId) => {
    setCompletedIds((prev) =>
      prev.includes(exId) ? prev.filter((item) => item !== exId) : [...prev, exId]
    );
  };

  const progress = completedIds.length;
  const total = workout.exercises.length;
  const allDone = progress === total;

  const handleFinish = () => {
    const res = completeWorkout(workout.id);
    setResultModal(res);
  };

  return (
    <div className="app-content no-nav animate-in">
      {/* Top Bar */}
      <div className="top-bar">
        <button
          type="button"
          className="icon-btn"
          onClick={() => navigate(-1)}
          aria-label="Go back"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="badge badge-accent">
          <Clock size={12} />
          {workout.duration} min · {workout.level}
        </span>
        <span className="badge">
          <Flame size={12} />
          +50 pts
        </span>
      </div>

      {/* Header */}
      <div className="card card-accent">
        <div className="eyebrow">Workout Session</div>
        <h1 className="h1 mt-1">{workout.title}</h1>
        <p className="text-sm text-secondary mt-1">
          {workout.focus} · {workout.location} · {workout.equipment}
        </p>
        <div className="mt-3">
          <div className="row-between text-xs" style={{ marginBottom: 6 }}>
            <span className="text-secondary">
              Session progress: <strong style={{ color: '#F4F7F2' }}>{progress}</strong> / {total} moves
            </span>
            <span className="text-accent" style={{ fontWeight: 800 }}>
              {Math.round((progress / total) * 100)}%
            </span>
          </div>
          <ProgressBar value={progress} max={total} size="lg" />
        </div>
      </div>

      {/* Warm-up */}
      <div className="card card-compact" style={{ borderColor: 'rgba(123, 223, 242, 0.25)' }}>
        <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
          <span
            className="option-icon"
            style={{ width: 32, height: 32, background: 'rgba(123, 223, 242, 0.14)', color: '#7BDFF2' }}
          >
            <HeartPulse size={16} />
          </span>
          <div className="col" style={{ gap: 2 }}>
            <strong className="text-xs" style={{ color: '#7BDFF2', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Warm-up
            </strong>
            <p className="text-xs text-secondary" style={{ lineHeight: 1.45 }}>
              {workout.warmup}
            </p>
          </div>
        </div>
      </div>

      {/* Exercises */}
      <div className="col" style={{ gap: 10 }}>
        <div className="row-between">
          <h2 className="h3">Tap each exercise when done</h2>
          <button
            type="button"
            className="btn-ghost text-xs text-accent"
            style={{ fontWeight: 700, padding: '4px 8px', borderRadius: 999 }}
            onClick={() =>
              setCompletedIds(allDone ? [] : workout.exercises.map((e) => e.id))
            }
          >
            {allDone ? 'Clear all' : 'Mark all done'}
          </button>
        </div>

        {workout.exercises.map((ex) => (
          <ExerciseRow
            key={ex.id}
            exercise={ex}
            checked={completedIds.includes(ex.id)}
            onToggle={() => toggleExercise(ex.id)}
          />
        ))}
      </div>

      {/* Cool-down */}
      <div className="card card-compact" style={{ borderColor: 'rgba(183, 255, 0, 0.2)' }}>
        <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
          <span
            className="option-icon"
            style={{ width: 32, height: 32, background: 'var(--accent-dim)', color: '#B7FF00' }}
          >
            <Wind size={16} />
          </span>
          <div className="col" style={{ gap: 2 }}>
            <strong className="text-xs text-accent" style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Cool-down
            </strong>
            <p className="text-xs text-secondary" style={{ lineHeight: 1.45 }}>
              {workout.cooldown}
            </p>
          </div>
        </div>
      </div>

      <p className="text-xs text-muted" style={{ textAlign: 'center', lineHeight: 1.4 }}>
        General fitness routine only — not medical advice. Move at a comfortable pace and stop if anything feels uncomfortable.
      </p>

      {/* Finish Action */}
      <div style={{ marginTop: 4 }}>
        <button
          type="button"
          className="btn btn-primary btn-lg btn-block"
          disabled={progress === 0}
          onClick={handleFinish}
        >
          <CheckCircle2 size={18} />
          {progress === 0
            ? 'Check off at least 1 exercise'
            : allDone
              ? 'Finish Workout & Earn Points'
              : `Finish Early (${progress}/${total}) & Log`}
        </button>
      </div>

      {/* Celebration Modal */}
      <Modal
        open={Boolean(resultModal)}
        onClose={() => {
          setResultModal(null);
          navigate('/');
        }}
        title={resultModal?.duplicate ? 'Already Logged Today' : 'Workout Complete!'}
      >
        <div className="col" style={{ alignItems: 'center', textAlign: 'center', gap: 12 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: resultModal?.duplicate ? 'rgba(255, 209, 102, 0.16)' : 'var(--accent-dim)',
              border: `1px solid ${resultModal?.duplicate ? 'rgba(255, 209, 102, 0.4)' : 'var(--accent-border)'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: resultModal?.duplicate ? '#FFD166' : '#B7FF00',
            }}
          >
            {resultModal?.duplicate ? <Sparkles size={28} /> : <Trophy size={30} />}
          </div>

          {resultModal?.duplicate ? (
            <p className="text-sm text-secondary">
              You already earned points for <strong>{workout.title}</strong> today. REP MATES prevents duplicate rewards so competition stays fair!
            </p>
          ) : (
            <>
              <div className="stat-xl text-accent">+{resultModal?.awarded} pts</div>
              <p className="text-sm text-secondary">
                Awesome job moving with <strong>{squad.name}</strong>. Your leaderboard rank and challenge progress have been updated!
              </p>
              {resultModal?.bonuses?.length > 0 && (
                <div className="row-wrap" style={{ justifyContent: 'center' }}>
                  {resultModal.bonuses.map((b) => (
                    <span key={b} className="badge badge-accent">
                      {b}
                    </span>
                  ))}
                </div>
              )}
              {resultModal?.rankDelta > 0 && (
                <span className="badge badge-warning">
                  You moved up {resultModal.rankDelta} spot{resultModal.rankDelta > 1 ? 's' : ''}!
                </span>
              )}
            </>
          )}

          <div className="grid-2 mt-2" style={{ width: '100%' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setResultModal(null);
                navigate('/');
              }}
            >
              Back Home
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setResultModal(null);
                navigate('/compete');
              }}
            >
              View Squad Rank
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
