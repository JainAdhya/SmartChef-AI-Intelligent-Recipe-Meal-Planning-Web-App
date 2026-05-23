const express = require("express");
const router = express.Router();

const {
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
} = require("../controllers/recipeControllers");

const { protect } = require('../middleware/authMiddleware');

// ─── STATIC & SPECIFIC ROUTES (Must Be At The Top) ───────
router.get('/', getRecipes);
router.get('/featured', getFeatured);
router.get('/my-recipes', protect, getMyRecipes);
router.get('/favorites', protect, getFavorites); // 🟢 FIXED: Moved above /:id

// ─── FAVORITES MANAGEMENT ACTIONS ────────────────────────
router.post('/favorites/:recipeId', protect, addFavorite);
router.delete('/favorites/:recipeId', protect, removeFavorite);

// ─── DYNAMIC WILDCARD ROUTES (Must Be At The Bottom) ────
router.get('/:id', getRecipe); // 🟢 Will now safely catch actual IDs
router.post('/', protect, createRecipe);
router.put('/:id', protect, updateRecipe);
router.delete('/:id', protect, deleteRecipe);
router.post('/:id/rate', protect, rateRecipe);

module.exports = router;