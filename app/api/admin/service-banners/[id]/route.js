import { guardAdminApi } from "@/lib/adminRoute";
import { json, fail, readJson, serverError } from "@/lib/http";
import { serviceBannerInput } from "@/lib/cmsValidation";
import { deleteServiceBanner, parseServiceBannerId, updateServiceBanner } from "@/models/ServiceBanner";
import { refreshCms } from "@/lib/cmsCache";

export async function PUT(request, { params }) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  const id = parseServiceBannerId((await params).id);
  if (!id) return fail("Invalid service banner.", 400);
  try {
    const parsed = serviceBannerInput(await readJson(request));
    if (parsed.error) return fail(parsed.error);
    const banner = await updateServiceBanner(id, parsed.value);
    if (!banner) return fail("Service banner not found.", 404);
    refreshCms();
    return json({ banner });
  } catch (error) {
    return serverError(error, "update service banner");
  }
}

export async function DELETE(_request, { params }) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  const id = parseServiceBannerId((await params).id);
  if (!id) return fail("Invalid service banner.", 400);
  try {
    await deleteServiceBanner(id);
    refreshCms();
    return json({ ok: true });
  } catch (error) {
    return serverError(error, "delete service banner");
  }
}
