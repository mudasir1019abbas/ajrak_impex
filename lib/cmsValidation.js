import { cleanText, slugify, ALLOWED_MEDIA_TYPES, isSafeImagePath } from "@/lib/cmsContent";

export function pagination(searchParams, defaultLimit = 20) {
  const pageRaw = Number(searchParams.get("page"));
  const limitRaw = Number(searchParams.get("limit"));
  const page = Number.isInteger(pageRaw) && pageRaw > 0 ? Math.min(pageRaw, 10000) : 1;
  const limit = Number.isInteger(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 100) : defaultLimit;
  return { page, limit, offset: (page - 1) * limit, search: cleanText(searchParams.get("search"), 100) };
}

export function text(value, max = 255) {
  return cleanText(value, max);
}

export function slug(value, fallback = "") {
  return slugify(value) || slugify(fallback);
}

export function articleInput(body, kind) {
  if (!body || typeof body !== "object") return { error: "Invalid request body." };
  const title = text(body.title, 255);
  if (!title) return { error: "Title is required." };
  const finalSlug = slug(body.slug, title);
  if (!finalSlug) return { error: "A valid slug is required." };
  const status = body.status === "published" ? "published" : "draft";
  return {
    value: {
      kind,
      title,
      slug: finalSlug,
      summary: text(body.summary, 500),
      author: text(body.author, 120),
      category: text(body.category, 120),
      thumbnail: text(body.thumbnail, 500),
      seoTitle: text(body.seoTitle, 255),
      seoDescription: text(body.seoDescription, 500),
      seoImage: text(body.seoImage, 500),
      contentJson: body.content ? JSON.stringify(body.content) : null,
      status,
    },
  };
}

export function productInput(body) {
  if (!body || typeof body !== "object") return { error: "Invalid request body." };
  const name = text(body.name, 200);
  if (!name) return { error: "Product name is required." };
  const finalSlug = slug(body.slug, name);
  if (!finalSlug) return { error: "A valid slug is required." };
  const categoryId = Number(body.categoryId);
  return {
    value: {
      name,
      slug: finalSlug,
      categoryId: Number.isInteger(categoryId) && categoryId > 0 ? categoryId : null,
      categorySlug: text(body.categorySlug, 140),
      summary: text(body.summary, 500),
      description: text(body.description, 20000),
      thumbnail: text(body.thumbnail, 500),
      status: body.status === "draft" ? "draft" : "published",
    },
  };
}

export function categoryInput(body) {
  if (!body || typeof body !== "object") return { error: "Invalid request body." };
  const name = text(body.name, 120);
  if (!name) return { error: "Category name is required." };
  const finalSlug = slug(body.slug, name);
  if (!finalSlug) return { error: "A valid slug is required." };
  return { value: { name, slug: finalSlug, description: text(body.description, 1000) } };
}

export function mediaType(value) {
  const type = text(value, 20);
  return ALLOWED_MEDIA_TYPES.includes(type) ? type : null;
}

export function serviceBannerInput(body) {
  if (!body || typeof body !== "object") return { error: "Invalid request body." };
  const title = text(body.title, 180) || "Service banner";
  const image = text(body.image, 600);
  if (!isSafeImagePath(image)) return { error: "Choose a valid banner image." };
  return {
    value: {
      title,
      description: "",
      image,
      buttonText: "Contact Us",
      status: body.status === "draft" ? "draft" : "published",
    },
  };
}
