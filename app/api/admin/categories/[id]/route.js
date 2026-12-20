import { guardAdminApi } from "@/lib/adminRoute";
import { json, fail, readJson, serverError } from "@/lib/http";
import { parseId, getCategory, updateCategory, deleteCategory } from "@/models/Category";
import { categoryInput } from "@/lib/cmsValidation";
import { refreshCms } from "@/lib/cmsCache";

export async function GET(_request, { params }) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  const { id } = await params;
  const categoryId = parseId(id);
  if (!categoryId) return fail("Invalid category.", 400);
  try {
    const category = await getCategory(categoryId);
    return category ? json({ category }) : fail("Category not found.", 404);
  } catch (error) {
    return serverError(error, "get category");
  }
}

export async function PUT(request, { params }) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  const { id } = await params;
  const categoryId = parseId(id);
  if (!categoryId) return fail("Invalid category.", 400);
  try {
    const parsed = categoryInput(await readJson(request));
    if (parsed.error) return fail(parsed.error);
    if (!(await getCategory(categoryId))) return fail("Category not found.", 404);
    try {
      const category = await updateCategory(categoryId, parsed.value);
      refreshCms();
      return json({ category });
    } catch (error) {
      if (String(error?.code) === "ER_DUP_ENTRY") return fail("A category with this slug already exists.", 409);
      throw error;
    }
  } catch (error) {
    return serverError(error, "update category");
  }
}

export async function DELETE(_request, { params }) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  const { id } = await params;
  const categoryId = parseId(id);
  if (!categoryId) return fail("Invalid category.", 400);
  try {
    const deleted = await deleteCategory(categoryId);
    if (!deleted) return fail("Move or delete the products in this category first.", 409);
    refreshCms();
    return json({ ok: true });
  } catch (error) {
    return serverError(error, "delete category");
  }
}
