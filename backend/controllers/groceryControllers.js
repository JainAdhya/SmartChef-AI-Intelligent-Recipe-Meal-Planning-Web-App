const GroceryList = require('../models/groceryListModels');
const asyncHandler = require("express-async-handler");

const getLists = asyncHandler(async (req, res) => {
  try {
    const lists = await GroceryList.find({ user: req.user._id }).sort('-createdAt').lean();
    res.json({ groceryLists: lists });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const getList = asyncHandler(async (req, res) => {
  try {
    const list = await GroceryList.findOne({ _id: req.params.id, user: req.user._id });
    if (!list) return res.status(404).json({ error: 'Grocery list not found.' });
    res.json({ groceryList: list });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const createList = asyncHandler(async (req, res) => {
  try {
    const list = await GroceryList.create({ ...req.body, user: req.user._id });
    res.status(201).json({ message: 'Grocery list created.', groceryList: list });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

const updateList = asyncHandler(async (req, res) => {
  try {
    const list = await GroceryList.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    if (!list) return res.status(404).json({ error: 'Grocery list not found.' });
    res.json({ groceryList: list });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/grocery/:id/toggle/:itemId
const toggleItem = asyncHandler(async (req, res) => {
  try {
    const list = await GroceryList.findOne({ _id: req.params.id, user: req.user._id });
    if (!list) return res.status(404).json({ error: 'List not found.' });

    const item = list.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ error: 'Item not found.' });

    item.isChecked = !item.isChecked;
    await list.save();
    res.json({ groceryList: list });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const deleteList = asyncHandler(async (req, res) => {
  try {
    await GroceryList.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Grocery list deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = {
  getLists,
  getList,
  createList,
  updateList,
  toggleItem,
  deleteList,
};
