const mongoose = require('mongoose');

const MealPlanSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  name: {
    type: String,
    required: true
  },
  description: String,
  goal: {
    type: String,
    enum: ['weight_loss', 'muscle_gain', 'maintenance', 'performance'],
    required: true
  },
  calorieTarget: Number,
  proteinTarget: Number,
  carbsTarget: Number,
  fatsTarget: Number,
  meals: [{
    day: String,
    mealType: String,
    name: String,
    ingredients: [String],
    calories: Number,
    protein: Number,
    carbs: Number,
    fats: Number,
    recipe: String
  }],
  isPublic: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('MealPlan', MealPlanSchema);