import { guardAdminApi } from "@/lib/adminRoute";
import { json, fail, readJson, serverError } from "@/lib/http";
import { pagination, articleInput } from "@/lib/cmsValidation";
import { listArticles, createArticle, distinctCategories } from "@/models/Article";
import { sanitizeRichText } from "@/lib/cmsContent";
import { refreshCms } from "@/lib/cmsCache";

const kindFrom = (value) => (value === "news" ? "news" : "blog");

export async function GET(request) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  try {
    const params = request.nextUrl.searchParams;
    const { search, limit, offset, page } = pagination(params);
    const kind = kindFrom(params.get("kind"));
    const [result, categories] = await Promise.all([
      listArticles({ kind, search, status: params.get("status") || "", category: params.get("category") || "", limit, offset }),
      distinctCategories(kind),
    ]);
    return json({ ...result, page, limit, categories });
  } catch (error) {
    return serverError(error, "list articles");
  }
}

export async function POST(request) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  try {
    const body = await readJson(request);
    const kind = kindFrom(body?.kind);
    const parsed = articleInput(body, kind);
    if (parsed.error) return fail(parsed.error);
    parsed.value.contentJson = sanitizeRichText(body.content) ? JSON.stringify(sanitizeRichText(body.content)) : null;
    try {
      const article = await createArticle(parsed.value);
      refreshCms();
      return json({ article }, 201);
    } catch (error) {
      if (String(error?.code) === "ER_DUP_ENTRY") return fail("An article with this slug already exists.", 409);
      throw error;
    }
  } catch (error) {
    return serverError(error, "create article");
  }
}
