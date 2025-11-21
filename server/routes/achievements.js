const express = require('express');
const router = express.Router();
const { auth } = require('./auth');
const Achievement = require('../models/Achievement');

// Get user achievements
router.get('/', auth, async (req, res) => {
  try {
    const achievements = await Achievement.find({ userId: req.userId })
      .sort({ unlockedAt: -1 });
    res.json(achievements);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create achievement (internal use)
router.post('/', auth, async (req, res) => {
  try {
    const achievement = new Achievement({
      userId: req.userId,
      ...req.body
    });
    await achievement.save();
    res.status(201).json(achievement);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;