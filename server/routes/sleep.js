const express = require('express');
const router = express.Router();
const { auth } = require('./auth');
const Sleep = require('../models/Sleep');

// Add sleep record
router.post('/', auth, async (req, res) => {
  try {
    const { date, bedTime, wakeTime, quality, notes } = req.body;
    
    const bed = new Date(bedTime);
    const wake = new Date(wakeTime);
    const duration = (wake - bed) / (1000 * 60 * 60); // hours

    const sleep = new Sleep({
      userId: req.userId,
      date,
      bedTime: bed,
      wakeTime: wake,
      duration,
      quality,
      notes
    });

    await sleep.save();
    res.status(201).json(sleep);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get sleep records
router.get('/', auth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let query = { userId: req.userId };
    
    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const sleepRecords = await Sleep.find(query).sort({ date: -1 });
    res.json(sleepRecords);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get sleep stats
router.get('/stats', auth, async (req, res) => {
  try {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const sleepRecords = await Sleep.find({
      userId: req.userId,
      date: { $gte: weekAgo }
    });

    const avgDuration = sleepRecords.length > 0
      ? sleepRecords.reduce((sum, s) => sum + s.duration, 0) / sleepRecords.length
      : 0;

    const qualityCount = sleepRecords.reduce((acc, s) => {
      acc[s.quality] = (acc[s.quality] || 0) + 1;
      return acc;
    }, {});

    res.json({
      avgDuration: avgDuration.toFixed(1),
      totalNights: sleepRecords.length,
      qualityDistribution: qualityCount
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete sleep record
router.delete('/:id', auth, async (req, res) => {
  try {
    await Sleep.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });
    res.json({ message: 'Sleep record deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;