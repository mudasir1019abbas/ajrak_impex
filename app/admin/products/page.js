import { Suspense } from "react";
import ProductManager from "@/components/admin/products/ProductManager";
import { requireAdminPage } from "@/lib/adminPages";

export const metadata = { title: "Products · Admin", robots: { index: false, follow: false } };

export default async function AdminProductsPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-slate-600">Loading products…</p>}>
      <ProductsContent />
    </Suspense>
  );
}

async function ProductsContent() {
  const { admin, setup } = await requireAdminPage();
  return setup ? <p className="p-8 text-sm text-slate-600">Admin access is not configured.</p> : <ProductManager admin={admin} />;
}
