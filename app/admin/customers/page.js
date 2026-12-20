import { Suspense } from "react";
import CustomerManager from "@/components/admin/customers/CustomerManager";
import { requireAdminPage } from "@/lib/adminPages";

export const metadata = { title: "Customers · Admin", robots: { index: false, follow: false } };

export default async function AdminCustomersPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-slate-600">Loading customers…</p>}>
      <CustomersContent />
    </Suspense>
  );
}

async function CustomersContent() {
  const { admin, setup } = await requireAdminPage();
  return setup ? <p className="p-8 text-sm text-slate-600">Admin access is not configured.</p> : <CustomerManager admin={admin} />;
}
