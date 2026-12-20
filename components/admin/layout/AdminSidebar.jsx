"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AdminIcon from "@/components/admin/icons";

export const adminNavigation = [
  { href: "/admin", label: "Dashboard", icon: "dashboard", exact: true },
  { href: "/admin/products", label: "Products", icon: "products" },
  { href: "/admin/service-banners", label: "Service Banners", icon: "services" },
  { href: "/admin/categories", label: "Categories", icon: "categories" },
  { href: "/admin/blogs", label: "Blogs", icon: "blogs" },
  { href: "/admin/news", label: "News", icon: "news" },
  { href: "/admin/media", label: "Media", icon: "media" },
  { href: "/admin/customers", label: "Customers", icon: "customers" },
  { href: "/", label: "View Website", icon: "website", external: true },
];

export default function AdminSidebar({ open, onClose }) {
  const pathname = usePathname();

  return (
    <>
      {open && <button type="button" aria-label="Close navigation" onClick={onClose} className="fixed inset-0 z-30 bg-navy-900/40 lg:hidden" />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy-900 text-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">Ajrak Impex</p>
            <p className="text-lg font-extrabold tracking-tight">Admin Panel</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close navigation" className="rounded-md p-1 text-white/70 hover:bg-white/10 lg:hidden">
            <AdminIcon name="close" />
          </button>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          {adminNavigation.map((item) => {
            const active = item.external
              ? false
              : item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                target={item.external ? "_blank" : undefined}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-maroon-700 text-white shadow-sm"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <AdminIcon name={item.icon} className="h-5 w-5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <p className="border-t border-white/10 px-5 py-4 text-[11px] text-white/40">© {new Date().getFullYear()} Ajrak Impex International</p>
      </aside>
    </>
  );
}
