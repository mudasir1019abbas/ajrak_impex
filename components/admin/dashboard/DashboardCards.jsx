"use client";

import Link from "next/link";
import AdminIcon from "@/components/admin/icons";

const CARDS = [
  { key: "products", label: "Products", href: "/admin/products", icon: "products", tint: "bg-blue-50 text-navy-800" },
  { key: "categories", label: "Categories", href: "/admin/categories", icon: "categories", tint: "bg-amber-50 text-amber-800" },
  { key: "blogs", label: "Blogs", href: "/admin/blogs", icon: "blogs", tint: "bg-rose-50 text-maroon-700" },
  { key: "news", label: "News", href: "/admin/news", icon: "news", tint: "bg-emerald-50 text-emerald-800" },
  { key: "customers", label: "Customers", href: "/admin/customers", icon: "customers", tint: "bg-violet-50 text-violet-800" },
  { key: "media", label: "Media Files", href: "/admin/media", icon: "media", tint: "bg-cyan-50 text-cyan-800" },
];

export default function DashboardCards({ counts }) {
  return (
    <section aria-label="Content overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {CARDS.map((card) => (
        <Link
          key={card.key}
          href={card.href}
          className="group rounded-xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-start justify-between">
            <span className={`rounded-lg p-3 ${card.tint}`}>
              <AdminIcon name={card.icon} className="h-6 w-6" />
            </span>
            <AdminIcon name="chevronRight" className="h-5 w-5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-maroon-700" />
          </div>
          <p className="mt-4 text-sm font-medium text-slate-500">{card.label}</p>
          <p className="mt-1 text-3xl font-extrabold text-navy-800">{counts?.[card.key] ?? "—"}</p>
        </Link>
      ))}
    </section>
  );
}
