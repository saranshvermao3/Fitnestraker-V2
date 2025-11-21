const mongoose = require('mongoose');

const PhotoSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  url: {
    type: String,
    required: true
  },
  cloudinaryId: String,
  date: {
    type: Date,
    default: Date.now
  },
  type: {
    type: String,
    enum: ['front', 'side', 'back', 'other'],
    default: 'front'
  },
  weight: Number,
  notes: String
});

module.exports = mongoose.model('Photo', PhotoSchema);