import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'dev_secret_change_me', {
    expiresIn: '7d',
  });
}

function makeInitials(name = 'RM') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export async function register(req, res, next) {
  try {
    const { name, email, password, fitnessGoal, fitnessLevel } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({ message: 'Provide name, valid email, and password (min 6 chars).' });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase(),
      passwordHash,
      avatar: { initials: makeInitials(name), color: '#B7FF00' },
      fitnessGoal: fitnessGoal || 'General fitness',
      fitnessLevel: fitnessLevel || 'Beginner',
    });
    const token = signToken(user._id);
    return res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        fitnessGoal: user.fitnessGoal,
        fitnessLevel: user.fitnessLevel,
        totalPoints: user.totalPoints,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }
    const token = signToken(user._id);
    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        fitnessGoal: user.fitnessGoal,
        fitnessLevel: user.fitnessLevel,
        totalPoints: user.totalPoints,
        weeklyPoints: user.weeklyPoints,
      },
    });
  } catch (err) {
    next(err);
  }
}
