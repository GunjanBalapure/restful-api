const mongoose = require('mongoose');
const Item = require('../models/Item');

/**
 * Validate MongoDB ObjectId and send a 400 response if invalid.
 */
const ensureValidId = (id, res) => {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: 'Invalid item ID format' });
    return false;
  }
  return true;
};

/**
 * Create a new item.
 * POST /api/items
 */
const createItem = async (req, res, next) => {
  try {
    const { name, description, price } = req.body || {};
    const item = await Item.create({ name, description, price });
    return res.status(201).json(item);
  } catch (error) {
    return next(error);
  }
};

/**
 * Retrieve all items.
 * GET /api/items
 */
const getItems = async (req, res, next) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    return res.status(200).json(items);
  } catch (error) {
    return next(error);
  }
};

/**
 * Retrieve a single item by ID.
 * GET /api/items/:id
 */
const getItemById = async (req, res, next) => {
  try {
    if (!ensureValidId(req.params.id, res)) return;
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    return res.status(200).json(item);
  } catch (error) {
    return next(error);
  }
};

/**
 * Update an existing item by ID.
 * PUT /api/items/:id
 */
const updateItem = async (req, res, next) => {
  try {
    if (!ensureValidId(req.params.id, res)) return;

    const { name, description, price } = req.body || {};
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (price !== undefined) updates.price = price;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'At least one field (name, description, or price) is required' });
    }

    const item = await Item.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    return res.status(200).json(item);
  } catch (error) {
    return next(error);
  }
};

/**
 * Delete an item by ID.
 * DELETE /api/items/:id
 */
const deleteItem = async (req, res, next) => {
  try {
    if (!ensureValidId(req.params.id, res)) return;

    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    return res.status(200).json({ message: 'Item deleted', id: item._id });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
};
