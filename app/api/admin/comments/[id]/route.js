import { guardAdminApi } from "@/lib/adminRoute";
import { json, fail, readJson, serverError } from "@/lib/http";
import { parseId } from "@/models/Category";
import { setCommentStatus, deleteComment } from "@/models/BlogSocial";

export async function PUT(request, { params }) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  const id = parseId((await params).id);
  if (!id) return fail("Invalid comment.", 400);
  try {
    const body = await readJson(request);
    const status = body?.status === "approved" ? "approved" : "pending";
    await setCommentStatus(id, status);
    return json({ ok: true });
  } catch (error) {
    return serverError(error, "update comment");
  }
}

export async function DELETE(_request, { params }) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  const id = parseId((await params).id);
  if (!id) return fail("Invalid comment.", 400);
  try {
    await deleteComment(id);
    return json({ ok: true });
  } catch (error) {
    return serverError(error, "delete comment");
  }
}
