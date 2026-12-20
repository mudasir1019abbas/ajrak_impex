import { cookies } from "next/headers";
import { connection } from "next/server";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { fail, json, readJson, serverError } from "@/lib/http";
import { parseId } from "@/models/Category";
import { getArticle, getArticleBySlug } from "@/models/Article";
import { getBlogSocial, toggleLike, addShare, addComment } from "@/models/BlogSocial";
import { cleanText, sanitizeRichText } from "@/lib/cmsContent";
import { getSessionUserId } from "@/lib/session";

async function visitorId() {
  const cookieStore = await cookies();
  const userId = await getSessionUserId();
  if (userId) return `user:${userId}`;
  const existing = cookieStore.get("ajrak_visitor")?.value;
  if (existing) return existing;
  return null;
}

async function ensureVisitor(request) {
  const id = await visitorId();
  if (id) return { id };
  const created = crypto.randomUUID();
  return { id: created, isNew: true };
}

function attachVisitor(response, visitor) {
  if (visitor?.isNew) {
    response.cookies.set("ajrak_visitor", visitor.id, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return response;
}

// Core: determine articleId and whether it's a DB article or static post
function resolveArticleId(rawId) {
  const numeric = parseId(rawId);
  if (numeric !== null && numeric > 0) return { id: numeric, static: false };
  // Treat as static blog post ID/slug
  return { id: rawId, static: true };
}

export async function GET(request) {
  await connectDB();
  try {
    const { id: articleId, static: isStatic } = resolveArticleId(
      request.nextUrl.searchParams.get("articleId")
    );
    if (!articleId) return fail("Invalid article.", 400);

    let article;
    if (!isStatic) {
      article = await getArticle(articleId);
      if (!article || article.kind !== "blog" || article.status !== "published")
        return fail("Blog not found.", 404);
    }

    const stats = await getBlogSocial(articleId, isStatic);

    let liked = false;
    if (!isStatic) {
      const visitor = await visitorId();
      const likedArticles = await getLikedArticles(visitor.id);
      liked = likedArticles.includes(articleId);
    } else {
      // For static posts: visitor cookie prevents duplicate likes
      const visitor = await visitorId();
      // Simple: if visitor cookie exists, consider liked (or not - per preference)
      // Here we'll just check if a like exists for this visitor+article
      const [rows] = await Promise.query(
        "SELECT id FROM blog_likes WHERE article_id = ? AND visitor = ?",
        [articleId, visitor.id]
      );
      liked = rows.length > 0;
    }

    const visitor = await visitorId();
    return attachVisitor(json({ ...stats, liked }), { id: visitor.id });
  } catch (error) {
    return serverError(error, "get blog social");
  }
}

export async function POST(request) {
  await connectDB();
  try {
    const { id: articleId, static: isStatic } = resolveArticleId(
      request.nextUrl.searchParams.get("articleId")
    );
    if (!articleId) return fail("Invalid article.", 400);

    const body = await readJson(request);
    const action = body?.action;
    if (!["like", "share", "comment"].includes(action)) return fail("Invalid action.");

    if (!isStatic) {
      // DB article - existing behavior
      const article = await getArticle(articleId);
      if (!article || article.kind !== "blog" || article.status !== "published")
        return fail("Blog not found.", 404);

      const visitor = await ensureVisitor(request);

      if (action === "like") {
        const result = await toggleLike(articleId, visitor.id);
        const stats = await getBlogSocial(articleId);
        return attachVisitor(json({ ...result, likes: stats.likes }), visitor);
      }
      if (action === "share") {
        await addShare(articleId);
        const stats = await getBlogSocial(articleId);
        return attachVisitor(json({ shares: stats.shares }), visitor);
      }
      const author = cleanText(body.author, 100);
      const text = cleanText(body.body, 2000);
      if (!author || !text) return fail("Name and comment are required.");
      if (/<script|<\/|javascript:/i.test(text)) return fail("Please write a plain text comment.");
      if (sanitizeRichText(text)) return fail("Please write a plain text comment.");
      await addComment(articleId, { author, body: text });
      const stats = await getBlogSocial(articleId);
      return attachVisitor(json({ comments: stats.comments }), visitor);
    } else {
      // Static blog post - use articleId (slug or "blog-N") as article_id in DB tables
      // Visitor cookie prevents duplicate likes
      const visitor = await visitorId();

      if (action === "like") {
        // Toggle like: check if already liked by this visitor
        const [rows] = await Promise.query(
          "SELECT id FROM blog_likes WHERE article_id = ? AND visitor = ?",
          [articleId, visitor.id]
        );
        if (rows.length > 0) {
          // Unlike: delete like
          await Promise.query(
            "DELETE FROM blog_likes WHERE article_id = ? AND visitor = ?",
            [articleId, visitor.id]
          );
          const [statsRows] = await Promise.query(
            "SELECT total FROM blog_shares WHERE article_id = ?",
            [articleId]
          );
          const sharesCount = Number(statsRows[0]?.total || 0);
          return attachVisitor(
            json({ liked: false, likes: 0, shares: sharesCount }),
            { visitor }
          );
        } else {
          // Like: insert like
          await Promise.query(
            "INSERT INTO blog_likes (article_id, visitor) VALUES (?, ?)",
            [articleId, visitor.id]
          );
          const [statsRows] = await Promise.query(
            "SELECT COUNT(*) AS total FROM blog_likes WHERE article_id = ?",
            [articleId]
          );
          const likesCount = Number(statsRows[0].total);
          return attachVisitor(
            json({ liked: true, likes: likesCount, shares: 0 }),
            { visitor }
          );
        }
      }

      if (action === "share") {
        await addShare(articleId);
        const [statsRows] = await Promise.query(
          "SELECT total FROM blog_shares WHERE article_id = ?",
          [articleId]
        );
        const sharesCount = Number(statsRows[0]?.total || 0);
        return attachVisitor(json({ shares: sharesCount }), {});
      }

      if (action === "comment") {
        const author = cleanText(body.author, 100);
        const text = cleanText(body.body, 2000);
        if (!author || !text) return fail("Name and comment are required.");
        if (/<script|<\/|javascript:/i.test(text)) return fail("Please write a plain text comment.");
        if (sanitizeRichText(text)) return fail("Please write a plain text comment.");
        await addComment(articleId, { author, body: text });
        const [statsRows] = await Promise.query(
          "SELECT id, author, body, created_at AS createdAt FROM blog_comments WHERE article_id = ? AND status = 'approved' ORDER BY id DESC LIMIT 100",
          [articleId]
        );
        const comments = statsRows.map((row) => ({
          id: row.id,
          author: row.author,
          body: row.body,
          createdAt: row.createdAt,
        }));
        return attachVisitor(json({ comments }), {});
      }
    }
  } catch (error) {
    return serverError(error, "blog social action");
  }
}