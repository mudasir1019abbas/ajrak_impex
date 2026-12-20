"use client";

import Link from "next/link";
import AdminIcon from "@/components/admin/icons";

export default function AdminHeader({ title, description, onMenu, actions }) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenu}
            aria-label="Open navigation"
            className="rounded-md border border-slate-200 p-2 text-navy-800 lg:hidden"
          >
            <AdminIcon name="menu" />
          </button>
          <div>
            <h1 className="text-lg font-extrabold text-navy-800 sm:text-xl">{title}</h1>
            {description && <p className="hidden text-xs text-slate-500 sm:block">{description}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {actions}
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-2 text-xs font-semibold text-navy-800 transition hover:bg-slate-50"
          >
            <AdminIcon name="website" className="h-4 w-4" />
            View Website
          </Link>
        </div>
      </div>
    </header>
  );
}
