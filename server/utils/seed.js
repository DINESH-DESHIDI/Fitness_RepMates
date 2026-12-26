import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Squad from '../models/Squad.js';
import Challenge from '../models/Challenge.js';
import Activity from '../models/Activity.js';

async function seed() {
  const ok = await connectDB();
  if (!ok) {
    console.error('Cannot seed without a live MongoDB connection.');
    process.exit(1);
  }

  const demoPassword = await bcrypt.hash('DemoPass123!', 10);

  const usersData = [
    { name: 'Rahul', email: 'rahul@demo.repmates.app', initials: 'RH', color: '#7BDFF2', weeklyPoints: 320, weeklyWorkouts: 6, activeMinutes: 105 },
    { name: 'Arjun', email: 'arjun@demo.repmates.app', initials: 'AJ', color: '#FFD166', weeklyPoints: 280, weeklyWorkouts: 5, activeMinutes: 85 },
    { name: 'Alex', email: 'alex@demo.repmates.app', initials: 'AX', color: '#B7FF00', weeklyPoints: 240, weeklyWorkouts: 4, activeMinutes: 65 },
    { name: 'Kiran', email: 'kiran@demo.repmates.app', initials: 'KR', color: '#F9A8D4', weeklyPoints: 180, weeklyWorkouts: 3, activeMinutes: 50 },
  ];

  const users = [];
  for (const u of usersData) {
    const doc = await User.findOneAndUpdate(
      { email: u.email },
      {
        name: u.name,
        email: u.email,
        passwordHash: demoPassword,
        avatar: { initials: u.initials, color: u.color },
        totalPoints: u.weeklyPoints,
        weeklyPoints: u.weeklyPoints,
        weeklyWorkouts: u.weeklyWorkouts,
        activeMinutes: u.activeMinutes,
      },
      { upsert: true, new: true }
    );
    users.push(doc);
  }

  const squad = await Squad.findOneAndUpdate(
    { inviteCode: 'CAMPUS4' },
    {
      name: 'Campus Fit Squad',
      inviteCode: 'CAMPUS4',
      members: users.map((u) => u._id),
      createdBy: users[0]._id,
    },
    { upsert: true, new: true }
  );

  await User.updateMany({ _id: { $in: users.map((u) => u._id) } }, { squadId: squad._id });

  const endDate = new Date(Date.now() + 7 * 86400000);
  await Challenge.deleteMany({});
  await Challenge.insertMany([
    {
      title: '5-Day Consistency Challenge',
      description: 'Complete any short workout on 5 different days this week.',
      category: 'Individual',
      target: 5,
      unit: 'days',
      rewardPoints: 100,
      participants: users.map((u) => u._id),
      endDate,
    },
    {
      title: '100 Active Minutes Challenge',
      description: 'Collect 100 active minutes this week.',
      category: 'Individual',
      target: 100,
      unit: 'mins',
      rewardPoints: 100,
      participants: users.slice(0, 3).map((u) => u._id),
      endDate,
    },
    {
      title: 'Squad Workout Challenge',
      description: 'Hit 20 combined workouts as Campus Fit Squad.',
      category: 'Squad',
      target: 20,
      unit: 'workouts',
      rewardPoints: 100,
      participants: users.map((u) => u._id),
      endDate,
    },
  ]);

  await Activity.deleteMany({ squadId: squad._id });
  await Activity.create({
    userId: users[0]._id,
    squadId: squad._id,
    activityType: 'workout',
    description: 'completed a 15-minute Campus Energy Builder workout.',
    points: 50,
  });

  console.log('[REP MATES] Seed complete! Demo login: alex@demo.repmates.app / DemoPass123!');
  process.exit(0);
}

seed();
