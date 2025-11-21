const express = require('express');
const router = express.Router();
const { auth } = require('./auth');
const WorkoutPlan = require('../models/WorkoutPlan');
const MealPlan = require('../models/MealPlan');

// Workout Plans
router.post('/workout', auth, async (req, res) => {
  try {
    const plan = new WorkoutPlan({
      ...req.body,
      createdBy: req.userId
    });
    await plan.save();
    res.status(201).json(plan);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/workout', auth, async (req, res) => {
  try {
    const plans = await WorkoutPlan.find({
      $or: [
        { userId: req.userId },
        { isPublic: true }
      ]
    }).populate('createdBy', 'name');
    res.json(plans);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/workout/:id', auth, async (req, res) => {
  try {
    const plan = await WorkoutPlan.findById(req.params.id)
      .populate('createdBy', 'name');
    res.json(plan);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/workout/:id/like', auth, async (req, res) => {
  try {
    const plan = await WorkoutPlan.findById(req.params.id);
    
    if (plan.likes.includes(req.userId)) {
      plan.likes = plan.likes.filter(id => id.toString() !== req.userId);
    } else {
      plan.likes.push(req.userId);
    }
    
    await plan.save();
    res.json(plan);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Meal Plans
router.post('/meal', auth, async (req, res) => {
  try {
    const plan = new MealPlan({
      ...req.body,
      createdBy: req.userId
    });
    await plan.save();
    res.status(201).json(plan);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/meal', auth, async (req, res) => {
  try {
    const plans = await MealPlan.find({
      $or: [
        { userId: req.userId },
        { isPublic: true }
      ]
    }).populate('createdBy', 'name');
    res.json(plans);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;