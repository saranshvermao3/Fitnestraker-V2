const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  title: String,
  content: {
    type: String,
    required: true
  },
  mood: {
    type: String,
    enum: ['excellent', 'good', 'okay', 'bad', 'terrible']
  },
  energy: {
    type: Number,
    min: 1,
    max: 10
  },
  tags: [String]
});

module.exports = mongoose.model('Note', NoteSchema);