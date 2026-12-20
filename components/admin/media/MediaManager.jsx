"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import AdminShell from "@/components/admin/layout/AdminShell";
import AdminIcon from "@/components/admin/icons";
import { useCmsList, cmsRequest } from "@/components/admin/hooks/useCmsApi";
import SearchBar from "@/components/admin/common/SearchBar";
import Pagination from "@/components/admin/common/Pagination";
import { LoadingState, EmptyState, ErrorState } from "@/components/admin/common/States";
import { ConfirmDialog, Modal } from "@/components/admin/common/ConfirmDialog";

const TYPES = [
  ["", "All images"], ["blog", "Blog Images"], ["news", "News Images"],
  ["product", "Product Images"], ["thumbnail", "Thumbnails"],
];
const MAX_BYTES = 5 * 1024 * 1024;

export default function MediaManager({ admin }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [viewing, setViewing] = useState(null);
  const inputRef = useRef(null);

  const url = useMemo(
    () => `/api/admin/media?page=${page}&limit=${pageSize}&search=${encodeURIComponent(search)}&type=${encodeURIComponent(type)}`,
    [page, pageSize, search, type]
  );
  const { data, loading, error: loadError, reload } = useCmsList(url);

  async function upload(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Please choose an image file.");
    if (file.size > MAX_BYTES) return setError("Images must be 5 MB or smaller.");
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("type", type || "blog");
      const result = await cmsRequest("/api/admin/media", { method: "POST", body: form });
      setNotice(result.duplicate ? "That image already exists in the library." : "Image uploaded.");
      reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function confirmDelete() {
    setBusy(true);
    setError("");
    try {
      await cmsRequest(`/api/admin/media?id=${deleting.id}`, { method: "DELETE" });
      setDeleting(null);
      setNotice("Image deleted.");
      reload();
    } catch (err) {
      setError(err.message);
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminShell admin={admin}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-600">Upload images once and reuse them across products, blogs, news, and thumbnails.</p>
          <div className="flex flex-wrap gap-2">
            <select aria-label="Upload category" value={type} onChange={(event) => { setType(event.target.value); setPage(1); }} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
              {TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(event) => upload(event.target.files?.[0])} aria-label="Upload image" />
            <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className="inline-flex items-center gap-2 rounded-md bg-maroon-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-maroon-800 disabled:opacity-50">
              <AdminIcon name="upload" className="h-4 w-4" /> {busy ? "Uploading…" : "Upload Image"}
            </button>
          </div>
        </div>
        {notice && <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}
        {error && <ErrorState message={error} />}

        <section className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-5">
            <SearchBar value={search} onSearch={(value) => { setSearch(value); setPage(1); }} placeholder="Search media" />
            <select aria-label="Filter media by category" value={type} onChange={(event) => { setType(event.target.value); setPage(1); }} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
              {TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          {loading ? (
            <LoadingState label="Loading media…" />
          ) : loadError ? (
            <ErrorState message={loadError} onRetry={reload} />
          ) : !data?.media?.length ? (
            <EmptyState title="No images found" message="Upload an image to start your media library." />
          ) : (
            <>
              <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
                {data.media.map((item) => (
                  <article key={item.id} className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <button type="button" onClick={() => setViewing(item)} className="relative block aspect-video w-full">
                      <Image src={item.path} alt={item.name} fill sizes="300px" className="object-cover" unoptimized />
                    </button>
                    <div className="p-3">
                      <p className="truncate text-xs font-semibold text-navy-800" title={item.name}>{item.name}</p>
                      <p className="mt-1 text-[11px] text-slate-500">{item.type} · {(item.size / 1024).toFixed(0)} KB</p>
                      <div className="mt-2 flex justify-end gap-1">
                        <button type="button" onClick={() => setViewing(item)} aria-label={`View ${item.name}`} className="rounded p-1.5 text-navy-800 hover:bg-slate-100"><AdminIcon name="eye" className="h-4 w-4" /></button>
                        <button type="button" onClick={() => setDeleting(item)} aria-label={`Delete ${item.name}`} className="rounded p-1.5 text-maroon-700 hover:bg-rose-50"><AdminIcon name="trash" className="h-4 w-4" /></button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <Pagination page={page} pageSize={pageSize} total={data.total} onPageChange={setPage} onPageSizeChange={(size) => { setPageSize(size); setPage(1); }} />
            </>
          )}
        </section>
      </div>

      {viewing && (
        <Modal title={viewing.name} onClose={() => setViewing(null)}>
          <div className="space-y-3">
            <div className="relative h-72 overflow-hidden rounded-lg bg-slate-100">
              <Image src={viewing.path} alt={viewing.name} fill sizes="700px" className="object-contain" unoptimized />
            </div>
            <p className="break-all text-xs text-slate-600">Stored path: <code className="rounded bg-slate-100 px-1 py-0.5">{viewing.path}</code></p>
            <p className="text-xs text-slate-500">Uploaded {new Date(viewing.createdAt).toLocaleString()} · {viewing.width}×{viewing.height}</p>
          </div>
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog title="Delete image" message={`Delete “${deleting.name}”? Images used by content cannot be deleted.`} busy={busy} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
      )}
    </AdminShell>
  );
}
