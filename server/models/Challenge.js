import mongoose from 'mongoose';

const challengeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, enum: ['Individual', 'Squad', 'Comeback'], default: 'Individual' },
    target: { type: Number, required: true },
    unit: { type: String, default: 'days' },
    rewardPoints: { type: Number, default: 100 },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Challenge', challengeSchema);
