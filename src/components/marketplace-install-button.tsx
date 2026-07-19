"use client";

import { useState } from "react";

export function MarketplaceInstallButton({ slug, installed }: { slug: string; installed: boolean }) {
  const [isInstalled, setIsInstalled] = useState(installed);
  const [loading, setLoading] = useState(false);

  async function install() {
    setLoading(true);
    const response = await fetch("/api/marketplace/install", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug }) });
    setLoading(false);
    if (response.ok) setIsInstalled(true);
  }

  return (
    <button disabled={isInstalled || loading} onClick={install} className="mt-5 w-full rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-[#050816] transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/45">
      {isInstalled ? "Installed" : loading ? "Installing…" : "Install"}
    </button>
  );
}
