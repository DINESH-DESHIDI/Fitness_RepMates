import React from 'react';
import {
  Activity,
  Dumbbell,
  Flame,
  Footprints,
  HeartPulse,
  RotateCw,
  Shield,
  Sparkles,
  Zap,
  Check,
} from 'lucide-react';

const ICON_MAP = {
  Activity,
  Dumbbell,
  Flame,
  Footprints,
  HeartPulse,
  RotateCw,
  Shield,
  Sparkles,
  Zap,
};

export function ExerciseIcon({ name, size = 22 }) {
  const Icon = ICON_MAP[name] || Activity;
  return <Icon size={size} strokeWidth={2.1} />;
}

export function ExerciseRow({ exercise, checked, onToggle }) {
  return (
    <button
      type="button"
      className={`exercise-row ${checked ? 'done' : ''}`}
      onClick={onToggle}
      style={{ width: '100%', textAlign: 'left' }}
    >
      <div className="exercise-illust">
        <ExerciseIcon name={exercise.icon} size={23} />
      </div>
      <div className="col min-w-0" style={{ flex: 1, gap: 3 }}>
        <div className="row-between">
          <span className="h3" style={{ fontSize: '0.94rem' }}>
            {exercise.name}
          </span>
          <span className="badge badge-accent" style={{ fontSize: '0.68rem', padding: '2px 8px' }}>
            {exercise.reps}
          </span>
        </div>
        <p className="text-xs text-secondary" style={{ lineHeight: 1.4 }}>
          {exercise.instruction}
        </p>
      </div>
      <span className={`check-circle ${checked ? 'checked' : ''}`} style={{ marginTop: 6 }}>
        <Check size={16} strokeWidth={3} />
      </span>
    </button>
  );
}
