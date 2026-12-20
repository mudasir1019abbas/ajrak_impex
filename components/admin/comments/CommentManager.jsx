"use client";

import { useMemo, useState } from "react";
import AdminShell from "@/components/admin/layout/AdminShell";
import AdminIcon from "@/components/admin/icons";
import { useCmsList, cmsRequest } from "@/components/admin/hooks/useCmsApi";
import Pagination from "@/components/admin/common/Pagination";
import { LoadingState, EmptyState, ErrorState, StatusBadge } from "@/components/admin/common/States";
import { ConfirmDialog } from "@/components/admin/common/ConfirmDialog";

export default function CommentManager({ admin }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filterStatus, setFilterStatus] = useState("pending");
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const url = useMemo(
    () => `/api/admin/comments?page=${page}&limit=${pageSize}&status=${encodeURIComponent(filterStatus)}`,
    [page, pageSize, filterStatus]
  );
  const { data, loading, error: loadError, reload } = useCmsList(url);

  async function updateStatus(id, nextStatus) {
    setError("");
    try {
      await cmsRequest(`/api/admin/comments/${id}`, { method: "PUT", body: JSON.stringify({ status: nextStatus }) });
      setNotice(nextStatus === "approved" ? "Comment approved." : "Comment moved back to pending.");
      reload();
    } catch (err) {
      setError(err.message);
    }
  }

  async function confirmDelete() {
    try {
      await cmsRequest(`/api/admin/comments/${deleting.id}`, { method: "DELETE" });
      setDeleting(null);
      setNotice("Comment deleted.");
      reload();
    } catch (err) {
      setError(err.message);
      setDeleting(null);
    }
  }

  return (
    <AdminShell admin={admin}>
      <div className="space-y-5">
        <p className="text-sm text-slate-600">Approve comments before they appear on public blog posts.</p>
        {notice && <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}
        {error && <ErrorState message={error} />}
        <section className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5">
            <select aria-label="Filter comments" value={filterStatus} onChange={(event) => { setFilterStatus(event.target.value); setPage(1); }} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
              <option value="">All comments</option><option value="pending">Pending</option><option value="approved">Approved</option>
            </select>
          </div>
          {loading ? <LoadingState label="Loading comments…" /> : loadError ? <ErrorState message={loadError} onRetry={reload} /> : !data?.comments?.length ? (
            <EmptyState title="No comments" message="There are no comments in this view." />
          ) : (
            <div className="divide-y divide-slate-100">
              {data.comments.map((comment) => (
                <article key={comment.id} className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div><p className="font-semibold text-navy-800">{comment.author}</p><p className="text-xs text-slate-500">{comment.articleTitle || `Article #${comment.articleId}`} · {new Date(comment.createdAt).toLocaleString()}</p></div>
                    <StatusBadge status={comment.status} />
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{comment.body}</p>
                  <div className="mt-3 flex gap-2">
                    {comment.status !== "approved" && <button type="button" onClick={() => updateStatus(comment.id, "approved")} className="rounded border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700">Approve</button>}
                    {comment.status !== "pending" && <button type="button" onClick={() => updateStatus(comment.id, "pending")} className="rounded border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700">Unapprove</button>}
                    <button type="button" onClick={() => setDeleting(comment)} className="inline-flex items-center gap-1 rounded border border-rose-200 px-3 py-1.5 text-xs font-semibold text-maroon-700"><AdminIcon name="trash" className="h-3.5 w-3.5" /> Delete</button>
                  </div>
                </article>
              ))}
              <Pagination page={page} pageSize={pageSize} total={data.total} onPageChange={setPage} onPageSizeChange={(size) => { setPageSize(size); setPage(1); }} />
            </div>
          )}
        </section>
      </div>
      {deleting && <ConfirmDialog title="Delete comment" message="Delete this comment permanently?" busy={false} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />}
    </AdminShell>
  );
}
