const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');

const {
  suggestFromIngredients,
  generateMealPlan,
  getSubstitute,
  cookingAssistant,
  explainStep,
  generatePartyMenu,
} = require("../controllers/aiControllers");

router.post('/suggest-recipes', protect, suggestFromIngredients);
router.post('/meal-plan',       protect, generateMealPlan);
router.post('/substitute',      protect, getSubstitute);
router.post('/assistant',       protect, cookingAssistant);
router.post('/explain-step',    protect, explainStep);
router.post('/party-menu',      protect, generatePartyMenu);

module.exports = router;
