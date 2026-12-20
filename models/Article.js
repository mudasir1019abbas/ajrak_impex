import { query } from "@/lib/db";

const FIELDS = `id, kind, title, slug, summary, author, category, thumbnail,
  seo_title AS seoTitle, seo_description AS seoDescription, seo_image AS seoImage,
  status, published_at AS publishedAt, created_at AS createdAt, updated_at AS updatedAt`;

function parseContent(row) {
  if (!row) return null;
  let content = null;
  try {
    content = row.content_json ? JSON.parse(row.content_json) : null;
  } catch {
    content = null;
  }
  const { content_json, ...rest } = row;
  return { ...rest, content };
}

export async function listArticles({ kind = "blog", search = "", status = "", category = "", limit = 20, offset = 0 } = {}) {
  const clauses = ["kind = ?"];
  const params = [kind];
  if (search) {
    clauses.push("(title LIKE ? OR slug LIKE ? OR summary LIKE ? OR author LIKE ?)");
    params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (status) {
    clauses.push("status = ?");
    params.push(status);
  }
  if (category) {
    clauses.push("category = ?");
    params.push(category);
  }
  const where = `WHERE ${clauses.join(" AND ")}`;
  const [rows, totals] = await Promise.all([
    query(`SELECT ${FIELDS}, content_json FROM articles ${where} ORDER BY id DESC LIMIT ? OFFSET ?`, [...params, limit, offset]),
    query(`SELECT COUNT(*) AS total FROM articles ${where}`, params),
  ]);
  return { articles: rows.map(parseContent), total: Number(totals[0].total) };
}

export async function publishedArticles(kind) {
  const rows = await query(
    `SELECT ${FIELDS}, content_json FROM articles
     WHERE kind = ? AND status = 'published'
     ORDER BY published_at DESC, id DESC`,
    [kind]
  );
  return rows.map(parseContent);
}

export async function getArticle(id) {
  const rows = await query(`SELECT ${FIELDS}, content_json FROM articles WHERE id = ?`, [id]);
  return parseContent(rows[0]);
}

export async function getArticleBySlug(kind, slug) {
  const rows = await query(
    `SELECT ${FIELDS}, content_json FROM articles WHERE kind = ? AND slug = ? LIMIT 1`,
    [kind, slug]
  );
  return parseContent(rows[0]);
}

export async function countArticles(kind, status = "published") {
  const rows = await query("SELECT COUNT(*) AS total FROM articles WHERE kind = ? AND status = ?", [kind, status]);
  return Number(rows[0].total);
}

export async function createArticle(data) {
  const result = await query(
    `INSERT INTO articles
      (kind, title, slug, summary, author, category, thumbnail, content_json,
       seo_title, seo_description, seo_image, status, published_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.kind,
      data.title,
      data.slug,
      data.summary || null,
      data.author || null,
      data.category || null,
      data.thumbnail || null,
      data.contentJson || null,
      data.seoTitle || null,
      data.seoDescription || null,
      data.seoImage || null,
      data.status || "draft",
      data.status === "published" ? new Date() : null,
    ]
  );
  return getArticle(result.insertId);
}

export async function updateArticle(id, data) {
  const existing = await getArticle(id);
  if (!existing) return null;
  const publishedAt =
    data.status === "published"
      ? existing.publishedAt || new Date()
      : null;
  await query(
    `UPDATE articles SET title = ?, slug = ?, summary = ?, author = ?, category = ?,
      thumbnail = ?, content_json = ?, seo_title = ?, seo_description = ?, seo_image = ?,
      status = ?, published_at = ? WHERE id = ?`,
    [
      data.title,
      data.slug,
      data.summary || null,
      data.author || null,
      data.category || null,
      data.thumbnail || null,
      data.contentJson || null,
      data.seoTitle || null,
      data.seoDescription || null,
      data.seoImage || null,
      data.status || "draft",
      publishedAt,
      id,
    ]
  );
  return getArticle(id);
}

export async function deleteArticle(id) {
  await query("DELETE FROM articles WHERE id = ?", [id]);
  await query("DELETE FROM blog_likes WHERE article_id = ?", [id]);
  await query("DELETE FROM blog_comments WHERE article_id = ?", [id]);
  await query("DELETE FROM blog_shares WHERE article_id = ?", [id]);
}

export async function distinctCategories(kind) {
  const rows = await query(
    "SELECT DISTINCT category FROM articles WHERE kind = ? AND category IS NOT NULL AND category <> '' ORDER BY category",
    [kind]
  );
  return rows.map((row) => row.category);
}
