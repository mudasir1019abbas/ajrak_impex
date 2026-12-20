import { Suspense } from "react";
import ArticleManager from "@/components/admin/articles/ArticleManager";
import { requireAdminPage } from "@/lib/adminPages";

export const metadata = { title: "News · Admin", robots: { index: false, follow: false } };

export default async function AdminNewsPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-slate-600">Loading news…</p>}>
      <NewsContent />
    </Suspense>
  );
}

async function NewsContent() {
  const { admin, setup } = await requireAdminPage();
  return setup ? <p className="p-8 text-sm text-slate-600">Admin access is not configured.</p> : <ArticleManager admin={admin} kind="news" />;
}
