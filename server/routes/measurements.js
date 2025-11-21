const express = require('express');
const router = express.Router();
const { auth } = require('./auth');
const Measurement = require('../models/Measurement');

// Add measurement
router.post('/', auth, async (req, res) => {
  try {
    const measurement = new Measurement({
      userId: req.userId,
      ...req.body
    });

    await measurement.save();
    res.status(201).json(measurement);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get measurements
router.get('/', auth, async (req, res) => {
  try {
    const measurements = await Measurement.find({ userId: req.userId })
      .sort({ date: -1 });
    res.json(measurements);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get latest measurement
router.get('/latest', auth, async (req, res) => {
  try {
    const measurement = await Measurement.findOne({ userId: req.userId })
      .sort({ date: -1 });
    res.json(measurement);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete measurement
router.delete('/:id', auth, async (req, res) => {
  try {
    await Measurement.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });
    res.json({ message: 'Measurement deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;