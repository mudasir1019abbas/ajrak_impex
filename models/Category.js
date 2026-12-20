import { query } from "@/lib/db";

export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function listCategories({ search = "", limit = 20, offset = 0 } = {}) {
  const where = search ? "WHERE c.name LIKE ? OR c.slug LIKE ?" : "";
  const params = search ? [`%${search}%`, `%${search}%`] : [];
  const [rows, totals] = await Promise.all([
    query(
      `SELECT c.id, c.name, c.slug, c.description, c.created_at AS createdAt,
        (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS productCount
       FROM categories c ${where}
       ORDER BY c.name ASC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    ),
    query(`SELECT COUNT(*) AS total FROM categories c ${where}`, params),
  ]);
  return { categories: rows, total: Number(totals[0].total) };
}

export async function allCategories() {
  return query(
    `SELECT c.id, c.name, c.slug, c.description,
      (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS productCount
     FROM categories c ORDER BY c.name ASC`
  );
}

export async function getCategory(id) {
  const rows = await query("SELECT * FROM categories WHERE id = ?", [id]);
  return rows[0] || null;
}

export async function createCategory({ name, slug, description }) {
  const result = await query(
    "INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)",
    [name, slug, description || null]
  );
  return getCategory(result.insertId);
}

export async function updateCategory(id, { name, slug, description }) {
  await query(
    "UPDATE categories SET name = ?, slug = ?, description = ? WHERE id = ?",
    [name, slug, description || null, id]
  );
  return getCategory(id);
}

export async function deleteCategory(id) {
  const rows = await query("SELECT COUNT(*) AS total FROM products WHERE category_id = ?", [id]);
  if (Number(rows[0].total) > 0) return false;
  await query("DELETE FROM categories WHERE id = ?", [id]);
  return true;
}
