const express = require('express');
const router = express.Router();
const { auth } = require('./auth');
const Friend = require('../models/Friend');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Workout = require('../models/Workout');

// Send friend request
router.post('/friends/request', auth, async (req, res) => {
  try {
    const { friendEmail } = req.body;
    
    const friend = await User.findOne({ email: friendEmail });
    if (!friend) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (friend._id.toString() === req.userId) {
      return res.status(400).json({ message: 'Cannot add yourself' });
    }
    
    const existingRequest = await Friend.findOne({
      $or: [
        { userId: req.userId, friendId: friend._id },
        { userId: friend._id, friendId: req.userId }
      ]
    });
    
    if (existingRequest) {
      return res.status(400).json({ message: 'Friend request already exists' });
    }
    
    const friendRequest = new Friend({
      userId: req.userId,
      friendId: friend._id
    });
    
    await friendRequest.save();
    
    // Create notification
    await Notification.create({
      userId: friend._id,
      type: 'friend_request',
      title: 'New Friend Request',
      message: `You have a new friend request`,
      link: '/social'
    });
    
    res.status(201).json(friendRequest);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get friend requests
router.get('/friends/requests', auth, async (req, res) => {
  try {
    const requests = await Friend.find({
      friendId: req.userId,
      status: 'pending'
    }).populate('userId', 'name email');
    
    res.json(requests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Accept friend request
router.put('/friends/accept/:id', auth, async (req, res) => {
  try {
    const friendRequest = await Friend.findById(req.params.id);
    
    if (!friendRequest || friendRequest.friendId.toString() !== req.userId) {
      return res.status(404).json({ message: 'Request not found' });
    }
    
    friendRequest.status = 'accepted';
    await friendRequest.save();
    
    // Create notification
    await Notification.create({
      userId: friendRequest.userId,
      type: 'friend_request',
      title: 'Friend Request Accepted',
      message: 'Your friend request was accepted!',
      link: '/social'
    });
    
    res.json(friendRequest);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get friends list
router.get('/friends', auth, async (req, res) => {
  try {
    const friends = await Friend.find({
      $or: [
        { userId: req.userId },
        { friendId: req.userId }
      ],
      status: 'accepted'
    }).populate('userId friendId', 'name email');
    
    const friendsList = friends.map(f => {
      const friend = f.userId._id.toString() === req.userId ? f.friendId : f.userId;
      return {
        _id: friend._id,
        name: friend.name,
        email: friend.email
      };
    });
    
    res.json(friendsList);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get leaderboard
router.get('/leaderboard', auth, async (req, res) => {
  try {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const friends = await Friend.find({
      $or: [
        { userId: req.userId },
        { friendId: req.userId }
      ],
      status: 'accepted'
    });
    
    const friendIds = friends.map(f => 
      f.userId.toString() === req.userId ? f.friendId : f.userId
    );
    friendIds.push(req.userId);
    
    const leaderboard = await Promise.all(
      friendIds.map(async (userId) => {
        const user = await User.findById(userId).select('name email');
        const workouts = await Workout.find({
          userId,
          date: { $gte: weekAgo }
        });
        
        const totalCalories = workouts.reduce((sum, w) => sum + w.caloriesBurned, 0);
        const totalWorkouts = workouts.length;
        
        return {
          userId,
          name: user.name,
          totalCalories,
          totalWorkouts,
          isCurrentUser: userId.toString() === req.userId
        };
      })
    );
    
    leaderboard.sort((a, b) => b.totalCalories - a.totalCalories);
    
    res.json(leaderboard);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;