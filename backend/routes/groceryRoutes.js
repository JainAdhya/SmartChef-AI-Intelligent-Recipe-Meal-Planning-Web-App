const router = require('express').Router();
const {
  getLists,
  getList,
  createList,
  updateList,
  toggleItem,
  deleteList,
} = require('../controllers/groceryControllers');
const { protect } = require('../middleware/authMiddleware');

router.get('/',                          protect, getLists);
router.get('/:id',                       protect, getList);
router.post('/',                         protect, createList);
router.put('/:id',                       protect, updateList);
router.patch('/:id/toggle/:itemId',      protect, toggleItem);
router.delete('/:id',                    protect, deleteList);

module.exports = router;
