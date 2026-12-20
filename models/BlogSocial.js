import { query } from "@/lib/db";

export async function getBlogSocial(articleId, isStatic = false) {
  const [likes, shares, comments] = await Promise.all([
    query("SELECT COUNT(*) AS total FROM blog_likes WHERE article_id = ?", [articleId]),
    query("SELECT total FROM blog_shares WHERE article_id = ?", [articleId]),
    query(
      "SELECT id, author, body, created_at AS createdAt FROM blog_comments WHERE article_id = ? AND status = 'approved' ORDER BY id DESC",
      [articleId]
    ),
  ]);
  return {
    likes: Number(likes[0].total),
    shares: Number(shares[0]?.total || 0),
    comments,
  };
}

export async function getLikedArticles(visitor) {
  if (!visitor) return [];
  const rows = await query("SELECT article_id AS articleId FROM blog_likes WHERE visitor = ?", [visitor]);
  return rows.map((row) => Number(row.articleId));
}

export async function toggleLike(articleId, visitor) {
  const existing = await query(
    "SELECT id FROM blog_likes WHERE article_id = ? AND visitor = ?",
    [articleId, visitor]
  );
  if (existing.length) {
    await query("DELETE FROM blog_likes WHERE id = ?", [existing[0].id]);
    return { liked: false };
  }
  await query("INSERT INTO blog_likes (article_id, visitor) VALUES (?, ?)", [articleId, visitor]);
  return { liked: true };
}

export async function addShare(articleId) {
  await query(
    `INSERT INTO blog_shares (article_id, total) VALUES (?, 1)
     ON DUPLICATE KEY UPDATE total = total + 1`,
    [articleId]
  );
}

export async function addComment(articleId, { author, body, userId }) {
  const result = await query(
    "INSERT INTO blog_comments (article_id, author, body, user_id) VALUES (?, ?, ?, ?)",
    [articleId, author, body, userId || null]
  );
  return result.insertId;
}

export async function listComments({ status = "", limit = 20, offset = 0 } = {}) {
  const where = status ? "WHERE c.status = ?" : "";
  const params = status ? [status] : [];
  const [rows, totals] = await Promise.all([
    query(
      `SELECT c.id, c.article_id AS articleId, c.author, c.body, c.status,
        c.created_at AS createdAt, a.title AS articleTitle
       FROM blog_comments c LEFT JOIN articles a ON a.id = c.article_id
       ${where} ORDER BY c.id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    ),
    query(`SELECT COUNT(*) AS total FROM blog_comments c ${where}`, params),
  ]);
  return { comments: rows, total: Number(totals[0].total) };
}

export async function setCommentStatus(id, status) {
  await query("UPDATE blog_comments SET status = ? WHERE id = ?", [status, id]);
}

export async function deleteComment(id) {
  await query("DELETE FROM blog_comments WHERE id = ?", [id]);
}
