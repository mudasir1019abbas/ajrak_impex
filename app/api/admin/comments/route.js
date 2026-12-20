import { guardAdminApi } from "@/lib/adminRoute";
import { json, serverError } from "@/lib/http";
import { pagination } from "@/lib/cmsValidation";
import { listComments } from "@/models/BlogSocial";

export async function GET(request) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  try {
    const { searchParams } = request.nextUrl;
    const { limit, offset, page } = pagination(searchParams);
    const status = searchParams.get("status") || "";
    const result = await listComments({ status, limit, offset });
    return json({ ...result, page, limit });
  } catch (error) {
    return serverError(error, "list comments");
  }
}
