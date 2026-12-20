"use client";

import { useState } from "react";
import AdminIcon from "@/components/admin/icons";

export default function SearchBar({ value, onSearch, placeholder = "Search…", children }) {
  const [input, setInput] = useState(value || "");

  function submit(event) {
    event.preventDefault();
    onSearch(input.trim());
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-center gap-2">
      <div className="relative">
        <AdminIcon name="search" className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          value={input}
          maxLength={100}
          onChange={(event) => setInput(event.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-maroon-700 sm:w-64"
        />
      </div>
      <button type="submit" className="rounded-md bg-navy-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-navy-900">
        Search
      </button>
      {children}
    </form>
  );
}
