import { guardAdminApi } from "@/lib/adminRoute";
import { json, fail, serverError } from "@/lib/http";
import { parseId } from "@/models/Category";
import { getBlogSocial } from "@/models/BlogSocial";
import { getArticle } from "@/models/Article";

export async function GET(request) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  try {
    const id = parseId(request.nextUrl.searchParams.get("articleId"));
    if (!id) return fail("Invalid article.", 400);
    if (!(await getArticle(id))) return fail("Article not found.", 404);
    return json(await getBlogSocial(id));
  } catch (error) {
    return serverError(error, "get blog social stats");
  }
}
