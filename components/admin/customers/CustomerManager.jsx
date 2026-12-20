"use client";

import { useMemo, useState } from "react";
import AdminShell from "@/components/admin/layout/AdminShell";
import AdminIcon from "@/components/admin/icons";
import { useCmsList } from "@/components/admin/hooks/useCmsApi";
import SearchBar from "@/components/admin/common/SearchBar";
import Pagination from "@/components/admin/common/Pagination";
import { LoadingState, EmptyState, ErrorState } from "@/components/admin/common/States";
import { Modal } from "@/components/admin/common/ConfirmDialog";

export default function CustomerManager({ admin }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState(null);
  const url = useMemo(
    () => `/api/admin/customers?page=${page}&limit=${pageSize}&search=${encodeURIComponent(search)}`,
    [page, pageSize, search]
  );
  const { data, loading, error, reload } = useCmsList(url);

  return (
    <AdminShell admin={admin}>
      <div className="space-y-5">
        <p className="text-sm text-slate-600">View registered customers. Passwords, tokens, and other sensitive fields are never returned.</p>
        <section className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5">
            <SearchBar value={search} onSearch={(value) => { setSearch(value); setPage(1); }} placeholder="Search name or email" />
          </div>
          {loading ? (
            <LoadingState label="Loading customers…" />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : !data?.users?.length ? (
            <EmptyState title="No customers found" message="Registered customers will appear here." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-[#FBF3F4] text-xs uppercase tracking-wide text-slate-500">
                  <tr><th className="px-5 py-3">Name</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Registered</th><th className="px-5 py-3">Account</th><th className="px-5 py-3 text-right">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.users.map((user) => (
                    <tr key={user.id}>
                      <td className="px-5 py-3 font-semibold text-navy-800">{user.name}</td>
                      <td className="px-5 py-3 text-slate-600">{user.email}</td>
                      <td className="px-5 py-3 text-xs text-slate-500">{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td className="px-5 py-3"><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">Active</span></td>
                      <td className="px-5 py-3 text-right">
                        <button type="button" onClick={() => setViewing(user)} aria-label={`View ${user.name}`} className="rounded p-2 text-navy-800 hover:bg-slate-100"><AdminIcon name="eye" className="h-4 w-4" /></button>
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
      {viewing && (
        <Modal title="Customer details" onClose={() => setViewing(null)}>
          <div className="space-y-3 text-sm">
            <p><span className="font-semibold text-navy-800">Name:</span> {viewing.name}</p>
            <p><span className="font-semibold text-navy-800">Email:</span> {viewing.email}</p>
            <p><span className="font-semibold text-navy-800">Registered:</span> {new Date(viewing.createdAt).toLocaleString()}</p>
            <p><span className="font-semibold text-navy-800">Account status:</span> Active</p>
          </div>
        </Modal>
      )}
    </AdminShell>
  );
}
