"use client";

import { useCallback, useEffect, useState } from "react";

export function useCmsList(url, depsKey = "") {
  const [state, setState] = useState({ data: null, loading: true, error: "" });

  const load = useCallback(async () => {
    try {
      const response = await fetch(url, { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Unable to load data.");
      setState({ data: payload, loading: false, error: "" });
    } catch (err) {
      setState((current) => ({ ...current, loading: false, error: err.message || "Unable to load data." }));
    }
  }, [url]);

  useEffect(() => {
    load();
  }, [load, depsKey]);

  return { data: state.data, loading: state.loading, error: state.error, reload: load, setData: (data) => setState((current) => ({ ...current, data })) };
}

export async function cmsRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    cache: "no-store",
    headers: {
      ...(options.body && !(options.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || "Request failed.");
  return payload;
}
