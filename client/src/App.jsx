import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { BottomNav } from './components/navigation/BottomNav';
import { ToastHost } from './components/common/UI';
import OnboardingPage from './pages/OnboardingPage';
import HomePage from './pages/HomePage';
import CompetePage from './pages/CompetePage';
import ChallengesPage from './pages/ChallengesPage';
import WorkoutSessionPage from './pages/WorkoutSessionPage';
import ProfilePage from './pages/ProfilePage';

function AppShell() {
  const { user, toasts } = useApp();
  const location = useLocation();
  const hideNav =
    location.pathname.startsWith('/onboarding') || location.pathname.startsWith('/workout');

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname]);

  if (!user.onboarded && !location.pathname.startsWith('/onboarding')) {
    return <Navigate to="/onboarding" replace />;
  }

  return (
    <div className="app-outer">
      <div className="app-shell">
        <ToastHost toasts={toasts} />
        <Routes>
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/" element={<HomePage />} />
          <Route path="/compete" element={<CompetePage />} />
          <Route path="/challenges" element={<ChallengesPage />} />
          <Route path="/workout/:id" element={<WorkoutSessionPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        {!hideNav && <BottomNav />}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </BrowserRouter>
  );
}
