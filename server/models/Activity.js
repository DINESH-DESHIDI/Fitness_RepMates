import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    squadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Squad', default: null },
    activityType: {
      type: String,
      enum: ['workout', 'achievement', 'challenge', 'rank', 'cheer', 'squad'],
      required: true,
    },
    description: { type: String, required: true },
    points: { type: Number, default: 0 },
    cheers: [{ message: String, fromUserId: mongoose.Schema.Types.ObjectId }],
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('Activity', activitySchema);
