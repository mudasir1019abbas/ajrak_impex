"use client";

import { useState } from "react";
import Image from "next/image";
import AdminShell from "@/components/admin/layout/AdminShell";
import AdminIcon from "@/components/admin/icons";
import { useCmsList, cmsRequest } from "@/components/admin/hooks/useCmsApi";
import { ConfirmDialog, Modal } from "@/components/admin/common/ConfirmDialog";
import { EmptyState, ErrorState, LoadingState, StatusBadge } from "@/components/admin/common/States";
import ThumbnailPicker from "@/components/admin/common/ThumbnailPicker";

const EMPTY = { title: "", image: "", status: "published" };

export default function ServiceBannerManager({ admin }) {
  const { data, loading, error, reload } = useCmsList("/api/admin/service-banners");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  function openCreate() {
    setForm(EMPTY);
    setEditing("new");
    setFormError("");
    setActionError("");
  }

  function openEdit(banner) {
    setForm({ title: banner.title === "Service banner" ? "" : banner.title, image: banner.image, status: banner.status });
    setEditing(banner);
    setFormError("");
    setActionError("");
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setFormError("");
    try {
      const creating = editing === "new";
      await cmsRequest(creating ? "/api/admin/service-banners" : `/api/admin/service-banners/${editing.id}`, {
        method: creating ? "POST" : "PUT",
        body: JSON.stringify(form),
      });
      setEditing(null);
      setNotice(creating ? "Service banner added." : "Service banner updated.");
      reload();
    } catch (saveError) {
      setFormError(saveError.message || "Unable to save the banner.");
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    setBusy(true);
    setActionError("");
    try {
      await cmsRequest(`/api/admin/service-banners/${deleting.id}`, { method: "DELETE" });
      setDeleting(null);
      setNotice("Service banner deleted.");
      reload();
    } catch (deleteError) {
      setActionError(deleteError.message || "Unable to delete the banner.");
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminShell admin={admin}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-600">Upload and publish the images shown in the homepage banner carousel.</p>
          <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 rounded-md bg-maroon-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-maroon-800">
            <AdminIcon name="plus" className="h-4 w-4" /> Add Banner Image
          </button>
        </div>
        {notice && <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}
        {actionError && <ErrorState message={actionError} />}
        <section className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
          {loading ? (
            <LoadingState label="Loading banner images…" />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : !data?.banners?.length ? (
            <EmptyState title="No banner images yet" message="Add and publish an image to show the homepage carousel." />
          ) : (
            <div className="divide-y divide-slate-100">
              {data.banners.map((banner) => (
                <article key={banner.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                  <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:w-64">
                    <Image src={banner.image} alt={banner.title || ""} fill sizes="256px" className="object-cover" unoptimized />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-navy-800">{banner.title === "Service banner" ? "Homepage banner" : banner.title}</p>
                      <StatusBadge status={banner.status} />
                    </div>
                  </div>
                  <div className="flex justify-end gap-1">
                    <button type="button" onClick={() => openEdit(banner)} aria-label="Edit banner image" className="rounded p-2 text-navy-800 hover:bg-slate-100"><AdminIcon name="edit" className="h-4 w-4" /></button>
                    <button type="button" onClick={() => setDeleting(banner)} aria-label="Delete banner image" className="rounded p-2 text-maroon-700 hover:bg-rose-50"><AdminIcon name="trash" className="h-4 w-4" /></button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {editing && (
        <Modal title={editing === "new" ? "Add Banner Image" : "Edit Banner Image"} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-4">
            <ThumbnailPicker value={form.image} onChange={(image) => setForm((current) => ({ ...current, image }))} type="thumbnail" label="Banner image" />
            <div>
              <label htmlFor="banner-alt-text" className="mb-1 block text-sm font-semibold">Image description (optional)</label>
              <input id="banner-alt-text" maxLength={180} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Briefly describe this image for screen readers" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="banner-status" className="mb-1 block text-sm font-semibold">Status</label>
              <select id="banner-status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            {formError && <ErrorState message={formError} />}
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold">Cancel</button>
              <button type="submit" disabled={busy || !form.image} className="rounded-md bg-maroon-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Saving…" : "Save Image"}</button>
            </div>
          </form>
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog title="Delete banner image" message="Delete this image from the homepage carousel? This cannot be undone." busy={busy} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
      )}
    </AdminShell>
  );
}
