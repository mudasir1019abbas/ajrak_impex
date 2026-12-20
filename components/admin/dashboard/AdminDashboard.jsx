"use client";

import AdminShell from "@/components/admin/layout/AdminShell";
import DashboardCards from "./DashboardCards";

export default function AdminDashboard({ admin, counts }) {
  return (
    <AdminShell admin={admin}>
      <div className="space-y-6">
        <section className="rounded-2xl bg-navy-800 px-6 py-7 text-white shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/50">Welcome back</p>
          <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Hello, {admin?.name || "Administrator"}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
            Manage products, categories, blogs, news, media, and customers from one place. Your public website always stays in sync with published content.
          </p>
        </section>

        <DashboardCards counts={counts} />

        <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-navy-800">At a glance</h2>
          <div className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
            <div className="rounded-lg bg-[#FBF3F4] p-4">
              <p className="text-slate-500">Pending comments</p>
              <p className="mt-1 text-xl font-extrabold text-navy-800">{counts?.pendingComments ?? "—"}</p>
            </div>
            <div className="rounded-lg bg-[#FBF3F4] p-4">
              <p className="text-slate-500">Contact messages</p>
              <p className="mt-1 text-xl font-extrabold text-navy-800">{counts?.messages ?? "—"}</p>
            </div>
            <div className="rounded-lg bg-[#FBF3F4] p-4">
              <p className="text-slate-500">Content sources</p>
              <p className="mt-1 text-sm font-semibold text-navy-800">Database + existing website content</p>
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
