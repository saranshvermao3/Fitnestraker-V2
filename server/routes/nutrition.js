const express = require('express');
const router = express.Router();
const { auth } = require('./auth');
const Nutrition = require('../models/Nutrition');

// Add nutrition entry
router.post('/', auth, async (req, res) => {
  try {
    const { mealType, foodItem, calories, protein, carbs, fats, water, date } = req.body;

    const nutrition = new Nutrition({
      userId: req.userId,
      mealType,
      foodItem,
      calories,
      protein,
      carbs,
      fats,
      water,
      date: date || new Date()
    });

    await nutrition.save();
    res.status(201).json(nutrition);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get nutrition entries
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

    const nutritionEntries = await Nutrition.find(query).sort({ date: -1 });
    res.json(nutritionEntries);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get nutrition statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const { period = 'week' } = req.query;
    
    let startDate = new Date();
    if (period === 'week') {
      startDate.setDate(startDate.getDate() - 7);
    } else if (period === 'month') {
      startDate.setMonth(startDate.getMonth() - 1);
    }

    const entries = await Nutrition.find({
      userId: req.userId,
      date: { $gte: startDate }
    });

    const stats = {
      totalCalories: entries.reduce((sum, e) => sum + e.calories, 0),
      totalProtein: entries.reduce((sum, e) => sum + e.protein, 0),
      totalCarbs: entries.reduce((sum, e) => sum + e.carbs, 0),
      totalFats: entries.reduce((sum, e) => sum + e.fats, 0),
      totalWater: entries.reduce((sum, e) => sum + e.water, 0),
      avgCaloriesPerDay: 0,
      byMealType: {}
    };

    const days = Math.ceil((new Date() - startDate) / (1000 * 60 * 60 * 24)) || 1;
    stats.avgCaloriesPerDay = Math.round(stats.totalCalories / days);

    entries.forEach(e => {
      if (!stats.byMealType[e.mealType]) {
        stats.byMealType[e.mealType] = { count: 0, calories: 0 };
      }
      stats.byMealType[e.mealType].count++;
      stats.byMealType[e.mealType].calories += e.calories;
    });

    res.json(stats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete nutrition entry
router.delete('/:id', auth, async (req, res) => {
  try {
    const nutrition = await Nutrition.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!nutrition) {
      return res.status(404).json({ message: 'Entry not found' });
    }

    res.json({ message: 'Entry deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;