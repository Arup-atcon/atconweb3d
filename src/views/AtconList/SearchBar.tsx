"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * URL-driven search input. Debounces 200ms, then pushes `?search=` to the
 * current path. Pressing Enter commits immediately. Esc clears.
 */
export default function SearchBar({ placeholder = "Search by title…" }: { placeholder?: string }) {
  const router = useRouter();
  const sp = useSearchParams();
  const initial = sp.get("search") ?? "";
  const [value, setValue] = useState(initial);
  const timer = useRef<number | null>(null);

  // If the URL changes from elsewhere (e.g. status pill nav), sync the input.
  useEffect(() => { setValue(initial); }, [initial]);

  const commit = (next: string) => {
    const params = new URLSearchParams(Array.from(sp.entries()));
    if (next) params.set("search", next);
    else params.delete("search");
    params.delete("page"); // reset to page 1 on new query
    router.push(`?${params.toString()}`);
  };

  return (
    <div className="atcon-list__search">
      <svg
        className="atcon-list__search-icon"
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
      <input
        type="search"
        value={value}
        placeholder={placeholder}
        onChange={(e) => {
          const next = e.target.value;
          setValue(next);
          if (timer.current) window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => commit(next), 200);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            if (timer.current) window.clearTimeout(timer.current);
            commit(value);
          } else if (e.key === "Escape") {
            setValue("");
            commit("");
          }
        }}
        aria-label="Search insights"
      />
      {value ? (
        <button
          type="button"
          className="atcon-list__search-clear"
          onClick={() => { setValue(""); commit(""); }}
          aria-label="Clear search"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      ) : (
        <kbd className="atcon-list__search-kbd">/</kbd>
      )}
    </div>
  );
}
