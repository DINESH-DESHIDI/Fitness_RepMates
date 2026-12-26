import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Flame, CheckCircle2, Info } from 'lucide-react';

export function Avatar({ initials, color = '#B7FF00', size = 'md', ring = false, className = '' }) {
  return (
    <span
      className={`avatar avatar-${size} ${ring ? 'ring' : ''} ${className}`}
      style={{ background: color }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export function ProgressBar({ value = 0, max = 100, size = 'md', tone = 'accent' }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;
  const fillClass = tone === 'warning' ? 'progress-fill warning' : tone === 'info' ? 'progress-fill info' : 'progress-fill';
  const trackClass = size === 'lg' ? 'progress-track lg' : size === 'sm' ? 'progress-track sm' : 'progress-track';
  return (
    <div className={trackClass} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className={fillClass} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="row-between" style={{ marginBottom: 14 }}>
          <h3 className="h2">{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close modal">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}

export function ToastHost({ toasts }) {
  if (!toasts || toasts.length === 0) return null;
  return (
    <div className="toast-wrap" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.variant === 'warn' ? 'warn' : ''}`}>
          {t.variant === 'warn' ? (
            <Info size={18} color="#FFD166" />
          ) : (
            <CheckCircle2 size={18} color="#B7FF00" />
          )}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

export function DemoBadge({ mode = 'demo' }) {
  return (
    <span className={`demo-pill ${mode === 'live' ? 'live' : ''}`}>
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: mode === 'live' ? '#B7FF00' : '#7BDFF2',
        }}
      />
      {mode === 'live' ? 'Live API' : 'Demo Mode'}
    </span>
  );
}

export function BrandLogo() {
  return (
    <span className="brand-mark">
      <span className="brand-dot">
        <Flame size={16} strokeWidth={2.6} />
      </span>
      <span>REP MATES</span>
    </span>
  );
}

export function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      className={`toggle ${checked ? 'on' : ''}`}
      onClick={onChange}
      role="switch"
      aria-checked={checked}
      aria-label={label}
    >
      <span className="toggle-knob" />
    </button>
  );
}
