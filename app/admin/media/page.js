import { Suspense } from "react";
import MediaManager from "@/components/admin/media/MediaManager";
import { requireAdminPage } from "@/lib/adminPages";

export const metadata = { title: "Media · Admin", robots: { index: false, follow: false } };

export default async function AdminMediaPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-slate-600">Loading media…</p>}>
      <MediaContent />
    </Suspense>
  );
}

async function MediaContent() {
  const { admin, setup } = await requireAdminPage();
  return setup ? <p className="p-8 text-sm text-slate-600">Admin access is not configured.</p> : <MediaManager admin={admin} />;
}
