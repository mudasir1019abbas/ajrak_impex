"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

const TITLES = {
  "/admin": ["Dashboard", "Content and account overview"],
  "/admin/products": ["Products", "Manage products shown on the website"],
  "/admin/categories": ["Categories", "Organise your product categories"],
  "/admin/blogs": ["Blogs", "Create and manage blog articles"],
  "/admin/news": ["News", "Create and manage news articles"],
  "/admin/media": ["Media Library", "Upload and reuse website images"],
  "/admin/customers": ["Customers", "Registered customer accounts"],
  "/admin/comments": ["Comments", "Moderate blog comments"],
};

export default function AdminShell({ admin, children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [title, description] = TITLES[pathname] || ["Admin Panel", "Ajrak Impex International"];

  return (
    <div className="flex min-h-screen bg-[#FBF3F4] text-slate-800">
      <AdminSidebar open={open} onClose={() => setOpen(false)} />
      <div className="min-w-0 flex-1">
        <AdminHeader title={title} description={description} onMenu={() => setOpen(true)} />
        <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        <footer className="border-t border-slate-200 px-4 py-5 text-center text-xs text-slate-500">
          Logged in as <span className="font-semibold text-navy-800">{admin?.name || "Administrator"}</span>
        </footer>
      </div>
    </div>
  );
}
