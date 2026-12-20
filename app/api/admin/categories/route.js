import { guardAdminApi } from "@/lib/adminRoute";
import { json, fail, readJson, serverError } from "@/lib/http";
import { pagination, categoryInput } from "@/lib/cmsValidation";
import { listCategories, createCategory } from "@/models/Category";
import { refreshCms } from "@/lib/cmsCache";

export async function GET(request) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  try {
    const { search, limit, offset, page } = pagination(request.nextUrl.searchParams);
    const result = await listCategories({ search, limit, offset });
    return json({ ...result, page, limit });
  } catch (error) {
    return serverError(error, "list categories");
  }
}

export async function POST(request) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  try {
    const parsed = categoryInput(await readJson(request));
    if (parsed.error) return fail(parsed.error);
    try {
      const category = await createCategory(parsed.value);
      refreshCms();
      return json({ category }, 201);
    } catch (error) {
      if (String(error?.code) === "ER_DUP_ENTRY") return fail("A category with this slug already exists.", 409);
      throw error;
    }
  } catch (error) {
    return serverError(error, "create category");
  }
}
