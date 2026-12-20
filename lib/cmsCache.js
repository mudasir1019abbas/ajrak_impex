import "server-only";
import { revalidateTag } from "next/cache";
import { CMS_TAG } from "@/lib/cms";

// Route Handlers must use revalidateTag (updateTag is Server Actions only).
export function refreshCms() {
  revalidateTag(CMS_TAG, "max");
}
