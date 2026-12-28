import { cacheLife, cacheTag } from "next/cache";
import { query } from "@/lib/db";
import { publishedArticles, getArticleBySlug } from "@/models/Article";
import { listServiceBanners } from "@/models/ServiceBanner";
import { publishedProducts } from "@/models/Product";
import { allCategories } from "@/models/Category";
import { getUserCount } from "@/models/User";
import { blogPosts } from "@/data/blogs";
import { newsArticles } from "@/app/news/page";
import productCategories from "@/data/products";
import { richTextToPlainText, isSafeImagePath } from "@/lib/cmsContent";

export const CMS_TAG = "ajrak-cms";
const FALLBACK_IMAGE = "/images/og/default-og.jpg";

function normalizeDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(date);
}

function safeImage(path, alt = "") {
  return { src: isSafeImagePath(path) ? path : FALLBACK_IMAGE, alt: alt || "Ajrak Impex International" };
}

function articleToBlogSummary(article) {
  const plain = richTextToPlainText(article.content);
  const words = plain.split(/\s+/).filter(Boolean).length;
  return {
    id: article.id,
    slug: article.slug,
    tag: article.category || "Blog",
    title_en: article.title,
    description_en: article.summary || plain.slice(0, 180),
    title_ur: article.title,
    description_ur: article.summary || plain.slice(0, 180),
    date: normalizeDate(article.publishedAt || article.createdAt),
    publishedAt: article.publishedAt || article.createdAt,
    readTime: `${Math.max(1, Math.ceil(words / 200))} min read`,
    cardImage: safeImage(article.thumbnail || article.seoImage, article.title),
    isDb: true,
  };
}

function articleToNewsSummary(article) {
  return {
    slug: article.slug,
    title: article.title,
    date: normalizeDate(article.publishedAt || article.createdAt),
    publishedAt: article.publishedAt || article.createdAt,
    tag: article.category || "Company News",
    text: article.summary || richTextToPlainText(article.content).slice(0, 220),
    image: safeImage(article.thumbnail || article.seoImage, article.title),
    isDb: true,
  };
}

export async function getCmsArticles(kind) {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("hours");
  try {
    return await publishedArticles(kind);
  } catch (error) {
    console.error(`[cms] unable to load ${kind} articles:`, error);
    return [];
  }
}

export async function getCmsArticle(kind, slug) {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("hours");
  try {
    const article = await getArticleBySlug(kind, slug);
    return article?.status === "published" ? article : null;
  } catch (error) {
    console.error("[cms] unable to load article:", error);
    return null;
  }
}

export async function getCmsProducts() {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("hours");
  try {
    return await publishedProducts();
  } catch (error) {
    console.error("[cms] unable to load products:", error);
    return [];
  }
}

export async function getCmsServiceBanners() {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("hours");
  try {
    return await listServiceBanners({ publishedOnly: true });
  } catch (error) {
    console.error("[cms] unable to load service banners:", error);
    return [];
  }
}

export async function getCmsCategories() {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("hours");
  try {
    return await allCategories();
  } catch (error) {
    console.error("[cms] unable to load categories:", error);
    return [];
  }
}

// Static content is never removed; database posts are added on top and duplicates
// are dropped by slug, so a page never shows the same article twice.
function mergeBySlug(dbItems, staticItems) {
  const seen = new Set(staticItems.map((item) => item.slug));
  return [...dbItems.filter((item) => item.slug && !seen.has(item.slug)), ...staticItems];
}

export async function getBlogSummaries() {
  const dbArticles = await getCmsArticles("blog");
  return mergeBySlug(dbArticles.map(articleToBlogSummary), blogPosts.filter((post) => post.status === "published"));
}

export async function getNewsSummaries() {
  const dbArticles = await getCmsArticles("news");
  const dbSummaries = dbArticles.map(articleToNewsSummary);
  const staticSummaries = newsArticles.map((article) => ({
    slug: article.slug,
    title: article.title,
    date: article.date,
    publishedAt: article.publishedAt || article.date,
    tag: article.tag || "Company News",
    text: article.text,
    image: article.image || article.images?.[0] || null,
  }));
  return mergeBySlug(dbSummaries, staticSummaries).sort((first, second) => {
    const firstDate = Date.parse(first.publishedAt || first.date) || 0;
    const secondDate = Date.parse(second.publishedAt || second.date) || 0;
    return secondDate - firstDate;
  });
}

export async function getDashboardCounts() {
  const [dbBlogs, dbNews, dbProducts, dbCategories, media, comments, messages, customers] = await Promise.all([
    getCmsArticles("blog"),
    getCmsArticles("news"),
    getCmsProducts(),
    getCmsCategories(),
    query("SELECT COUNT(*) AS total FROM media").catch(() => [{ total: 0 }]),
    query("SELECT COUNT(*) AS total FROM blog_comments WHERE status = 'pending'").catch(() => [{ total: 0 }]),
    query("SELECT COUNT(*) AS total FROM contactmessages").catch(() => [{ total: 0 }]),
    getUserCount().catch(() => 0),
  ]);

  const staticBlogSlugs = new Set(blogPosts.filter((post) => post.status === "published").map((post) => post.slug));
  const staticNewsSlugs = new Set(newsArticles.map((article) => article.slug));
  const staticProductSlugs = new Set(productCategories.flatMap((category) => category.products.map((product) => product.slug)));

  return {
    products: dbProducts.filter((item) => !staticProductSlugs.has(item.slug)).length + staticProductSlugs.size,
    categories: dbCategories.filter((item) => !productCategories.some((category) => category.slug === item.slug)).length + productCategories.length,
    blogs: dbBlogs.filter((item) => !staticBlogSlugs.has(item.slug)).length + staticBlogSlugs.size,
    news: dbNews.filter((item) => !staticNewsSlugs.has(item.slug)).length + staticNewsSlugs.size,
    customers: Number(customers),
    media: Number(media[0].total),
    pendingComments: Number(comments[0].total),
    messages: Number(messages[0].total),
  };
}
