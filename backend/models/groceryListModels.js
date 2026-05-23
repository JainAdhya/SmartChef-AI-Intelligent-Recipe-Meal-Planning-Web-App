const mongoose = require('mongoose');

const groceryItemSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  quantity:    { type: Number, default: 1 },
  unit:        { type: String, default: '' },
  category:    { type: String, default: 'other' }, // produce, dairy, meat, etc.
  isChecked:   { type: Boolean, default: false },
  recipeSource: { type: String, default: '' },
}, { _id: true });

const groceryListSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  mealPlan: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MealPlan',
    default: null,
  },
  title:  { type: String, required: true, trim: true },
  items:  { type: [groceryItemSchema], default: [] },
  isCompleted: { type: Boolean, default: false },
}, { timestamps: true });

groceryListSchema.index({ user: 1 });

module.exports = mongoose.model('GroceryList', groceryListSchema);
