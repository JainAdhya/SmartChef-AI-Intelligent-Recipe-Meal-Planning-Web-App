const router = require('express').Router();
const {getMealPlans,
  getMealPlan,
  createMealPlan,
  updateMealPlan,
  deleteMealPlan,
  generateGroceryList} = require('../controllers/mealPlanControllers');
const { protect } = require('../middleware/authMiddleware');

router.get('/',                         protect, getMealPlans);
router.get('/:id',                      protect, getMealPlan);
router.post('/',                        protect, createMealPlan);
router.put('/:id',                      protect, updateMealPlan);
router.delete('/:id',                   protect, deleteMealPlan);
router.post('/:id/grocery-list',        protect, generateGroceryList);

module.exports = router;