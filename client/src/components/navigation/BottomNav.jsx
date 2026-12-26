import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Trophy, Target, User } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Home', Icon: Home, end: true },
  { to: '/compete', label: 'Compete', Icon: Trophy },
  { to: '/challenges', label: 'Challenges', Icon: Target },
  { to: '/profile', label: 'Profile', Icon: User },
];

export function BottomNav() {
  return (
    <nav className="bottom-nav-wrap" aria-label="Main navigation">
      <div className="bottom-nav">
        {NAV_ITEMS.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon size={20} strokeWidth={2.3} />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
