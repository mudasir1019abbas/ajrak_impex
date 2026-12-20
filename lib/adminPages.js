import "server-only";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/admin";
import { hasConfiguredAdminUsers } from "@/lib/adminConfig";
import { toPublicUser } from "@/models/User";

// Used by admin pages that render a client-side manager.
export async function requireAdminPage() {
  if (!hasConfiguredAdminUsers()) return { setup: true, admin: null };
  const admin = await getAdminUser();
  if (!admin) redirect("/login?next=/admin");
  return { setup: false, admin: toPublicUser(admin) };
}
