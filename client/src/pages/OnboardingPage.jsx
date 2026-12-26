import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  Dumbbell,
  Heart,
  Sparkles,
  Flame,
  Scale,
  MapPin,
  Clock,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Avatar, BrandLogo } from '../components/common/UI';

const GOALS = [
  { label: 'General fitness', desc: 'Feel energetic & build a steady habit', Icon: Flame },
  { label: 'Strength', desc: 'Get stronger with beginner moves', Icon: Dumbbell },
  { label: 'Weight management', desc: 'Move more without strict pressure', Icon: Scale },
  { label: 'Flexibility', desc: 'Loosen up & recover from desk hours', Icon: Sparkles },
];

const LEVELS = ['Beginner', 'Getting back into it', 'Lightly active'];
const DURATIONS = [5, 10, 15, 20, 30];
const LOCATIONS = ['Hostel / Home', 'Park / Outdoors', 'College Gym', 'Anywhere'];
const EQUIPMENT = ['No equipment', 'Yoga mat', 'Light dumbbells', 'Resistance band'];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { completeOnboarding, startDemoGuest, avatarColors } = useApp();

  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    avatarColor: avatarColors[0],
    fitnessGoal: 'General fitness',
    fitnessLevel: 'Beginner',
    preferredDuration: 15,
    workoutLocation: 'Hostel / Home',
    equipment: 'No equipment',
  });

  const initials = (() => {
    const parts = form.name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'YOU';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  })();

  const handleNext = () => {
    if (step === 1 && form.name.trim().length < 2) {
      setError('Please enter your first name or nickname.');
      return;
    }
    setError('');
    if (step < 3) {
      setStep((s) => s + 1);
    } else {
      completeOnboarding(form);
      navigate('/', { replace: true });
    }
  };

  const handleGuest = () => {
    startDemoGuest();
    navigate('/', { replace: true });
  };

  return (
    <div className="app-content no-nav animate-in" style={{ justifyContent: 'space-between', minHeight: '100vh' }}>
      <div className="col" style={{ gap: 18 }}>
        <div className="top-bar">
          {step > 0 ? (
            <button type="button" className="icon-btn" onClick={() => setStep((s) => s - 1)} aria-label="Back">
              <ChevronLeft size={18} />
            </button>
          ) : (
            <BrandLogo />
          )}
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleGuest}>
            Skip to Demo
          </button>
        </div>

        {step > 0 && (
          <div className="step-dots" aria-label={`Step ${step} of 3`}>
            {[1, 2, 3].map((idx) => (
              <span key={idx} className={`step-dot ${step >= idx ? 'active' : ''}`} />
            ))}
          </div>
        )}

        {step === 0 && (
          <div className="col" style={{ gap: 18, marginTop: 14 }}>
            <span className="badge badge-accent" style={{ alignSelf: 'flex-start' }}>
              <Heart size={12} />
              Social Fitness for Friends
            </span>
            <h1 className="h1" style={{ fontSize: '2.15rem' }}>
              Fitness becomes easier when <span className="text-accent">friends move</span> together.
            </h1>
            <p className="text-secondary" style={{ fontSize: '0.96rem', lineHeight: 1.55 }}>
              Create a squad, log quick 5–30 min workouts, cheer each other on, and compete kindly — no guilt when life gets busy.
            </p>

            <div className="card card-accent" style={{ marginTop: 4 }}>
              <div className="eyebrow">Demo Squad Ready</div>
              <div className="row-between mt-2">
                <div>
                  <div className="h3">Campus Fit Squad</div>
                  <div className="text-xs text-secondary">Rahul · Arjun · You · Kiran</div>
                </div>
                <div className="avatar-stack">
                  <Avatar initials="RH" color="#7BDFF2" size="sm" />
                  <Avatar initials="AJ" color="#FFD166" size="sm" />
                  <Avatar initials="AX" color="#B7FF00" size="sm" />
                  <Avatar initials="KR" color="#F9A8D4" size="sm" />
                </div>
              </div>
              <div className="row-wrap mt-3" style={{ gap: 6 }}>
                <span className="badge">Beginner friendly</span>
                <span className="badge">5–30 min sessions</span>
                <span className="badge">Comeback mode</span>
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="col" style={{ gap: 16 }}>
            <div>
              <div className="eyebrow">Step 1 of 3</div>
              <h2 className="h1 mt-1">Let’s set up your profile</h2>
              <p className="text-sm text-secondary mt-1">
                Your squad will see your name and avatar on the leaderboard.
              </p>
            </div>

            <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
              <Avatar initials={initials} color={form.avatarColor} size="xl" ring />
              <div className="row-wrap" style={{ justifyContent: 'center' }}>
                {avatarColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={`Select color ${color}`}
                    onClick={() => setForm((f) => ({ ...f, avatarColor: color }))}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      background: color,
                      border: form.avatarColor === color ? '3px solid #F4F7F2' : '2px solid transparent',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {form.avatarColor === color && <Check size={14} color="#050706" strokeWidth={3} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label htmlFor="onb-name">Your name or nickname</label>
              <input
                id="onb-name"
                className="input"
                type="text"
                placeholder="e.g. Alex, Maya, Sam"
                value={form.name}
                onChange={(e) => {
                  setForm((f) => ({ ...f, name: e.target.value }));
                  if (error) setError('');
                }}
              />
              {error && (
                <span className="text-xs" style={{ color: '#FF6B6B', fontWeight: 700 }}>
                  {error}
                </span>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="col" style={{ gap: 14 }}>
            <div>
              <div className="eyebrow">Step 2 of 3</div>
              <h2 className="h1 mt-1">Pick your main goal</h2>
              <p className="text-sm text-secondary mt-1">
                You can always change this later in your profile.
              </p>
            </div>

            <div className="col" style={{ gap: 10 }}>
              {GOALS.map(({ label, desc, Icon }) => {
                const selected = form.fitnessGoal === label;
                return (
                  <button
                    key={label}
                    type="button"
                    className={`option-card ${selected ? 'selected' : ''}`}
                    onClick={() => setForm((f) => ({ ...f, fitnessGoal: label }))}
                  >
                    <span className="option-icon">
                      <Icon size={18} />
                    </span>
                    <div className="col" style={{ gap: 2, flex: 1 }}>
                      <strong className="text-sm">{label}</strong>
                      <span className="text-xs text-secondary">{desc}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="col mt-2" style={{ gap: 8 }}>
              <span className="text-xs text-secondary" style={{ fontWeight: 700 }}>
                Current fitness level
              </span>
              <div className="row-wrap">
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    className={`chip ${form.fitnessLevel === lvl ? 'active' : ''}`}
                    onClick={() => setForm((f) => ({ ...f, fitnessLevel: lvl }))}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="col" style={{ gap: 16 }}>
            <div>
              <div className="eyebrow">Step 3 of 3</div>
              <h2 className="h1 mt-1">Make workouts fit your day</h2>
              <p className="text-sm text-secondary mt-1">
                We’ll suggest realistic sessions that match your schedule.
              </p>
            </div>

            <div className="col" style={{ gap: 8 }}>
              <div className="row text-xs text-secondary" style={{ fontWeight: 700, gap: 6 }}>
                <Clock size={14} /> Available workout duration
              </div>
              <div className="duration-grid">
                {DURATIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={`duration-btn ${form.preferredDuration === d ? 'active' : ''}`}
                    onClick={() => setForm((f) => ({ ...f, preferredDuration: d }))}
                  >
                    <strong>{d}</strong>
                    <span>min</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="col" style={{ gap: 8 }}>
              <div className="row text-xs text-secondary" style={{ fontWeight: 700, gap: 6 }}>
                <MapPin size={14} /> Preferred workout location
              </div>
              <div className="row-wrap">
                {LOCATIONS.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    className={`chip ${form.workoutLocation === loc ? 'active' : ''}`}
                    onClick={() => setForm((f) => ({ ...f, workoutLocation: loc }))}
                  >
                    {loc}
                  </button>
                ))}
              </div>
            </div>

            <div className="col" style={{ gap: 8 }}>
              <div className="row text-xs text-secondary" style={{ fontWeight: 700, gap: 6 }}>
                <Dumbbell size={14} /> Equipment available
              </div>
              <div className="row-wrap">
                {EQUIPMENT.map((eq) => (
                  <button
                    key={eq}
                    type="button"
                    className={`chip ${form.equipment === eq ? 'active' : ''}`}
                    onClick={() => setForm((f) => ({ ...f, equipment: eq }))}
                  >
                    {eq}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="col" style={{ gap: 10, marginTop: 24 }}>
        <button type="button" className="btn btn-primary btn-lg btn-block" onClick={handleNext}>
          {step === 0 ? 'Get Started' : step < 3 ? 'Continue' : 'Enter My Squad'}
          <ArrowRight size={18} />
        </button>
        {step === 0 && (
          <button type="button" className="btn btn-secondary btn-block" onClick={handleGuest}>
            Explore as Guest (Instant Demo)
          </button>
        )}
      </div>
    </div>
  );
}
