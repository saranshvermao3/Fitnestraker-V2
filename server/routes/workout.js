const express = require('express');
const router = express.Router();
const { auth } = require('./auth');
const Workout = require('../models/Workout');

// Add workout
router.post('/', auth, async (req, res) => {
  try {
    const { type, exercise, duration, caloriesBurned, intensity, notes, date } = req.body;

    const workout = new Workout({
      userId: req.userId,
      type,
      exercise,
      duration,
      caloriesBurned,
      intensity,
      notes,
      date: date || new Date()
    });

    await workout.save();
    res.status(201).json(workout);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all workouts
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

    const workouts = await Workout.find(query).sort({ date: -1 });
    res.json(workouts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get workout statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const { period = 'week' } = req.query;
    
    let startDate = new Date();
    if (period === 'week') {
      startDate.setDate(startDate.getDate() - 7);
    } else if (period === 'month') {
      startDate.setMonth(startDate.getMonth() - 1);
    } else if (period === 'year') {
      startDate.setFullYear(startDate.getFullYear() - 1);
    }

    const workouts = await Workout.find({
      userId: req.userId,
      date: { $gte: startDate }
    });

    const stats = {
      totalWorkouts: workouts.length,
      totalDuration: workouts.reduce((sum, w) => sum + w.duration, 0),
      totalCalories: workouts.reduce((sum, w) => sum + w.caloriesBurned, 0),
      avgDuration: 0,
      avgCalories: 0,
      byType: {}
    };

    if (workouts.length > 0) {
      stats.avgDuration = Math.round(stats.totalDuration / workouts.length);
      stats.avgCalories = Math.round(stats.totalCalories / workouts.length);
    }

    workouts.forEach(w => {
      if (!stats.byType[w.type]) {
        stats.byType[w.type] = { count: 0, duration: 0, calories: 0 };
      }
      stats.byType[w.type].count++;
      stats.byType[w.type].duration += w.duration;
      stats.byType[w.type].calories += w.caloriesBurned;
    });

    res.json(stats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete workout
router.delete('/:id', auth, async (req, res) => {
  try {
    const workout = await Workout.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }

    res.json({ message: 'Workout deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;