import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  actor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['mention', 'reply', 'reaction', 'meeting', 'announcement', 'message'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  body: {
    type: String,
    default: ''
  },
  link: {
    app: { type: String, default: 'activity' },
    targetId: { type: String, default: '' },
    subId: { type: String, default: '' }
  },
  isRead: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

activitySchema.index({ userId: 1, createdAt: -1 });

export const Activity = mongoose.model('Activity', activitySchema);
