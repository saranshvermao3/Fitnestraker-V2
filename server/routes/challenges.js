const express = require('express');
const router = express.Router();
const { auth } = require('./auth');
const Challenge = require('../models/Challenge');
const Achievement = require('../models/Achievement');
const Notification = require('../models/Notification');

// Create challenge
router.post('/', auth, async (req, res) => {
  try {
    const challenge = new Challenge({
      ...req.body,
      createdBy: req.userId,
      participants: [{
        userId: req.userId,
        progress: 0,
        completed: false,
        joinedAt: new Date()
      }]
    });
    
    await challenge.save();
    res.status(201).json(challenge);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get challenges
router.get('/', auth, async (req, res) => {
  try {
    const challenges = await Challenge.find({
      $or: [
        { 'participants.userId': req.userId },
        { isPublic: true }
      ]
    }).populate('createdBy', 'name');
    
    res.json(challenges);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Join challenge
router.post('/:id/join', auth, async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id);
    
    const alreadyJoined = challenge.participants.some(
      p => p.userId.toString() === req.userId
    );
    
    if (!alreadyJoined) {
      challenge.participants.push({
        userId: req.userId,
        progress: 0,
        completed: false,
        joinedAt: new Date()
      });
      
      await challenge.save();
      
      // Create notification
      await Notification.create({
        userId: challenge.createdBy,
        type: 'challenge',
        title: 'New Challenge Participant',
        message: 'Someone joined your challenge!',
        link: `/challenges/${challenge._id}`
      });
    }
    
    res.json(challenge);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update progress
router.put('/:id/progress', auth, async (req, res) => {
  try {
    const { progress } = req.body;
    const challenge = await Challenge.findById(req.params.id);
    
    const participant = challenge.participants.find(
      p => p.userId.toString() === req.userId
    );
    
    if (participant) {
      participant.progress = progress;
      
      if (progress >= challenge.goal) {
        participant.completed = true;
        
        // Create achievement
        await Achievement.create({
          userId: req.userId,
          type: 'challenge',
          name: challenge.name,
          description: `Completed the ${challenge.name} challenge`,
          icon: 'trophy',
          points: challenge.rewards.points
        });
        
        // Create notification
        await Notification.create({
          userId: req.userId,
          type: 'achievement',
          title: 'Challenge Completed!',
          message: `You completed ${challenge.name}!`,
          link: '/achievements'
        });
      }
      
      await challenge.save();
    }
    
    res.json(challenge);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;