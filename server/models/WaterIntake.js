const mongoose = require('mongoose');

const WaterIntakeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  amount: {
    type: Number,
    required: true
  },
  goal: {
    type: Number,
    default: 2000
  },
  timestamps: [{
    amount: Number,
    time: Date
  }]
});

module.exports = mongoose.model('WaterIntake', WaterIntakeSchema);