const express = require('express');
const router = express.Router();
const { auth } = require('./auth');
const WaterIntake = require('../models/WaterIntake');

// Add water intake
router.post('/', auth, async (req, res) => {
  try {
    const { amount, date } = req.body;
    const today = date ? new Date(date) : new Date();
    today.setHours(0, 0, 0, 0);

    let waterIntake = await WaterIntake.findOne({
      userId: req.userId,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    });

    if (waterIntake) {
      waterIntake.amount += amount;
      waterIntake.timestamps.push({
        amount,
        time: new Date()
      });
    } else {
      waterIntake = new WaterIntake({
        userId: req.userId,
        date: today,
        amount,
        timestamps: [{
          amount,
          time: new Date()
        }]
      });
    }

    await waterIntake.save();
    res.json(waterIntake);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get water intake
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

    const waterIntakes = await WaterIntake.find(query).sort({ date: -1 });
    res.json(waterIntakes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get today's water intake
router.get('/today', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const waterIntake = await WaterIntake.findOne({
      userId: req.userId,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    });

    res.json(waterIntake || { amount: 0, goal: 2000 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;