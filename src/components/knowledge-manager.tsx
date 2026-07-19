"use client";

import { FormEvent, useState } from "react";
import { knowledgeTypeFromSource, titleFromFilename } from "@/lib/validators";

type Item = { id: string; title: string; type: string; source: string; summary: string; createdAt: string };

export function KnowledgeManager({ initialItems }: { initialItems: Item[] }) {
  const [items, setItems] = useState(initialItems);
  const [url, setUrl] = useState("https://nexora.ai/docs/security");
  const [faq, setFaq] = useState("What does NEXORA AI do?\nNEXORA AI lets businesses hire specialized AI Employees with memory, tasks, knowledge, and integrations.");
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function ingest(payload: Record<string, unknown>) {
    setLoading(true);
    setStatus(null);
    const response = await fetch("/api/knowledge", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = (await response.json()) as { ok?: boolean; item?: Item; error?: string };
    setLoading(false);
    if (!response.ok || !data.ok || !data.item) {
      setStatus(data.error || "Knowledge ingestion failed");
      return;
    }
    setItems((current) => [data.item as Item, ...current]);
    setStatus("Knowledge indexed and available to AI Employees.");
  }

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    for (const file of Array.from(files)) {
      const text = await file.text().catch(() => "");
      await ingest({
        type: knowledgeTypeFromSource(file.name),
        title: titleFromFilename(file.name),
        source: file.name,
        content: text.slice(0, 120000) || `Binary document uploaded: ${file.name}. Metadata is indexed; connect a document extraction provider for full OCR if required.`,
        metadata: { fileName: file.name, fileType: file.type, size: file.size },
      });
    }
  }

  async function submitUrl(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await ingest({ type: "url", title: url.replace(/^https?:\/\//, "").slice(0, 80), source: url, content: `Website URL submitted for AI workforce context: ${url}`, metadata: { ingestion: "url" } });
  }

  async function submitFaq(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await ingest({ type: "faq", title: "Workspace FAQ", source: "manual-faq", content: faq, metadata: { ingestion: "faq" } });
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[0.92fr_1.08fr]">
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl">
        <h2 className="text-2xl font-semibold tracking-[-0.04em]">Upload knowledge</h2>
        <p className="mt-2 text-sm leading-6 text-white/50">PDF, DOCX, TXT, CSV, website URLs, and FAQs are indexed into workspace context for every AI Employee conversation.</p>
        {status && <div className="mt-4 rounded-2xl border border-cyan-300/25 bg-cyan-300/10 p-3 text-sm text-cyan-100">{status}</div>}
        <label className="mt-5 grid cursor-pointer place-items-center rounded-[1.5rem] border border-dashed border-cyan-300/25 bg-cyan-300/[0.06] p-8 text-center transition hover:bg-cyan-300/[0.1]">
          <span className="text-lg font-semibold">Drop or choose documents</span>
          <span className="mt-2 text-sm text-white/45">.pdf, .docx, .txt, .csv</span>
          <input type="file" multiple accept=".pdf,.doc,.docx,.txt,.csv,.md" className="hidden" onChange={(event) => void handleFiles(event.target.files)} />
        </label>
        <form onSubmit={submitUrl} className="mt-5 rounded-3xl border border-white/10 bg-white/[0.035] p-4">
          <p className="font-semibold">Website URL</p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input value={url} onChange={(event) => setUrl(event.target.value)} className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-cyan-300/45" placeholder="https://example.com/docs" />
            <button disabled={loading} className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#050816] disabled:opacity-60">Index URL</button>
          </div>
        </form>
        <form onSubmit={submitFaq} className="mt-5 rounded-3xl border border-white/10 bg-white/[0.035] p-4">
          <p className="font-semibold">FAQ</p>
          <textarea value={faq} onChange={(event) => setFaq(event.target.value)} className="mt-3 min-h-32 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-cyan-300/45" />
          <button disabled={loading} className="mt-3 rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-400 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">Index FAQ</button>
        </form>
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.04em]">Knowledge base</h2>
            <p className="mt-1 text-sm text-white/45">{items.length} indexed sources</p>
          </div>
          <span className="rounded-full bg-emerald-300/10 px-3 py-1 text-sm text-emerald-100">Live context</span>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {items.map((item) => (
            <article key={item.id} className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 transition hover:border-cyan-300/25">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{item.title}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.18em] text-white/35">{item.type} · {item.source}</p>
                </div>
                <span className="rounded-full bg-white/[0.06] px-2 py-1 text-xs text-white/45">indexed</span>
              </div>
              <p className="mt-4 line-clamp-3 text-sm leading-6 text-white/55">{item.summary || "Source available to AI Employees."}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
