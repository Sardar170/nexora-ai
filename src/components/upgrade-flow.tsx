"use client";

import { useState } from "react";

export function UpgradeFlow({ plan }: { plan: string }) {
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function upgrade(nextPlan: string) {
    setLoading(true);
    setStatus(null);
    const response = await fetch("/api/billing/upgrade", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan: nextPlan }) });
    const data = (await response.json()) as { ok?: boolean; checkoutUrl?: string; message?: string; error?: string };
    setLoading(false);
    if (!response.ok || !data.ok) {
      setStatus(data.error || "Upgrade failed");
      return;
    }
    setStatus(data.checkoutUrl ? `Checkout session ready: ${data.checkoutUrl}` : data.message || "Billing plan updated.");
  }

  return (
    <div className="rounded-[2rem] border border-cyan-300/20 bg-cyan-300/[0.07] p-5 shadow-glow">
      <p className="text-sm uppercase tracking-[0.22em] text-cyan-100/70">Current plan</p>
      <h2 className="mt-2 text-3xl font-semibold capitalize tracking-[-0.05em]">{plan}</h2>
      <p className="mt-3 text-sm leading-6 text-white/58">Upgrade flow supports Stripe Checkout via environment configuration. Without Stripe keys, it records a secure billing intent for operations review.</p>
      {status && <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.06] p-3 text-sm text-white/70">{status}</div>}
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {['pro', 'business', 'enterprise'].map((nextPlan) => (
          <button key={nextPlan} disabled={loading} onClick={() => void upgrade(nextPlan)} className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold capitalize text-[#050816] disabled:opacity-60">Upgrade to {nextPlan}</button>
        ))}
      </div>
    </div>
  );
}
