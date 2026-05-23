const mongoose = require('mongoose');

const ingredientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  quantity: { type: Number, required: true },
  unit: { type: String, trim: true, default: '' },
  notes: { type: String, trim: true, default: '' },
}, { _id: false });

const stepSchema = new mongoose.Schema({
  stepNumber: { type: Number, required: true },
  instruction: { type: String, required: true, trim: true },
  duration: { type: Number, default: 0 },
  tips: { type: String, default: '' },
}, { _id: false });

const nutritionSchema = new mongoose.Schema({
  calories: { type: Number, default: 0 },
  protein: { type: Number, default: 0 },
  carbs: { type: Number, default: 0 },
  fat: { type: Number, default: 0 },
  fiber: { type: Number, default: 0 },
  sugar: { type: Number, default: 0 },
}, { _id: false });

const recipeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Recipe title is required'],
    trim: true,
    maxlength: 100,
  },

  description: {
    type: String,
    trim: true,
    maxlength: 500,
    default: '',
  },

  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },

  ingredients: {
    type: [ingredientSchema],
    required: true,
    validate: {
      validator: (v) => v.length > 0,
      message: 'At least one ingredient is required',
    },
  },

  steps: {
    type: [stepSchema],
    required: true,
    validate: {
      validator: (v) => v.length > 0,
      message: 'At least one step is required',
    },
  },

  content:{
    type: String,
    default: '',
  },

  cookingTime: { type: Number, required: true },
  prepTime: { type: Number, default: 0 },
  servings: { type: Number, required: true, min: 1 },

  // ✅ STRUCTURED DIET SYSTEM
  dietary: {
    type: {
      categories: {
        type: [String],
        enum: [
          'vegetarian',
          'vegan',
          'jain',
          'non-vegetarian',
          'eggetarian',
          'pescatarian',
          'flexitarian',
        ],
        default: [],
      },

      allergens: {
        type: [String],
        enum: [
          'gluten',
          'dairy',
          'nuts',
          'soy',
          'eggs',
          'shellfish',
          'peanuts',
          'lactose',
        ],
        default: [],
      },

      lifestyle: {
        type: [String],
        enum: [
          'keto',
          'paleo',
          'low-carb',
          'high-protein',
          'low-fat',
          'low-calorie',
          'diabetic-friendly',
          'heart-healthy',
        ],
        default: [],
      },

      religious: {
        type: [String],
        enum: [
          'jain',
          'satvik',
          'halal',
          'kosher',
          'no-onion-no-garlic',
        ],
        default: [],
      },
    },
    default: () => ({}),
  },

  cuisine: { type: String, trim: true, default: '' },

  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium',
  },

  tags: { type: [String], default: [] },
  images: { type: [String], default: [] },

  nutrition: { type: nutritionSchema, default: () => ({}) },

  rating: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
  },

  isPublished: {  type: [String],
        enum: [
          'Saved',
          'Deleted',
          'Published',
        ],
        default: ['Saved'],},
  isFeatured: { type: Boolean, default: false },
  views: { type: Number, default: 0 },

}, { timestamps: true });


// 🔍 INDEXES (IMPORTANT)
recipeSchema.index({ title: 'text', description: 'text', tags: 'text', cuisine: 'text' });
recipeSchema.index({ 'dietary.categories': 1 });
recipeSchema.index({ 'dietary.allergens': 1 });
recipeSchema.index({ 'dietary.lifestyle': 1 });
recipeSchema.index({ author: 1 });
recipeSchema.index({ 'rating.average': -1 });

module.exports = mongoose.model('Recipe', recipeSchema);