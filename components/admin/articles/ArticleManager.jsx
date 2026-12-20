"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import AdminShell from "@/components/admin/layout/AdminShell";
import AdminIcon from "@/components/admin/icons";
import { useCmsList, cmsRequest } from "@/components/admin/hooks/useCmsApi";
import SearchBar from "@/components/admin/common/SearchBar";
import Pagination from "@/components/admin/common/Pagination";
import { LoadingState, EmptyState, ErrorState, StatusBadge } from "@/components/admin/common/States";
import { ConfirmDialog, Modal } from "@/components/admin/common/ConfirmDialog";
import ThumbnailPicker from "@/components/admin/common/ThumbnailPicker";
import TiptapEditor from "@/components/admin/editor/TiptapEditor";
import RichTextRenderer from "@/components/admin/content/RichTextRenderer";
import { slugify } from "@/lib/cmsContent";

const EMPTY = {
  title: "", slug: "", summary: "", author: "Ajrak Impex", category: "", thumbnail: "",
  seoTitle: "", seoDescription: "", seoImage: "", status: "draft", content: { type: "doc", content: [{ type: "paragraph" }] },
};

export default function ArticleManager({ admin, kind }) {
  const singular = kind === "blog" ? "Blog" : "News";
  const plural = kind === "blog" ? "Blogs" : "News";
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [editing, setEditing] = useState(null);
  const [editorKey, setEditorKey] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [deleting, setDeleting] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [showSeo, setShowSeo] = useState(false);

  const url = useMemo(
    () => `/api/admin/articles?kind=${kind}&page=${page}&limit=${pageSize}&search=${encodeURIComponent(search)}&status=${encodeURIComponent(status)}&category=${encodeURIComponent(category)}`,
    [kind, page, pageSize, search, status, category]
  );
  const { data, loading, error, reload } = useCmsList(url);

  function openCreate() {
    setForm(EMPTY);
    setEditorKey((key) => key + 1);
    setEditing("new");
    setFormError("");
    setShowSeo(false);
  }

  function openEdit(article) {
    setForm({
      title: article.title, slug: article.slug, summary: article.summary || "", author: article.author || "",
      category: article.category || "", thumbnail: article.thumbnail || "", seoTitle: article.seoTitle || "",
      seoDescription: article.seoDescription || "", seoImage: article.seoImage || "", status: article.status,
      content: article.content || { type: "doc", content: [{ type: "paragraph" }] },
    });
    setEditorKey((key) => key + 1);
    setEditing(article);
    setFormError("");
    setShowSeo(Boolean(article.seoTitle || article.seoDescription || article.seoImage));
  }

  async function save(nextStatus) {
    setBusy(true);
    setFormError("");
    try {
      const payload = { ...form, kind, status: nextStatus || form.status, slug: form.slug || slugify(form.title) };
      const isNew = editing === "new";
      await cmsRequest(isNew ? "/api/admin/articles" : `/api/admin/articles/${editing.id}`, {
        method: isNew ? "POST" : "PUT",
        body: JSON.stringify(payload),
      });
      setEditing(null);
      setNotice(`${singular} ${isNew ? "created" : "updated"} (${payload.status}).`);
      reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    setBusy(true);
    try {
      await cmsRequest(`/api/admin/articles/${deleting.id}`, { method: "DELETE" });
      setDeleting(null);
      setNotice(`${singular} deleted.`);
      reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const publicPath = kind === "blog" ? `/blogs/${viewing?.slug}` : `/news/${viewing?.slug}`;

  return (
    <AdminShell admin={admin}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-600">Create database-backed {plural.toLowerCase()}. Existing website content is preserved.</p>
          <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 rounded-md bg-maroon-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-maroon-800">
            <AdminIcon name="plus" className="h-4 w-4" /> Add {singular}
          </button>
        </div>
        {notice && <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}
        {formError && !editing && !deleting && <ErrorState message={formError} />}

        <section className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-5">
            <SearchBar value={search} onSearch={(value) => { setSearch(value); setPage(1); }} placeholder={`Search ${plural.toLowerCase()}`} />
            <select aria-label="Filter by status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
              <option value="">All statuses</option><option value="published">Published</option><option value="draft">Draft</option>
            </select>
            <select aria-label="Filter by category" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
              <option value="">All categories</option>
              {(data?.categories || []).map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          {loading ? (
            <LoadingState label={`Loading ${plural.toLowerCase()}…`} />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : !data?.articles?.length ? (
            <EmptyState title={`No ${plural.toLowerCase()} found`} message={`Add your first database-backed ${singular.toLowerCase()}.`} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="bg-[#FBF3F4] text-xs uppercase tracking-wide text-slate-500">
                  <tr><th className="px-5 py-3">Title</th><th className="px-5 py-3">Category</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Date</th><th className="px-5 py-3 text-right">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.articles.map((article) => (
                    <tr key={article.id}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded bg-slate-100">
                            {article.thumbnail ? <Image src={article.thumbnail} alt="" fill sizes="56px" className="object-cover" unoptimized /> : <AdminIcon name="image" className="m-auto h-4 w-4 text-slate-300" />}
                          </div>
                          <div><p className="font-semibold text-navy-800">{article.title}</p><p className="text-xs text-slate-500">{article.slug}</p></div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-slate-600">{article.category || "—"}</td>
                      <td className="px-5 py-3"><StatusBadge status={article.status} /></td>
                      <td className="px-5 py-3 text-xs text-slate-500">{article.publishedAt || article.createdAt ? new Date(article.publishedAt || article.createdAt).toLocaleDateString() : "—"}</td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-1">
                          <button type="button" onClick={() => setViewing(article)} aria-label={`Preview ${article.title}`} className="rounded p-2 text-navy-800 hover:bg-slate-100"><AdminIcon name="eye" className="h-4 w-4" /></button>
                          {article.status === "published" && <Link href={kind === "blog" ? `/blogs/${article.slug}` : `/news/${article.slug}`} target="_blank" aria-label="View public page" className="rounded p-2 text-navy-800 hover:bg-slate-100"><AdminIcon name="website" className="h-4 w-4" /></Link>}
                          <button type="button" onClick={() => openEdit(article)} aria-label={`Edit ${article.title}`} className="rounded p-2 text-navy-800 hover:bg-slate-100"><AdminIcon name="edit" className="h-4 w-4" /></button>
                          <button type="button" onClick={() => setDeleting(article)} aria-label={`Delete ${article.title}`} className="rounded p-2 text-maroon-700 hover:bg-rose-50"><AdminIcon name="trash" className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination page={page} pageSize={pageSize} total={data.total} onPageChange={setPage} onPageSizeChange={(size) => { setPageSize(size); setPage(1); }} />
            </div>
          )}
        </section>
      </div>

      {editing && (
        <Modal title={editing === "new" ? `Add ${singular}` : `Edit ${singular}`} onClose={() => setEditing(null)} wide>
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="mb-1 block text-sm font-semibold">Title</span><input required maxLength={255} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value, slug: editing === "new" ? slugify(event.target.value) : form.slug })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" /></label>
              <label className="block"><span className="mb-1 block text-sm font-semibold">Slug</span><input required maxLength={255} value={form.slug} onChange={(event) => setForm({ ...form, slug: slugify(event.target.value) })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" /></label>
              <label className="block"><span className="mb-1 block text-sm font-semibold">Author</span><input maxLength={120} value={form.author} onChange={(event) => setForm({ ...form, author: event.target.value })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" /></label>
              <label className="block"><span className="mb-1 block text-sm font-semibold">Category</span><input maxLength={120} list={`${kind}-categories`} value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
                <datalist id={`${kind}-categories`}>{(data?.categories || []).map((item) => <option key={item} value={item} />)}</datalist>
              </label>
            </div>
            <label className="block"><span className="mb-1 block text-sm font-semibold">Summary</span><textarea rows={2} maxLength={500} value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" /></label>
            <ThumbnailPicker value={form.thumbnail} onChange={(path) => setForm((current) => ({ ...current, thumbnail: path }))} type={kind} label={`${singular} Thumbnail`} />

            <div>
              <div className="mb-2 flex items-center justify-between"><span className="text-sm font-semibold">Content</span><button type="button" onClick={() => setShowSeo((value) => !value)} className="text-xs font-semibold text-maroon-700 hover:underline">{showSeo ? "Hide SEO" : "Edit SEO metadata"}</button></div>
              <TiptapEditor
                key={editorKey}
                mediaType={kind}
                articleKey={editorKey}
                value={form.content}
                onChange={(json) => setForm((current) => ({ ...current, content: json }))}
              />
            </div>

            {showSeo && (
              <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <h3 className="mb-3 text-sm font-bold text-navy-800">Social & SEO metadata</h3>
                <div className="space-y-3">
                  <label className="block"><span className="mb-1 block text-xs font-semibold">SEO title</span><input maxLength={255} value={form.seoTitle} onChange={(event) => setForm({ ...form, seoTitle: event.target.value })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" /></label>
                  <label className="block"><span className="mb-1 block text-xs font-semibold">SEO description</span><textarea rows={2} maxLength={500} value={form.seoDescription} onChange={(event) => setForm({ ...form, seoDescription: event.target.value })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" /></label>
                  <ThumbnailPicker value={form.seoImage} onChange={(path) => setForm((current) => ({ ...current, seoImage: path }))} type="thumbnail" label="Social share image" />
                </div>
              </section>
            )}

            {formError && <ErrorState message={formError} />}
            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
              <button type="button" onClick={() => setEditing(null)} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold">Cancel</button>
              <button type="button" disabled={busy} onClick={() => save("draft")} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-navy-800 disabled:opacity-50">Save Draft</button>
              <button type="button" disabled={busy} onClick={() => save("published")} className="rounded-md bg-maroon-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Saving…" : "Publish"}</button>
            </div>
          </div>
        </Modal>
      )}

      {viewing && (
        <Modal title={viewing.title} onClose={() => setViewing(null)} wide>
          <div className="space-y-4">
            {viewing.thumbnail && <div className="relative h-56 overflow-hidden rounded-lg"><Image src={viewing.thumbnail} alt={viewing.title} fill sizes="900px" className="object-cover" unoptimized /></div>}
            <p className="text-xs text-slate-500">{viewing.summary}</p>
            <div className="rounded-lg border border-slate-200 p-4"><RichTextRenderer content={viewing.content} /></div>
            {viewing.status === "published" && <Link href={publicPath} target="_blank" className="inline-flex items-center gap-2 text-sm font-semibold text-maroon-700 hover:underline"><AdminIcon name="website" className="h-4 w-4" /> View public page</Link>}
          </div>
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog title={`Delete ${singular.toLowerCase()}`} message={`Delete “${deleting.title}”? This cannot be undone.`} busy={busy} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
      )}
    </AdminShell>
  );
}
