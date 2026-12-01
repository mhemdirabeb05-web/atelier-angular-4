const express = require('express');
const router = express.Router();

const Category = require('../controllers/category.controller');
const { validateCategory } = require('../middlewares/validate.middleware');

// GET /api/categories
router.get('/', Category.getAll);

// GET /api/categories/:id
router.get('/:id', Category.getOne);

// POST /api/categories
router.post('/', validateCategory, Category.store);

// PUT /api/categories/:id
router.put('/:id', validateCategory, Category.update);

// DELETE /api/categories/:id
router.delete('/:id', Category.destroy);

module.exports = router;