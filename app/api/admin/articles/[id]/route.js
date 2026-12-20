import { guardAdminApi } from "@/lib/adminRoute";
import { json, fail, readJson, serverError } from "@/lib/http";
import { parseId } from "@/models/Category";
import { getArticle, updateArticle, deleteArticle } from "@/models/Article";
import { articleInput } from "@/lib/cmsValidation";
import { sanitizeRichText } from "@/lib/cmsContent";
import { refreshCms } from "@/lib/cmsCache";

const idFrom = async (params) => parseId((await params).id);

export async function GET(_request, { params }) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  const id = await idFrom(params);
  if (!id) return fail("Invalid article.", 400);
  try {
    const article = await getArticle(id);
    return article ? json({ article }) : fail("Article not found.", 404);
  } catch (error) {
    return serverError(error, "get article");
  }
}

export async function PUT(request, { params }) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  const id = await idFrom(params);
  if (!id) return fail("Invalid article.", 400);
  try {
    const body = await readJson(request);
    const existing = await getArticle(id);
    if (!existing) return fail("Article not found.", 404);
    const parsed = articleInput(body, existing.kind);
    if (parsed.error) return fail(parsed.error);
    const clean = sanitizeRichText(body.content);
    parsed.value.contentJson = clean ? JSON.stringify(clean) : null;
    try {
      const article = await updateArticle(id, parsed.value);
      refreshCms();
      return json({ article });
    } catch (error) {
      if (String(error?.code) === "ER_DUP_ENTRY") return fail("An article with this slug already exists.", 409);
      throw error;
    }
  } catch (error) {
    return serverError(error, "update article");
  }
}

export async function DELETE(_request, { params }) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  const id = await idFrom(params);
  if (!id) return fail("Invalid article.", 400);
  try {
    await deleteArticle(id);
    refreshCms();
    return json({ ok: true });
  } catch (error) {
    return serverError(error, "delete article");
  }
}
