import { query } from "@/lib/db";

const FIELDS = `id, name, slug, category_id AS categoryId, category_slug AS categorySlug,
  summary, description, thumbnail, status, created_at AS createdAt, updated_at AS updatedAt`;

export async function listProducts({ search = "", category = "", status = "", limit = 20, offset = 0 } = {}) {
  const clauses = [];
  const params = [];
  if (search) {
    clauses.push("(name LIKE ? OR slug LIKE ? OR summary LIKE ?)");
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (category) {
    clauses.push("(category_id = ? OR category_slug = ?)");
    params.push(Number(category) || 0, category);
  }
  if (status) {
    clauses.push("status = ?");
    params.push(status);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const [rows, totals] = await Promise.all([
    query(`SELECT ${FIELDS} FROM products ${where} ORDER BY id DESC LIMIT ? OFFSET ?`, [...params, limit, offset]),
    query(`SELECT COUNT(*) AS total FROM products ${where}`, params),
  ]);
  return { products: rows, total: Number(totals[0].total) };
}

export async function publishedProducts() {
  return query(`SELECT ${FIELDS} FROM products WHERE status = 'published' ORDER BY id DESC`);
}

export async function getProduct(id) {
  const rows = await query(`SELECT ${FIELDS} FROM products WHERE id = ?`, [id]);
  return rows[0] || null;
}

export async function getProductBySlug(slug) {
  const rows = await query(`SELECT ${FIELDS} FROM products WHERE slug = ? LIMIT 1`, [slug]);
  return rows[0] || null;
}

export async function createProduct(data) {
  const result = await query(
    `INSERT INTO products (name, slug, category_id, category_slug, summary, description, thumbnail, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.name,
      data.slug,
      data.categoryId || null,
      data.categorySlug || null,
      data.summary || null,
      data.description || null,
      data.thumbnail || null,
      data.status || "published",
    ]
  );
  return getProduct(result.insertId);
}

export async function updateProduct(id, data) {
  await query(
    `UPDATE products SET name = ?, slug = ?, category_id = ?, category_slug = ?,
      summary = ?, description = ?, thumbnail = ?, status = ? WHERE id = ?`,
    [
      data.name,
      data.slug,
      data.categoryId || null,
      data.categorySlug || null,
      data.summary || null,
      data.description || null,
      data.thumbnail || null,
      data.status || "published",
      id,
    ]
  );
  return getProduct(id);
}

export async function deleteProduct(id) {
  await query("DELETE FROM products WHERE id = ?", [id]);
}
