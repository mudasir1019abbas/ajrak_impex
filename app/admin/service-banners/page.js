import { Suspense } from "react";
import ServiceBannerManager from "@/components/admin/ServiceBannerManager";
import { requireAdminPage } from "@/lib/adminPages";

export const metadata = { title: "Service Banners · Admin", robots: { index: false, follow: false } };

export default function AdminServiceBannersPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-slate-600">Loading service banners…</p>}>
      <ServiceBannersContent />
    </Suspense>
  );
}

async function ServiceBannersContent() {
  const { admin, setup } = await requireAdminPage();
  return setup ? <p className="p-8 text-sm text-slate-600">Admin access is not configured.</p> : <ServiceBannerManager admin={admin} />;
}
