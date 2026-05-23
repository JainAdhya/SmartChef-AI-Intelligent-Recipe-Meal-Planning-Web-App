const Recipe = require('../models/recipeModels');
const User = require('../models/authModels');
const asyncHandler = require("express-async-handler");

// GET /api/recipes  — list with search + filter + pagination
const getRecipes = asyncHandler(async (req, res) => {
  try {
    const {
      search, difficulty, cuisine,
      allergenFree, maxTime, page = 1, limit = 12,
      sort = '-createdAt',
    } = req.query;

    const query = { isPublished: 'Published' };

    if (search) {
      query.$text = { $search: search };
    }

    // FIX HERE: Check both standard 'category' and dot-notation fields safely
    const activeCategory = req.query.category || req.query['dietary.categories'];
    if (activeCategory) {
      query['dietary.categories'] = activeCategory;
    }

    if (difficulty) query.difficulty = difficulty;
    if (cuisine) query.cuisine = new RegExp(cuisine, 'i');
    if (maxTime) query.cookingTime = { $lte: Number(maxTime) };
    if (allergenFree) {
      const allergens = allergenFree.split(',');
      query.allergens = { $nin: allergens };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [recipes, total] = await Promise.all([
      Recipe.find(query)
        .populate('author', 'name avatar')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Recipe.countDocuments(query),
    ]);

    res.json({
      recipes,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit),
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/recipes/:id
const getRecipe = asyncHandler(async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id)
      .populate('author', 'name avatar');

    if (!recipe) return res.status(404).json({ error: 'Recipe not found.' });

    // Increment views
    await Recipe.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });

    res.json({ recipe });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/recipes
const createRecipe = asyncHandler(async (req, res) => {
  try {
    const recipeData = {
      ...req.body,
      author: req.user._id,
    };

    // Handle uploaded images
    if (req.files?.length) {
      recipeData.images = req.files.map(f => `/uploads/${f.filename}`);
    }

    const recipe = await Recipe.create(recipeData);
    await recipe.populate('author', 'name avatar');

    res.status(201).json({ message: 'Recipe created.', recipe });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/recipes/:id
const updateRecipe = asyncHandler(async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ error: 'Recipe not found.' });

    if (recipe.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to edit this recipe.' });
    }

    const updated = await Recipe.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('author', 'name avatar');

    res.json({ message: 'Recipe updated.', recipe: updated });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/recipes/:id
const deleteRecipe = asyncHandler(async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ error: 'Recipe not found.' });

    if (recipe.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized.' });
    }

    await recipe.deleteOne();
    res.json({ message: 'Recipe deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/recipes/my-recipes
const getMyRecipes = asyncHandler(async (req, res) => {
  try {
    const recipes = await Recipe.find({ author: req.user._id })
      .sort('-createdAt')
      .lean();
    res.json({ recipes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/recipes/featured
const getFeatured = asyncHandler(async (req, res) => {
  try {
    const recipes = await Recipe.find({ isFeatured: true, isPublished: true })
      .populate('author', 'name avatar')
      .limit(6)
      .lean();
    res.json({ recipes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/recipes/:id/rate
const rateRecipe = asyncHandler(async (req, res) => {
  const { rating } = req.body;
  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
  }
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ error: 'Recipe not found.' });

    const newCount = recipe.rating.count + 1;
    const newAvg = ((recipe.rating.average * recipe.rating.count) + rating) / newCount;

    recipe.rating = { average: Math.round(newAvg * 10) / 10, count: newCount };
    await recipe.save();

    res.json({ message: 'Rating submitted.', rating: recipe.rating });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/favorites
const getFavorites = asyncHandler(async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('savedRecipes', 'title images cookingTime servings category rating difficulty');
    res.json({ favorites: user.savedRecipes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/favorites/:recipeId
const addFavorite = asyncHandler(async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.recipeId);
    if (!recipe) return res.status(404).json({ error: 'Recipe not found.' });

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { savedRecipes: recipe._id },
    });

    res.json({ message: 'Added to favorites.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/favorites/:recipeId
const removeFavorite = asyncHandler(async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { savedRecipes: req.params.recipeId },
    });
    res.json({ message: 'Removed from favorites.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = {
  getRecipes,
  getRecipe,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  getMyRecipes,
  getFeatured,
  rateRecipe,
  getFavorites,
  addFavorite,
  removeFavorite,
};
