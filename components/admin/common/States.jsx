export function LoadingState({ label = "Loading…" }) {
  return (
    <div className="flex items-center justify-center gap-3 px-4 py-12 text-sm text-slate-600" role="status">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-maroon-200 border-t-maroon-700" aria-hidden="true" />
      {label}
    </div>
  );
}

export function EmptyState({ title = "Nothing here yet", message = "Add your first record to get started." }) {
  return (
    <div className="px-4 py-14 text-center">
      <p className="text-base font-semibold text-navy-800">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{message}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="m-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p>{message}</p>
        {onRetry && (
          <button type="button" onClick={onRetry} className="font-semibold underline">Retry</button>
        )}
      </div>
    </div>
  );
}

export function StatusBadge({ status }) {
  const value = String(status || "");
  const styles = value === "published" || value === "approved"
    ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
    : value === "draft" || value === "pending"
      ? "bg-amber-50 text-amber-700 ring-amber-200"
      : "bg-slate-100 text-slate-700 ring-slate-200";
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-sem capitalize ring-1 ${styles}`}>
      {value || "—"}
    </span>
  );
}
