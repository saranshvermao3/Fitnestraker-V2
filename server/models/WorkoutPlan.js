const mongoose = require('mongoose');

const WorkoutPlanSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  name: {
    type: String,
    required: true
  },
  description: String,
  goal: {
    type: String,
    enum: ['strength', 'endurance', 'flexibility', 'weight_loss', 'muscle_gain'],
    required: true
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  duration: Number,
  daysPerWeek: Number,
  isPublic: {
    type: Boolean,
    default: false
  },
  exercises: [{
    name: String,
    sets: Number,
    reps: Number,
    duration: Number,
    rest: Number,
    day: String,
    order: Number
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('WorkoutPlan', WorkoutPlanSchema);