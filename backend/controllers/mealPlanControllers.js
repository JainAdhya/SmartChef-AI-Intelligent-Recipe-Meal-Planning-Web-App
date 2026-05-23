const MealPlan = require('../models/mealPlanModels');
const GroceryList = require('../models/groceryListModels');
const asyncHandler = require("express-async-handler");

// GET /api/mealplans
const getMealPlans = asyncHandler(async (req, res) => {
  try {
    const plans = await MealPlan.find({ user: req.user._id })
      .sort('-createdAt')
      .lean();
    res.json({ mealPlans: plans });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/mealplans/:id
const getMealPlan = asyncHandler(async (req, res) => {
  try {
    const plan = await MealPlan.findOne({ _id: req.params.id, user: req.user._id })
      .populate('days.meals.recipe', 'title images cookingTime servings ingredients');

    if (!plan) return res.status(404).json({ error: 'Meal plan not found.' });
    res.json({ mealPlan: plan });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/mealplans
const createMealPlan = asyncHandler(async (req, res) => {
  try {
    const plan = await MealPlan.create({ ...req.body, user: req.user._id });
    res.status(201).json({ message: 'Meal plan created.', mealPlan: plan });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/mealplans/:id
const updateMealPlan = asyncHandler(async (req, res) => {
  try {
    const plan = await MealPlan.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!plan) return res.status(404).json({ error: 'Meal plan not found.' });
    res.json({ message: 'Meal plan updated.', mealPlan: plan });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/mealplans/:id
const deleteMealPlan = asyncHandler(async (req, res) => {
  try {
    const plan = await MealPlan.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!plan) return res.status(404).json({ error: 'Meal plan not found.' });
    res.json({ message: 'Meal plan deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/mealplans/:id/grocery-list
// Auto-generate grocery list from a meal plan
const generateGroceryList = asyncHandler(async (req, res) => {
  try {
    const plan = await MealPlan.findOne({ _id: req.params.id, user: req.user._id })
      .populate('days.meals.recipe', 'title ingredients servings');

    if (!plan) return res.status(404).json({ error: 'Meal plan not found.' });

    // Aggregate ingredients across all meals
    const ingredientMap = {};

    plan.days.forEach(day => {
      day.meals.forEach(meal => {
        if (!meal.recipe) return;
        const scale = meal.servings / meal.recipe.servings;

        meal.recipe.ingredients.forEach(ing => {
          const key = `${ing.name.toLowerCase()}_${ing.unit}`;
          if (ingredientMap[key]) {
            ingredientMap[key].quantity += ing.quantity * scale;
          } else {
            ingredientMap[key] = {
              name: ing.name,
              quantity: Math.ceil(ing.quantity * scale * 10) / 10,
              unit: ing.unit,
              recipeSource: meal.recipe.title,
              category: categorizeIngredient(ing.name),
              isChecked: false,
            };
          }
        });
      });
    });

    const groceryList = await GroceryList.create({
      user: req.user._id,
      mealPlan: plan._id,
      title: `Grocery list for ${plan.title}`,
      items: Object.values(ingredientMap),
    });

    res.status(201).json({ message: 'Grocery list generated.', groceryList });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function categorizeIngredient(name) {
  const n = name.toLowerCase();
  if (/milk|cheese|yogurt|butter|cream/.test(n)) return 'dairy';
  if (/chicken|beef|fish|prawn|egg|lamb|mutton/.test(n)) return 'protein';
  if (/flour|sugar|salt|oil|rice|pasta|bread/.test(n)) return 'pantry';
  if (/onion|tomato|garlic|ginger|pepper|carrot|potato|spinach/.test(n)) return 'produce';
  if (/apple|banana|mango|lemon|lime|orange/.test(n)) return 'fruits';
  if (/cumin|turmeric|coriander|garam masala|chili|pepper/.test(n)) return 'spices';
  return 'other';
}

module.exports = {
  getMealPlans,
  getMealPlan,
  createMealPlan,
  updateMealPlan,
  deleteMealPlan,
  generateGroceryList,
};
