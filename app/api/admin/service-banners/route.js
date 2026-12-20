import { guardAdminApi } from "@/lib/adminRoute";
import { json, fail, readJson, serverError } from "@/lib/http";
import { serviceBannerInput } from "@/lib/cmsValidation";
import { createServiceBanner, listServiceBanners } from "@/models/ServiceBanner";
import { refreshCms } from "@/lib/cmsCache";

export async function GET() {
  const denied = await guardAdminApi();
  if (denied) return denied;
  try {
    return json({ banners: await listServiceBanners() });
  } catch (error) {
    return serverError(error, "list service banners");
  }
}

export async function POST(request) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  try {
    const parsed = serviceBannerInput(await readJson(request));
    if (parsed.error) return fail(parsed.error);
    const banner = await createServiceBanner(parsed.value);
    refreshCms();
    return json({ banner }, 201);
  } catch (error) {
    return serverError(error, "create service banner");
  }
}
