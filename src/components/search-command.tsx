"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Result = { title: string; subtitle: string; href: string; type: string };

export function SearchCommand() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal });
      if (response.ok) {
        const data = (await response.json()) as { results: Result[] };
        setResults(data.results);
      }
    }, 180);
    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [query]);

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen(true)} className="hidden min-w-72 items-center justify-between rounded-full border border-white/10 bg-white/[0.055] px-4 py-2.5 text-left text-sm text-white/45 transition hover:border-white/20 hover:text-white/70 xl:flex">
        <span>Search employees, tasks, knowledge…</span>
        <kbd className="rounded-lg border border-white/10 bg-black/20 px-2 py-1 text-[10px] text-white/40">⌘K</kbd>
      </button>
      <button type="button" onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.055] text-white/65 xl:hidden" aria-label="Open search">⌕</button>
      {open && (
        <div className="fixed inset-0 z-[80] bg-black/55 p-4 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && setOpen(false)}>
          <div className="mx-auto mt-20 max-w-2xl overflow-hidden rounded-[2rem] border border-white/10 bg-[#0D1224]/95 shadow-[0_30px_120px_rgba(0,0,0,0.6)] backdrop-blur-2xl">
            <div className="border-b border-white/10 p-4">
              <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} className="w-full bg-transparent text-lg text-white outline-none placeholder:text-white/30" placeholder="Search NEXORA…" />
            </div>
            <div className="max-h-96 overflow-y-auto p-3">
              {results.length === 0 ? (
                <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-8 text-center text-white/45">Type to search across your AI workforce, tasks, knowledge, marketplace, and settings.</div>
              ) : (
                <div className="space-y-2">
                  {results.map((result) => (
                    <Link key={`${result.type}-${result.href}-${result.title}`} href={result.href} onClick={() => setOpen(false)} className="block rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition hover:border-cyan-300/30 hover:bg-cyan-300/10">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-semibold text-white">{result.title}</p>
                          <p className="mt-1 text-sm text-white/45">{result.subtitle}</p>
                        </div>
                        <span className="rounded-full bg-white/[0.06] px-2 py-1 text-xs text-white/45">{result.type}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
