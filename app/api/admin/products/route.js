import { guardAdminApi } from "@/lib/adminRoute";
import { json, fail, readJson, serverError } from "@/lib/http";
import { pagination, productInput } from "@/lib/cmsValidation";
import { listProducts, createProduct } from "@/models/Product";
import { refreshCms } from "@/lib/cmsCache";

export async function GET(request) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  try {
    const params = request.nextUrl.searchParams;
    const { search, limit, offset, page } = pagination(params);
    const result = await listProducts({ search, category: params.get("category") || "", status: params.get("status") || "", limit, offset });
    return json({ ...result, page, limit });
  } catch (error) {
    return serverError(error, "list products");
  }
}

export async function POST(request) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  try {
    const parsed = productInput(await readJson(request));
    if (parsed.error) return fail(parsed.error);
    try {
      const product = await createProduct(parsed.value);
      refreshCms();
      return json({ product }, 201);
    } catch (error) {
      if (String(error?.code) === "ER_DUP_ENTRY") return fail("A product with this slug already exists.", 409);
      throw error;
    }
  } catch (error) {
    return serverError(error, "create product");
  }
}
