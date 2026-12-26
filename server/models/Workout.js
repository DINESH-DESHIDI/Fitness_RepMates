import mongoose from 'mongoose';

const workoutSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    exercises: [{ type: String }],
    duration: { type: Number, required: true },
    dedupeKey: { type: String, index: true },
    pointsEarned: { type: Number, default: 50 },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

workoutSchema.index({ userId: 1, dedupeKey: 1 }, { unique: true, sparse: true });

export default mongoose.model('Workout', workoutSchema);
