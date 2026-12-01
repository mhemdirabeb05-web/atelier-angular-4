
const Category = require('../models/category.model');
const asyncHandler = require('../utils/asyncHandler');
const { success, created, notFound } = require('../utils/response');

// GET /api/categories
const getAll = asyncHandler(async (req, res) => {
  const categories = await Category.findAll();

  return success(
    res,
    categories,
    'Categories retrieved successfully'
  );
});

// GET /api/categories/:id
const getOne = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return notFound(res, 'Category not found');
  }

  return success(
    res,
    category,
    'Category retrieved successfully'
  );
});

// POST /api/categories
const store = asyncHandler(async (req, res) => {
  try {
    const category = await Category.create(req.body);

    return created(
      res,
      category,
      'Category created successfully'
    );
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'Category name already exists',
      });
    }

    throw error;
  }
});

// PUT /api/categories/:id
const update = asyncHandler(async (req, res) => {
  const existing = await Category.findById(req.params.id);

  if (!existing) {
    return notFound(res, 'Category not found');
  }

  try {
    const category = await Category.update(req.params.id, req.body);

    return success(
      res,
      category,
      'Category updated successfully'
    );
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'Category name already exists',
      });
    }

    throw error;
  }
});

// DELETE /api/categories/:id
const destroy = asyncHandler(async (req, res) => {
  const id = req.params.id;

  // Vérifier si la catégorie contient des produits
  const productsCount = await Category.countProductsByCategory(id);

  if (productsCount > 0) {
    return res.status(409).json({
      success: false,
      message: 'Impossible de supprimer cette catégorie car elle contient des produits.',
    });
  }

  const deleted = await Category.remove(id);

  if (!deleted) {
    return notFound(res, 'Category not found');
  }

  return success(
    res,
    null,
    'Category deleted successfully'
  );
});

module.exports = {
  getAll,
  getOne,
  store,
  update,
  destroy,
};
