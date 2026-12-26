# REP MATES — Social Fitness & Friendly Competition Platform

> "Fitness becomes easier when friends move forward together."

REP MATES is a mobile-first **MERN** social fitness platform built for beginners, college students, and young adults (18–25). It replaces intimidating solo fitness dashboards with friendly squad competition, short 5–30 minute workouts, encouragement cheers, weekly challenges, and a guilt-free **Comeback Mode**.

---

## Features Implemented

- **Onboarding & Instant Guest Demo**: 3-step beginner-friendly setup (name, avatar color, goal, level, workout duration, location, equipment) plus a one-tap **Explore as Guest** demo option.
- **Home Dashboard**: Personalized greeting, dynamic motivation message, **Comeback Mode** welcome-back banner, weekly goal progress, current squad rank & points, quick 5/10/15/20/30 min workout picker, active challenge preview, and recent friend activity.
- **Friend Competition (Compete Tab)**: Preloaded **Campus Fit Squad** leaderboard (Rahul 320 pts, Arjun 280 pts, You 240 pts, Kiran 180 pts), podium view, metric toggle (**Points / Workouts / Minutes / Steady**), points-to-next-rank tracker, **Cheer** encouragement reactions, invite code sharing, Create Squad & Join Squad modals, and live activity feed.
- **Points & Gamification**: Transparent rules (`+50` workout, `+20` daily activity, `+100` weekly challenge, `+50` weekly consistency goal) with **duplicate-reward prevention**, leagues, and unlockable achievement badges.
- **Daily Workout Sessions**: Guided routines for 5, 10, 15, 20, and 30 minutes with warm-up, cool-down, exercise instructions, completion checkboxes, session progress bar, and celebration modal.
- **Weekly Challenges**: Filterable individual, squad, and comeback challenges with join/leave toggles, live progress updates when logging workouts, participant stacks, and claimable bonus rewards.
- **Comeback Mode**: Friendly, non-punishing reset experience that preserves achievements and offers a gentle 5-minute session. Previewable anytime from **Profile → Preferences**.
- **Profile & Progress**: Recharts weekly active-minutes bar chart, league progress, achievements grid, workout history, edit profile modal, notification toggles, and demo data reset.
- **Express + MongoDB Backend**: REST API with JWT + bcrypt authentication, Mongoose models (`User`, `Squad`, `Workout`, `Challenge`, `Activity`, `Achievement`), duplicate-workout prevention index, and graceful demo-mode startup if `MONGODB_URI` is not configured.

---

## Project Structure

```text
rep-mates/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/         # Avatar, ProgressBar, Modal, Toast, DemoBadge, ToggleSwitch
│   │   │   ├── navigation/     # Floating BottomNav (Home, Compete, Challenges, Profile)
│   │   │   ├── workout/        # ExerciseRow & icon illustrations
│   │   │   ├── competition/    # LeaderboardRow & ActivityFeedItem
│   │   │   └── challenges/     # ChallengeCard
│   │   ├── context/            # AppContext (shared state, points engine, local persistence)
│   │   ├── data/               # Seeded demo data & workout catalog
│   │   ├── pages/              # Onboarding, Home, Compete, Challenges, WorkoutSession, Profile
│   │   ├── services/           # Optional Express API client
│   │   ├── styles/             # global.css, components.css, pages.css
│   │   ├── utils/              # points.js, storage.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── server/
│   ├── config/db.js
│   ├── controllers/authController.js
│   ├── middleware/auth.js
│   ├── models/                 # User, Squad, Workout, Challenge, Activity, Achievement
│   ├── routes/                 # authRoutes.js, apiRoutes.js
│   ├── utils/seed.js
│   ├── server.js
│   └── package.json
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Color Theme

| Role | Color |
|---|---|
| Main Background | `#050706` |
| Top Background Glow | `#101A10` |
| Card Gradient | `#0E1410` to `#151F16` |
| Primary Accent | `#B7FF00` |
| Main Text | `#F4F7F2` |
| Secondary Text | `#A4AEA5` |

Typography: **Manrope** (via Google Fonts). On desktop, the app stays centered in a mobile-app shell (`max-width: 440px`) for an authentic mobile-first experience.

---

## Quick Start

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Run the Frontend (Works Immediately in Demo Mode)

```bash
npm run dev:client
```

Open the printed local URL (typically `http://localhost:5173`). No database is required to explore every interactive feature — state persists automatically in `localStorage`.

### 3. Optional: Run the Express + MongoDB Backend

1. Copy `.env.example` to `server/.env` and set your `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL`.
2. Copy `VITE_API_URL=http://localhost:5000/api` into `client/.env`.
3. Optionally seed demo data into MongoDB:
   ```bash
   npm --prefix server run seed
   ```
   Seeded demo login: `alex@demo.repmates.app` / `DemoPass123!`
4. Start the API server:
   ```bash
   npm run dev:server
   ```

> **Note**: If `MONGODB_URI` is omitted or unreachable, the Express server still starts and serves `GET /api/health` with `{ mode: "demo", dbConnected: false }`.

---

## Demo Walkthrough

1. Tap **Explore as Guest (Instant Demo)** on the welcome screen (or complete the 3-step onboarding).
2. On **Home**, pick a **5 / 10 / 15 / 20 / 30 min** workout and tap **Start**.
3. Check off exercises and finish the workout to earn **+50 pts** (plus **+20 pts** daily bonus and **+50 pts** weekly consistency bonus when unlocked).
4. Re-open the same workout the same day to see **duplicate-reward prevention** in action.
5. Open **Compete** to view the updated **Campus Fit Squad** leaderboard, toggle metrics, **Cheer** friends, copy the invite code (`CAMPUS4`), or create/join a squad (`HOSTEL9`, `STEPUP2`).
6. Open **Challenges** to filter, join/leave, and claim bonus rewards when a challenge hits 100%.
7. Open **Profile** to inspect the Recharts weekly chart, achievements, workout history, and toggle **Preview Comeback Mode** to see the guilt-free return experience on Home.

---

## Production Build & Deployment

### Deploy Directly to Vercel (No Render Required)

REP MATES works **100% standalone on Vercel** using persistent browser `localStorage` demo mode — you do **not** need a separate Render backend unless you want live multi-user MongoDB accounts.

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: REP MATES"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. **Import into Vercel**:
   - Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
   - Leave **Root Directory** as `./` (the included root `vercel.json` automatically installs, builds `client/`, serves `client/dist`, and handles React Router SPA rewrites).
   - Click **Deploy**.
   - *(Alternative)* If you prefer setting **Root Directory** to `client`, `client/vercel.json` is also included.

### Optional: Deploy Backend on Render (Only for Live MongoDB Persistence)

- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Env vars: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`
- Then add `VITE_API_URL=https://your-backend-url.onrender.com/api` in Vercel's Environment Variables and redeploy.

---

## Disclaimer

Workout routines are general beginner fitness suggestions for demonstration purposes and do not constitute medical advice.
