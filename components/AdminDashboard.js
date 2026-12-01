"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

const sections = [
  { id: "overview", label: "Overview" },
  { id: "users", label: "Accounts" },
];

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function StatCard({ label, value, note }) {
  return (
    <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-extrabold text-navy-800">{value ?? "—"}</p>
      <p className="mt-2 text-xs text-slate-500">{note}</p>
    </article>
  );
}

export default function AdminDashboard({ admin }) {
  const { logout } = useAuth();
  const router = useRouter();
  const [section, setSection] = useState("overview");
  const [overview, setOverview] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [page, setPage] = useState(1);
  const [accountSearchInput, setAccountSearchInput] = useState("");
  const [accountSearch, setAccountSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    async function loadSection() {
      if (section === "overview") {
        const result = await api("/admin/overview");
        if (active) setOverview(result.overview);
      } else {
        const params = new URLSearchParams({
          page: String(page),
          search: accountSearch,
        });
        const result = await api(`/admin/users?${params.toString()}`);
        if (active) {
          setAccounts(result.users);
          setTotal(result.total);
          setPageSize(result.pageSize);
        }
      }
    }

    loadSection()
      .catch((err) => { if (active) setError(err.message || "Unable to load admin data."); })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [section, page, accountSearch, reloadKey]);

  const handleLogout = async () => {
    try {
      await logout();
      router.push("/");
    } catch (err) {
      setError(err.message || "Unable to log out.");
    }
  };

  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  return (
    <main className="min-h-[70vh] bg-slate-50">
      <header className="bg-navy-900 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-white/65">Ajrak Impex</p>
            <h1 className="mt-1 text-3xl font-extrabold">Admin dashboard</h1>
            <p className="mt-2 text-sm text-white/75">Signed in as {admin.name} · User ID {admin.id}</p>
          </div>
          <div className="flex gap-3">
            <Link href="/" className="rounded-md border border-white/35 px-4 py-2 text-sm font-semibold hover:bg-white/10">View website</Link>
            <button type="button" onClick={handleLogout} className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-navy-800">Log out</button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label="Admin sections" className="flex gap-2 border-b border-slate-200">
          {sections.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={section === item.id}
              onClick={() => { setError(""); setPage(1); setSection(item.id); }}
              className={`border-b-2 px-4 py-3 text-sm font-semibold ${section === item.id ? "border-maroon-700 text-maroon-700" : "border-transparent text-slate-600"}`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {error && (
          <div role="alert" className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <p>{error}</p>
            <button type="button" onClick={() => setReloadKey((value) => value + 1)} className="font-semibold underline">Retry</button>
          </div>
        )}

        {section === "overview" && (
          <section aria-label="Dashboard overview">
            {loading ? <p className="py-8 text-sm text-slate-500">Loading dashboard metrics…</p> : (
              <div className="grid gap-4 sm:grid-cols-2">
                <StatCard label="Customer accounts" value={overview?.users} note="Registered accounts" />
              </div>
            )}
          </section>
        )}

        {section === "users" && (
          <section className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-navy-800">Customer accounts</h2>
                <p className="mt-1 text-sm text-slate-500">Review registered customers.</p>
              </div>
              <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); setPage(1); setAccountSearch(accountSearchInput.trim()); }}>
                <label className="sr-only" htmlFor="account-search">Search customer accounts</label>
                <input id="account-search" value={accountSearchInput} maxLength={100} onChange={(event) => setAccountSearchInput(event.target.value)} placeholder="Search name or email" className="rounded-md border border-slate-300 px-3 py-2 text-sm sm:w-64" />
                <button type="submit" className="rounded-md bg-maroon-700 px-4 py-2 text-sm font-semibold text-white">Search</button>
              </form>
            </div>

            {loading ? <p className="p-6 text-sm text-slate-500">Loading accounts…</p> : accounts.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Customer</th>
                      <th className="px-5 py-3">Joined</th>
                      <th className="px-5 py-3">Account ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {accounts.map((account) => (
                      <tr key={account.id} className="text-slate-700">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-navy-800">{account.name}</p>
                          <a href={`mailto:${account.email}`} className="mt-1 inline-block text-xs text-maroon-700 underline">{account.email}</a>
                        </td>
                        <td className="px-5 py-4">{formatDate(account.createdAt)}</td>
                        <td className="px-5 py-4 font-mono text-xs">{account.id}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="p-8 text-center text-sm text-slate-500">No accounts found.</p>}

            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4 text-sm">
              <p className="text-slate-500">{total} accounts</p>
              <div className="flex gap-2">
                <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-md border px-3 py-1.5 disabled:opacity-40">Previous</button>
                <button type="button" disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)} className="rounded-md border px-3 py-1.5 disabled:opacity-40">Next</button>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
