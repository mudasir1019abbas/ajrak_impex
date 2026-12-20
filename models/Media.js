import { query } from "@/lib/db";

const FIELDS = `id, name, path, type, mime, size, width, height,
  created_at AS createdAt, uploaded_by AS uploadedBy`;

export async function listMedia({ search = "", type = "", limit = 20, offset = 0 } = {}) {
  const clauses = [];
  const params = [];
  if (search) {
    clauses.push("(name LIKE ? OR path LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }
  if (type) {
    clauses.push("type = ?");
    params.push(type);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const [rows, totals] = await Promise.all([
    query(`SELECT ${FIELDS} FROM media ${where} ORDER BY id DESC LIMIT ? OFFSET ?`, [...params, limit, offset]),
    query(`SELECT COUNT(*) AS total FROM media ${where}`, params),
  ]);
  return { media: rows, total: Number(totals[0].total) };
}

export async function getMedia(id) {
  const rows = await query(`SELECT ${FIELDS} FROM media WHERE id = ?`, [id]);
  return rows[0] || null;
}

export async function getAllMedia() {
  return query(`SELECT ${FIELDS} FROM media ORDER BY id DESC LIMIT 500`);
}

export async function findByHash(hash, type) {
  const rows = await query(`SELECT ${FIELDS} FROM media WHERE sha256 = ? AND type = ? LIMIT 1`, [hash, type]);
  return rows[0] || null;
}

export async function createMedia(data) {
  const result = await query(
    `INSERT INTO media (name, path, type, mime, size, width, height, sha256, uploaded_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.name,
      data.path,
      data.type,
      data.mime,
      data.size,
      data.width || null,
      data.height || null,
      data.hash,
      data.uploadedBy || null,
    ]
  );
  return getMedia(result.insertId);
}

// Returns the number of published/draft records still using this image.
export async function referenceCount(path) {
  const [products, articles] = await Promise.all([
    query("SELECT COUNT(*) AS total FROM products WHERE thumbnail = ?", [path]),
    query(
      `SELECT COUNT(*) AS total FROM articles
       WHERE thumbnail = ? OR seo_image = ? OR content_json LIKE ?`,
      [path, path, `%${path}%`]
    ),
  ]);
  return Number(products[0].total) + Number(articles[0].total);
}

export async function deleteMedia(id) {
  await query("DELETE FROM media WHERE id = ?", [id]);
}
