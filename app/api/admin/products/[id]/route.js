import { guardAdminApi } from "@/lib/adminRoute";
import { json, fail, readJson, serverError } from "@/lib/http";
import { parseId } from "@/models/Category";
import { getProduct, updateProduct, deleteProduct } from "@/models/Product";
import { productInput } from "@/lib/cmsValidation";
import { refreshCms } from "@/lib/cmsCache";

const idFrom = async (params) => parseId((await params).id);

export async function GET(_request, { params }) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  const id = await idFrom(params);
  if (!id) return fail("Invalid product.", 400);
  try {
    const product = await getProduct(id);
    return product ? json({ product }) : fail("Product not found.", 404);
  } catch (error) {
    return serverError(error, "get product");
  }
}

export async function PUT(request, { params }) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  const id = await idFrom(params);
  if (!id) return fail("Invalid product.", 400);
  try {
    const parsed = productInput(await readJson(request));
    if (parsed.error) return fail(parsed.error);
    if (!(await getProduct(id))) return fail("Product not found.", 404);
    try {
      const product = await updateProduct(id, parsed.value);
      refreshCms();
      return json({ product });
    } catch (error) {
      if (String(error?.code) === "ER_DUP_ENTRY") return fail("A product with this slug already exists.", 409);
      throw error;
    }
  } catch (error) {
    return serverError(error, "update product");
  }
}

export async function DELETE(_request, { params }) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  const id = await idFrom(params);
  if (!id) return fail("Invalid product.", 400);
  try {
    await deleteProduct(id);
    refreshCms();
    return json({ ok: true });
  } catch (error) {
    return serverError(error, "delete product");
  }
}
