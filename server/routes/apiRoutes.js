import express from 'express';
import User from '../models/User.js';
import Squad from '../models/Squad.js';
import Workout from '../models/Workout.js';
import Challenge from '../models/Challenge.js';
import Activity from '../models/Activity.js';
import { requireAuth, requireDb } from '../middleware/auth.js';

const router = express.Router();

// Current user profile
router.get('/users/me', requireDb, requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/me', requireDb, requireAuth, async (req, res, next) => {
  try {
    const allowed = ['name', 'fitnessGoal', 'fitnessLevel', 'preferences', 'avatar'];
    const update = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }
    const user = await User.findByIdAndUpdate(req.userId, update, { new: true }).select('-passwordHash');
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// Squads
router.get('/squads/current', requireDb, requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user?.squadId) return res.json({ squad: null });
    const squad = await Squad.findById(user.squadId).populate(
      'members',
      'name avatar weeklyPoints weeklyWorkouts activeMinutes'
    );
    res.json({ squad });
  } catch (err) {
    next(err);
  }
});

router.post('/squads', requireDb, requireAuth, async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name || name.trim().length < 3) {
      return res.status(400).json({ message: 'Squad name must be at least 3 characters.' });
    }
    const inviteCode =
      name.replace(/[^A-Za-z0-9]/g, '').slice(0, 4).toUpperCase().padEnd(4, 'X') +
      Math.floor(10 + Math.random() * 89);

    const squad = await Squad.create({
      name: name.trim(),
      inviteCode,
      members: [req.userId],
      createdBy: req.userId,
    });
    await User.findByIdAndUpdate(req.userId, { squadId: squad._id });
    res.status(201).json({ squad });
  } catch (err) {
    next(err);
  }
});

router.post('/squads/join', requireDb, requireAuth, async (req, res, next) => {
  try {
    const code = (req.body.inviteCode || '').trim().toUpperCase();
    const squad = await Squad.findOne({ inviteCode: code });
    if (!squad) return res.status(404).json({ message: 'Squad not found for that invite code.' });
    if (!squad.members.some((m) => m.equals(req.userId))) {
      squad.members.push(req.userId);
      await squad.save();
    }
    await User.findByIdAndUpdate(req.userId, { squadId: squad._id });
    res.json({ squad });
  } catch (err) {
    next(err);
  }
});

router.post('/squads/cheer', requireDb, requireAuth, async (req, res, next) => {
  try {
    const { memberId, message } = req.body;
    const sender = await User.findById(req.userId);
    const target = await User.findById(memberId);
    if (!sender || !target) return res.status(404).json({ message: 'Member not found.' });

    const activity = await Activity.create({
      userId: sender._id,
      squadId: sender.squadId,
      activityType: 'cheer',
      description: `cheered ${target.name}: "${message || 'Keep going!'}"`,
      points: 0,
    });
    res.status(201).json({ activity });
  } catch (err) {
    next(err);
  }
});

// Workouts (with duplicate-reward prevention via dedupeKey)
router.post('/workouts/complete', requireDb, requireAuth, async (req, res, next) => {
  try {
    const { title, duration, exercises = [], workoutId } = req.body;
    if (!title || !duration) {
      return res.status(400).json({ message: 'title and duration are required.' });
    }
    const today = new Date().toISOString().slice(0, 10);
    const dedupeKey = `workout:${workoutId || title}:${today}`;

    const existing = await Workout.findOne({ userId: req.userId, dedupeKey });
    if (existing) {
      return res.status(200).json({ duplicate: true, pointsEarned: 0, message: 'Already logged today.' });
    }

    const pointsEarned = 50;
    const workout = await Workout.create({
      userId: req.userId,
      title,
      duration,
      exercises,
      dedupeKey,
      pointsEarned,
    });

    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        $inc: {
          totalPoints: pointsEarned,
          weeklyPoints: pointsEarned,
          weeklyWorkouts: 1,
          activeMinutes: Number(duration),
        },
      },
      { new: true }
    ).select('-passwordHash');

    await Activity.create({
      userId: user._id,
      squadId: user.squadId,
      activityType: 'workout',
      description: `completed a ${duration}-minute ${title} workout.`,
      points: pointsEarned,
    });

    res.status(201).json({ duplicate: false, workout, user, pointsEarned });
  } catch (err) {
    next(err);
  }
});

// Challenges
router.get('/challenges', requireDb, async (req, res, next) => {
  try {
    const challenges = await Challenge.find().sort({ createdAt: -1 });
    res.json({ challenges });
  } catch (err) {
    next(err);
  }
});

router.post('/challenges/:id/toggle', requireDb, requireAuth, async (req, res, next) => {
  try {
    const challenge = await Challenge.findById(req.params.id);
    if (!challenge) return res.status(404).json({ message: 'Challenge not found' });
    const exists = challenge.participants.some((p) => p.equals(req.userId));
    if (exists) {
      challenge.participants = challenge.participants.filter((p) => !p.equals(req.userId));
    } else {
      challenge.participants.push(req.userId);
    }
    await challenge.save();
    res.json({ challenge, joined: !exists });
  } catch (err) {
    next(err);
  }
});

// Activities feed
router.get('/activities', requireDb, requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    const query = user?.squadId ? { squadId: user.squadId } : {};
    const activities = await Activity.find(query)
      .sort({ createdAt: -1 })
      .limit(30)
      .populate('userId', 'name avatar');
    res.json({ activities });
  } catch (err) {
    next(err);
  }
});

export default router;
