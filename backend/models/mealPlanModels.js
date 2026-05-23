const mongoose = require('mongoose');

const mealSlotSchema = new mongoose.Schema({
  mealType: {
    type: String,
    enum: ['breakfast', 'lunch', 'dinner', 'snack'],
    required: true,
  },
  recipe: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Recipe',
    default: null,
  },
  customMeal: { type: String, default: '' }, // for AI-generated meal names
  servings:   { type: Number, default: 1 },
}, { _id: false });

const dayPlanSchema = new mongoose.Schema({
  day:   { type: Number, required: true },     // 1–7 for weekly, 1–31 for monthly
  date:  { type: Date },
  meals: { type: [mealSlotSchema], default: [] },
  notes: { type: String, default: '' },
}, { _id: false });

const mealPlanSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title:    { type: String, required: true, trim: true },
  planType: {
    type: String,
    enum: ['weekly', 'monthly', 'party'],
    default: 'weekly',
  },
  dietaryFilter: {
    type: String,
    enum: ['vegetarian', 'vegan', 'jain', 'all'],
    default: 'all',
  },
  startDate:  { type: Date, required: true },
  endDate:    { type: Date, required: true },
  days:       { type: [dayPlanSchema], default: [] },
  isAIGenerated: { type: Boolean, default: false },
  isPublic:      { type: Boolean, default: false },
  notes:         { type: String, default: '' },
}, { timestamps: true });

mealPlanSchema.index({ user: 1, planType: 1 });

module.exports = mongoose.model('MealPlan', mealPlanSchema);
