
const pool = require('../config/db');

const findAll = async () => {
  const [rows] = await pool.query(`
    SELECT c.*, COUNT(p.id) AS products_count
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id
    GROUP BY c.id
    ORDER BY c.id DESC
  `);
  return rows;
};

const findById = async (id) => {
  const [rows] = await pool.query(
    'SELECT * FROM categories WHERE id = ?',
    [id]
  );
  return rows[0] || null;
};

const create = async ({ name }) => {
  const [result] = await pool.query(
    'INSERT INTO categories (name) VALUES (?)',
    [name]
  );
  return findById(result.insertId);
};

const update = async (id, { name }) => {
  await pool.query(
    'UPDATE categories SET name = ? WHERE id = ?',
    [name, id]
  );
  return findById(id);
};

// Bonus 2: compter les produits liés à une catégorie
const countProductsByCategory = async (categoryId) => {
  const [rows] = await pool.query(
    'SELECT COUNT(*) AS products_count FROM products WHERE category_id = ?',
    [categoryId]
  );
  return Number(rows[0].products_count);
};

const remove = async (id) => {
  const [result] = await pool.query(
    'DELETE FROM categories WHERE id = ?',
    [id]
  );
  return result.affectedRows > 0;
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  countProductsByCategory,
  remove
};
