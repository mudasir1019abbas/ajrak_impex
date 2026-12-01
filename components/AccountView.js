"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { accountService } from "@/lib/authService";
import { Button } from "@/components/UI";

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(new Date(value));
}

export default function AccountView() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const retryDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setDashboard(await accountService.summary());
    } catch (err) {
      if (err.status === 401) router.replace("/login?from=%2Faccount");
      else setError(err.message || "Unable to load your account.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    accountService.summary()
      .then((data) => { if (active) setDashboard(data); })
      .catch((err) => {
        if (!active) return;
        if (err.status === 401) router.replace("/login?from=%2Faccount");
        else setError(err.message || "Unable to load your account.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [router]);

  const profile = dashboard?.profile;
  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <main className="min-h-[70vh] bg-slate-50">
      <section className="bg-navy-900 px-4 py-10 text-white sm:px-6 sm:py-14 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-xl font-bold">
              {initials(profile?.name || user?.name || "Customer")}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-white/65">Your Ajrak Impex account</p>
              <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{profile?.name ? `Welcome, ${profile.name}` : "Welcome"}</h1>
            </div>
          </div>
          <button onClick={handleLogout} className="rounded-md border border-white/35 px-5 py-2.5 text-sm font-semibold transition hover:bg-white/10">
            Log out
          </button>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        {error && (
          <div role="alert" className="mb-6 flex items-center justify-between rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-800">
            <p>{error}</p>
            <button type="button" onClick={retryDashboard} className="font-semibold underline">Try again</button>
          </div>
        )}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-navy-800">Account details</h2>
          {loading ? (
            <p className="mt-5 text-sm text-slate-500">Loading profile…</p>
          ) : profile ? (
            <dl className="mt-6 grid gap-6 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Name</dt>
                <dd className="mt-1 font-semibold text-navy-800">{profile.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Email</dt>
                <dd className="mt-1 break-all font-semibold text-navy-800">{profile.email}</dd>
              </div>
              {profile.joinedAt && (
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Member since</dt>
                  <dd className="mt-1 font-semibold text-navy-800">{formatDate(profile.joinedAt)}</dd>
                </div>
              )}
            </dl>
          ) : null}
          <Button href="/contact" className="mt-8">Contact details</Button>
        </section>
      </div>
    </main>
  );
}
