const mongoose = require('mongoose');

const ChallengeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: String,
  type: {
    type: String,
    enum: ['workout', 'nutrition', 'water', 'sleep', 'custom'],
    required: true
  },
  goal: {
    type: Number,
    required: true
  },
  unit: String,
  duration: Number,
  startDate: Date,
  endDate: Date,
  participants: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    progress: Number,
    completed: Boolean,
    joinedAt: Date
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  rewards: {
    points: Number,
    badge: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Challenge', ChallengeSchema);