const mongoose = require('mongoose');

const MeasurementSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  weight: Number,
  bodyFat: Number,
  muscleMass: Number,
  chest: Number,
  waist: Number,
  hips: Number,
  thighs: Number,
  arms: Number,
  notes: String
});

module.exports = mongoose.model('Measurement', MeasurementSchema);