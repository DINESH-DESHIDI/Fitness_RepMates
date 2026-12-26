import { loadToken } from '../utils/storage';

const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  if (!API_BASE) {
    throw new Error('NO_API_CONFIGURED');
  }
  const token = loadToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Request failed (${res.status})`);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  isConfigured: () => Boolean(API_BASE),
  health: () => request('/health'),
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/users/me'),
  updateProfile: (payload) => request('/users/me', { method: 'PATCH', body: JSON.stringify(payload) }),
  getSquad: () => request('/squads/current'),
  createSquad: (name) => request('/squads', { method: 'POST', body: JSON.stringify({ name }) }),
  joinSquad: (inviteCode) => request('/squads/join', { method: 'POST', body: JSON.stringify({ inviteCode }) }),
  cheerMember: (memberId, message) =>
    request('/squads/cheer', { method: 'POST', body: JSON.stringify({ memberId, message }) }),
  completeWorkout: (payload) => request('/workouts/complete', { method: 'POST', body: JSON.stringify(payload) }),
  getChallenges: () => request('/challenges'),
  toggleChallenge: (challengeId) =>
    request(`/challenges/${challengeId}/toggle`, { method: 'POST' }),
  getActivities: () => request('/activities'),
};
