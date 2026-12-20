"use client";

import { useMemo, useState } from "react";
import AdminShell from "@/components/admin/layout/AdminShell";
import AdminIcon from "@/components/admin/icons";
import { useCmsList, cmsRequest } from "@/components/admin/hooks/useCmsApi";
import SearchBar from "@/components/admin/common/SearchBar";
import Pagination from "@/components/admin/common/Pagination";
import { LoadingState, EmptyState, ErrorState } from "@/components/admin/common/States";
import { ConfirmDialog, Modal } from "@/components/admin/common/ConfirmDialog";
import { slugify } from "@/lib/cmsContent";

const EMPTY = { name: "", slug: "", description: "" };

export default function CategoryManager({ admin }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const url = useMemo(
    () => `/api/admin/categories?page=${page}&limit=${pageSize}&search=${encodeURIComponent(search)}`,
    [page, pageSize, search]
  );
  const { data, loading, error, reload } = useCmsList(url);

  function openCreate() {
    setForm(EMPTY);
    setEditing("new");
    setFormError("");
  }

  function openEdit(category) {
    setForm({ name: category.name, slug: category.slug, description: category.description || "" });
    setEditing(category);
    setFormError("");
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setFormError("");
    try {
      const isNew = editing === "new";
      await cmsRequest(isNew ? "/api/admin/categories" : `/api/admin/categories/${editing.id}`, {
        method: isNew ? "POST" : "PUT",
        body: JSON.stringify({ ...form, slug: form.slug || slugify(form.name) }),
      });
      setEditing(null);
      setNotice(isNew ? "Category created." : "Category updated.");
      reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    setBusy(true);
    setFormError("");
    try {
      await cmsRequest(`/api/admin/categories/${deleting.id}`, { method: "DELETE" });
      setDeleting(null);
      setNotice("Category deleted.");
      reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminShell admin={admin}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-600">Create, rename, and organise product categories.</p>
          <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 rounded-md bg-maroon-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-maroon-800">
            <AdminIcon name="plus" className="h-4 w-4" /> Add Category
          </button>
        </div>
        {notice && <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}
        {formError && !editing && !deleting && <ErrorState message={formError} />}

        <section className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5">
            <SearchBar value={search} onSearch={(value) => { setSearch(value); setPage(1); }} placeholder="Search categories" />
          </div>
          {loading ? (
            <LoadingState label="Loading categories…" />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : !data?.categories?.length ? (
            <EmptyState title="No categories found" message="Add a category to organise your products." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="bg-[#FBF3F4] text-xs uppercase tracking-wide text-slate-500">
                  <tr><th className="px-5 py-3">Name</th><th className="px-5 py-3">Slug</th><th className="px-5 py-3">Products</th><th className="px-5 py-3 text-right">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.categories.map((category) => (
                    <tr key={category.id}>
                      <td className="px-5 py-3 font-semibold text-navy-800">{category.name}</td>
                      <td className="px-5 py-3 text-slate-500">{category.slug}</td>
                      <td className="px-5 py-3">{category.productCount}</td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-2">
                          <button type="button" onClick={() => openEdit(category)} aria-label={`Edit ${category.name}`} className="rounded p-2 text-navy-800 hover:bg-slate-100"><AdminIcon name="edit" className="h-4 w-4" /></button>
                          <button type="button" onClick={() => setDeleting(category)} aria-label={`Delete ${category.name}`} className="rounded p-2 text-maroon-700 hover:bg-rose-50"><AdminIcon name="trash" className="h-4 w-4" /></button>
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
        <Modal title={editing === "new" ? "Add Category" : "Edit Category"} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-4">
            <div>
              <label htmlFor="category-name" className="mb-1 block text-sm font-semibold">Name</label>
              <input id="category-name" required maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value, slug: editing === "new" ? slugify(event.target.value) : form.slug })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="category-slug" className="mb-1 block text-sm font-semibold">Slug</label>
              <input id="category-slug" required maxLength={140} value={form.slug} onChange={(event) => setForm({ ...form, slug: slugify(event.target.value) })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="category-description" className="mb-1 block text-sm font-semibold">Description</label>
              <textarea id="category-description" rows={3} maxLength={1000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            </div>
            {formError && <ErrorState message={formError} />}
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold">Cancel</button>
              <button type="submit" disabled={busy} className="rounded-md bg-maroon-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Saving…" : "Save Category"}</button>
            </div>
          </form>
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete category"
          message={`Delete “${deleting.name}”? This cannot be undone.`}
          busy={busy}
          onCancel={() => setDeleting(null)}
          onConfirm={confirmDelete}
        />
      )}
    </AdminShell>
  );
}
