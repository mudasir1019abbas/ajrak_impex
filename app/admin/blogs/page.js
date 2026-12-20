import { Suspense } from "react";
import ArticleManager from "@/components/admin/articles/ArticleManager";
import { requireAdminPage } from "@/lib/adminPages";

export const metadata = { title: "Blogs · Admin", robots: { index: false, follow: false } };

export default async function AdminBlogsPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-slate-600">Loading blogs…</p>}>
      <BlogsContent />
    </Suspense>
  );
}

async function BlogsContent() {
  const { admin, setup } = await requireAdminPage();
  return setup ? <p className="p-8 text-sm text-slate-600">Admin access is not configured.</p> : <ArticleManager admin={admin} kind="blog" />;
}
