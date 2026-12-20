"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import AdminIcon from "@/components/admin/icons";
import { Modal } from "@/components/admin/common/ConfirmDialog";
import { cmsRequest } from "@/components/admin/hooks/useCmsApi";

const MAX_BYTES = 5 * 1024 * 1024;

export default function ImageDialog({ type = "blog", onInsert, onClose }) {
  const [tab, setTab] = useState("upload");
  const [file, setFile] = useState(null);
  const [align, setAlign] = useState("center");
  const [caption, setCaption] = useState("");
  const [alt, setAlt] = useState("");
  const [width, setWidth] = useState(800);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [media, setMedia] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (tab !== "library") return;
    cmsRequest(`/api/admin/media?limit=100&type=${encodeURIComponent(type)}`)
      .then((result) => setMedia(result.media || []))
      .catch((err) => setError(err.message));
  }, [tab, type]);

  async function uploadAndInsert() {
    if (!file) return setError("Choose an image first.");
    if (!file.type.startsWith("image/")) return setError("Please choose an image file.");
    if (file.size > MAX_BYTES) return setError("Images must be 5 MB or smaller.");
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("type", type);
      const result = await cmsRequest("/api/admin/media", { method: "POST", body: form });
      onInsert({ src: result.media.path, alt, caption, align, width });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function insertSelected() {
    if (!selected) return setError("Select an image first.");
    onInsert({ src: selected.path, alt: alt || selected.name, caption, align, width });
  }

  return (
    <Modal title="Insert Image" onClose={onClose} wide>
      <div className="flex gap-2 border-b border-slate-100 pb-3">
        <button type="button" onClick={() => setTab("upload")} className={`rounded-md px-3 py-2 text-sm font-semibold ${tab === "upload" ? "bg-navy-800 text-white" : "bg-slate-100 text-slate-700"}`}>Upload from computer</button>
        <button type="button" onClick={() => setTab("library")} className={`rounded-md px-3 py-2 text-sm font-semibold ${tab === "library" ? "bg-navy-800 text-white" : "bg-slate-100 text-slate-700"}`}>Media Library</button>
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <div>
          {tab === "upload" ? (
            <label className="flex h-64 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-center">
              <AdminIcon name="upload" className="h-9 w-9 text-slate-300" />
              <span className="mt-3 text-sm font-semibold text-navy-800">{file ? file.name : "Choose an image"}</span>
              <span className="mt-1 text-xs text-slate-500">JPG, PNG, WebP, or GIF · max 5 MB</span>
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(event) => setFile(event.target.files?.[0] || null)} />
            </label>
          ) : (
            <div className="grid h-64 grid-cols-3 gap-2 overflow-y-auto rounded-xl border border-slate-200 p-2 sm:grid-cols-4">
              {media.length ? media.map((item) => (
                <button key={item.id} type="button" onClick={() => setSelected(item)} className={`relative overflow-hidden rounded-md border-2 ${selected?.id === item.id ? "border-maroon-700" : "border-transparent"}`}>
                  <Image src={item.path} alt={item.name} fill sizes="150px" className="object-cover" unoptimized />
                </button>
              )) : <p className="col-span-full m-auto text-sm text-slate-500">No images available in this category.</p>}
            </div>
          )}
        </div>

        <div className="space-y-3 text-sm">
          <label className="block"><span className="mb-1 block font-semibold">Alt text</span><input value={alt} maxLength={200} onChange={(event) => setAlt(event.target.value)} className="w-full rounded-md border border-slate-300 px-3 py-2" /></label>
          <label className="block"><span className="mb-1 block font-semibold">Caption</span><input value={caption} maxLength={300} onChange={(event) => setCaption(event.target.value)} className="w-full rounded-md border border-slate-300 px-3 py-2" /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block"><span className="mb-1 block font-semibold">Alignment</span><select value={align} onChange={(event) => setAlign(event.target.value)} className="w-full rounded-md border border-slate-300 px-3 py-2"><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></label>
            <label className="block"><span className="mb-1 block font-semibold">Width (px)</span><input type="number" min={200} max={1200} value={width} onChange={(event) => setWidth(Number(event.target.value))} className="w-full rounded-md border border-slate-300 px-3 py-2" /></label>
          </div>
          {error && <p className="text-xs text-red-700" role="alert">{error}</p>}
          <button
            type="button"
            disabled={busy}
            onClick={tab === "upload" ? uploadAndInsert : insertSelected}
            className="w-full rounded-md bg-maroon-700 px-4 py-2.5 font-semibold text-white disabled:opacity-50"
          >
            {busy ? "Uploading…" : "Insert at cursor"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
