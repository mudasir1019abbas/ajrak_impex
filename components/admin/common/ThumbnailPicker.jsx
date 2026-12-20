"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import AdminIcon from "@/components/admin/icons";
import { cmsRequest } from "@/components/admin/hooks/useCmsApi";

const MAX_BYTES = 5 * 1024 * 1024;

export default function ThumbnailPicker({ value, onChange, type = "thumbnail", label = "Thumbnail" }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [media, setMedia] = useState([]);
  const inputRef = useRef(null);
  const preview = value || "";

  async function upload(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Images must be 5 MB or smaller.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("type", type);
      const result = await cmsRequest("/api/admin/media", { method: "POST", body: form });
      onChange(result.media.path);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function openLibrary() {
    setLibraryOpen(true);
    setError("");
    try {
      const result = await cmsRequest(`/api/admin/media?limit=100&type=${encodeURIComponent(type)}`);
      setMedia(result.media || []);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-navy-800">{label}</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(event) => upload(event.target.files?.[0])}
        aria-label={`Upload ${label.toLowerCase()}`}
      />
      <div className="flex flex-wrap items-start gap-4">
        <div className="relative flex h-32 w-48 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50">
          {preview ? (
            <Image src={preview} alt="Selected thumbnail preview" fill sizes="192px" className="object-cover" unoptimized />
          ) : (
            <AdminIcon name="image" className="h-8 w-8 text-slate-300" />
          )}
        </div>
        <div className="space-y-2">
          <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className="inline-flex items-center gap-2 rounded-md bg-navy-800 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-900 disabled:opacity-50">
            <AdminIcon name="upload" className="h-4 w-4" />
            {busy ? "Uploading…" : preview ? "Replace" : "Upload"}
          </button>
          <button type="button" onClick={openLibrary} className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold text-navy-800 hover:bg-slate-50">
            <AdminIcon name="media" className="h-4 w-4" />
            Media Library
          </button>
          {preview && (
            <button type="button" onClick={() => onChange("")} className="block text-xs font-semibold text-maroon-700 hover:underline">
              Remove image
            </button>
          )}
        </div>
      </div>
      {error && <p className="mt-2 text-xs text-red-700" role="alert">{error}</p>}

      {libraryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/50 p-4" role="dialog" aria-label="Select from media library">
          <div className="max-h-[85vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-navy-800">Select from Media Library</h3>
              <button type="button" onClick={() => setLibraryOpen(false)} aria-label="Close" className="rounded p-1 text-slate-500 hover:bg-slate-100">
                <AdminIcon name="close" />
              </button>
            </div>
            {media.length ? (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {media.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => { onChange(item.path); setLibraryOpen(false); }}
                    className="overflow-hidden rounded-lg border border-slate-200 text-left transition hover:border-maroon-700"
                  >
                    <div className="relative aspect-video">
                      <Image src={item.path} alt={item.name} fill sizes="240px" className="object-cover" unoptimized />
                    </div>
                    <p className="truncate px-2 py-1.5 text-xs text-slate-600">{item.name}</p>
                  </button>
                ))}
              </div>
            ) : (
              <p className="py-10 text-center text-sm text-slate-500">No images in this category yet.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
