import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    avatar: {
      initials: { type: String, default: 'RM' },
      color: { type: String, default: '#B7FF00' },
    },
    fitnessGoal: {
      type: String,
      enum: ['General fitness', 'Strength', 'Weight management', 'Flexibility'],
      default: 'General fitness',
    },
    fitnessLevel: { type: String, default: 'Beginner' },
    preferences: {
      preferredDuration: { type: Number, default: 15 },
      workoutLocation: { type: String, default: 'Hostel / Home' },
      equipment: { type: String, default: 'No equipment' },
      weeklyGoal: { type: Number, default: 5 },
      notifications: {
        dailyReminder: { type: Boolean, default: true },
        squadCheers: { type: Boolean, default: true },
      },
    },
    totalPoints: { type: Number, default: 0 },
    weeklyPoints: { type: Number, default: 0 },
    weeklyWorkouts: { type: Number, default: 0 },
    activeMinutes: { type: Number, default: 0 },
    squadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Squad', default: null },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
