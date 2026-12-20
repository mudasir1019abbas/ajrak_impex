import { Suspense } from "react";
import CategoryManager from "@/components/admin/categories/CategoryManager";
import { requireAdminPage } from "@/lib/adminPages";

export const metadata = { title: "Categories · Admin", robots: { index: false, follow: false } };

export default async function AdminCategoriesPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-slate-600">Loading categories…</p>}>
      <CategoriesContent />
    </Suspense>
  );
}

async function CategoriesContent() {
  const { admin, setup } = await requireAdminPage();
  return setup ? <p className="p-8 text-sm text-slate-600">Admin access is not configured.</p> : <CategoryManager admin={admin} />;
}
