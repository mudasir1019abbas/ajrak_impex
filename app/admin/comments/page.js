import { Suspense } from "react";
import CommentManager from "@/components/admin/comments/CommentManager";
import { requireAdminPage } from "@/lib/adminPages";

export const metadata = { title: "Comments · Admin", robots: { index: false, follow: false } };

export default async function AdminCommentsPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-slate-600">Loading comments…</p>}>
      <CommentsContent />
    </Suspense>
  );
}

async function CommentsContent() {
  const { admin, setup } = await requireAdminPage();
  return setup ? <p className="p-8 text-sm text-slate-600">Admin access is not configured.</p> : <CommentManager admin={admin} />;
}
