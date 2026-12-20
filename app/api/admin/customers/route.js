import { guardAdminApi } from "@/lib/adminRoute";
import { json, serverError } from "@/lib/http";
import { pagination } from "@/lib/cmsValidation";
import { getAdminUserPage } from "@/models/User";

export async function GET(request) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  try {
    const { search, limit, offset, page } = pagination(request.nextUrl.searchParams);
    const result = await getAdminUserPage({ search, limit, offset });
    return json({ ...result, page, limit });
  } catch (error) {
    return serverError(error, "list customers");
  }
}
