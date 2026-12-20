"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import AdminShell from "@/components/admin/layout/AdminShell";
import AdminIcon from "@/components/admin/icons";
import { useCmsList, cmsRequest } from "@/components/admin/hooks/useCmsApi";
import SearchBar from "@/components/admin/common/SearchBar";
import Pagination from "@/components/admin/common/Pagination";
import { LoadingState, EmptyState, ErrorState, StatusBadge } from "@/components/admin/common/States";
import { ConfirmDialog, Modal } from "@/components/admin/common/ConfirmDialog";
import ThumbnailPicker from "@/components/admin/common/ThumbnailPicker";
import { slugify } from "@/lib/cmsContent";

const EMPTY = { name: "", slug: "", categoryId: "", summary: "", description: "", thumbnail: "", status: "published" };

export default function ProductManager({ admin }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [deleting, setDeleting] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const { data: categoryData } = useCmsList("/api/admin/categories?limit=100");
  const url = useMemo(
    () => `/api/admin/products?page=${page}&limit=${pageSize}&search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}&status=${encodeURIComponent(status)}`,
    [page, pageSize, search, category, status]
  );
  const { data, loading, error, reload } = useCmsList(url);

  function openCreate() { setForm(EMPTY); setEditing("new"); setFormError(""); }
  function openEdit(product) {
    setForm({
      name: product.name, slug: product.slug, categoryId: product.categoryId || "",
      summary: product.summary || "", description: product.description || "",
      thumbnail: product.thumbnail || "", status: product.status,
    });
    setEditing(product);
    setFormError("");
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setFormError("");
    try {
      const payload = { ...form, slug: form.slug || slugify(form.name) };
      await cmsRequest(editing === "new" ? "/api/admin/products" : `/api/admin/products/${editing.id}`, {
        method: editing === "new" ? "POST" : "PUT",
        body: JSON.stringify(payload),
      });
      setEditing(null);
      setNotice(editing === "new" ? "Product created." : "Product updated.");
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
      await cmsRequest(`/api/admin/products/${deleting.id}`, { method: "DELETE" });
      setDeleting(null);
      setNotice("Product deleted.");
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
          <p className="text-sm text-slate-600">Add and maintain products in the database.</p>
          <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 rounded-md bg-maroon-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-maroon-800">
            <AdminIcon name="plus" className="h-4 w-4" /> Add Product
          </button>
        </div>
        {notice && <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}
        {formError && !editing && !deleting && <ErrorState message={formError} />}

        <section className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-5">
            <SearchBar value={search} onSearch={(value) => { setSearch(value); setPage(1); }} placeholder="Search products" />
            <select aria-label="Filter by category" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
              <option value="">All categories</option>
              {(categoryData?.categories || []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
            <select aria-label="Filter by status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
              <option value="">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          {loading ? (
            <LoadingState label="Loading products…" />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : !data?.products?.length ? (
            <EmptyState title="No products found" message="Add a product or change your filters." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-[#FBF3F4] text-xs uppercase tracking-wide text-slate-500">
                  <tr><th className="px-5 py-3">Product</th><th className="px-5 py-3">Category</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Updated</th><th className="px-5 py-3 text-right">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.products.map((product) => (
                    <tr key={product.id}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded bg-slate-100">
                            {product.thumbnail ? <Image src={product.thumbnail} alt="" fill sizes="56px" className="object-cover" unoptimized /> : <AdminIcon name="image" className="m-auto h-4 w-4 text-slate-300" />}
                          </div>
                          <div><p className="font-semibold text-navy-800">{product.name}</p><p className="text-xs text-slate-500">{product.slug}</p></div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-slate-600">{product.categorySlug || "—"}</td>
                      <td className="px-5 py-3"><StatusBadge status={product.status} /></td>
                      <td className="px-5 py-3 text-xs text-slate-500">{product.updatedAt ? new Date(product.updatedAt).toLocaleDateString() : "—"}</td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-1">
                          <button type="button" onClick={() => setViewing(product)} aria-label={`View ${product.name}`} className="rounded p-2 text-navy-800 hover:bg-slate-100"><AdminIcon name="eye" className="h-4 w-4" /></button>
                          <button type="button" onClick={() => openEdit(product)} aria-label={`Edit ${product.name}`} className="rounded p-2 text-navy-800 hover:bg-slate-100"><AdminIcon name="edit" className="h-4 w-4" /></button>
                          <button type="button" onClick={() => setDeleting(product)} aria-label={`Delete ${product.name}`} className="rounded p-2 text-maroon-700 hover:bg-rose-50"><AdminIcon name="trash" className="h-4 w-4" /></button>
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
        <Modal title={editing === "new" ? "Add Product" : "Edit Product"} onClose={() => setEditing(null)} wide>
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="product-name" className="mb-1 block text-sm font-semibold">Name</label>
                <input id="product-name" required maxLength={200} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value, slug: editing === "new" ? slugify(event.target.value) : form.slug })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label htmlFor="product-slug" className="mb-1 block text-sm font-semibold">Slug</label>
                <input id="product-slug" required maxLength={220} value={form.slug} onChange={(event) => setForm({ ...form, slug: slugify(event.target.value) })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label htmlFor="product-category" className="mb-1 block text-sm font-semibold">Category</label>
                <select id="product-category" value={form.categoryId} onChange={(event) => {
                  const selected = categoryData?.categories?.find((item) => String(item.id) === event.target.value);
                  setForm({ ...form, categoryId: event.target.value, categorySlug: selected?.slug || "" });
                }} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
                  <option value="">None</option>
                  {(categoryData?.categories || []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="product-status" className="mb-1 block text-sm font-semibold">Status</label>
                <select id="product-status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
                  <option value="published">Published</option><option value="draft">Draft</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="product-summary" className="mb-1 block text-sm font-semibold">Summary</label>
              <textarea id="product-summary" rows={2} maxLength={500} value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="product-description" className="mb-1 block text-sm font-semibold">Description</label>
              <textarea id="product-description" rows={5} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <ThumbnailPicker value={form.thumbnail} onChange={(path) => setForm((current) => ({ ...current, thumbnail: path }))} type="product" label="Product Thumbnail" />
            {formError && <ErrorState message={formError} />}
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold">Cancel</button>
              <button type="submit" disabled={busy} className="rounded-md bg-maroon-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Saving…" : "Save Product"}</button>
            </div>
          </form>
        </Modal>
      )}

      {viewing && (
        <Modal title={viewing.name} onClose={() => setViewing(null)}>
          <div className="space-y-3 text-sm">
            {viewing.thumbnail && <div className="relative h-56 overflow-hidden rounded-lg"><Image src={viewing.thumbnail} alt={viewing.name} fill sizes="700px" className="object-cover" unoptimized /></div>}
            <p><span className="font-semibold text-navy-800">Slug:</span> {viewing.slug}</p>
            <p><span className="font-semibold text-navy-800">Category:</span> {viewing.categorySlug || "—"}</p>
            <p><span className="font-semibold text-navy-800">Status:</span> {viewing.status}</p>
            <p className="whitespace-pre-wrap">{viewing.summary || "—"}</p>
          </div>
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog title="Delete product" message={`Delete “${deleting.name}”? This cannot be undone.`} busy={busy} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
      )}
    </AdminShell>
  );
}
