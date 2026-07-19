"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export function TokenActionPanel({ mode }: { mode: "verify" | "reset" }) {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("NexoraReset123");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setStatus(null);
    const path = mode === "verify" ? "/api/auth/verify-email/confirm" : "/api/auth/reset-password";
    const body = mode === "verify" ? { token, email } : { token, password };
    const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = (await response.json()) as { ok?: boolean; error?: string };
    setLoading(false);
    if (!response.ok || !data.ok) {
      setError(data.error || "Token action failed");
      return;
    }
    setStatus(mode === "verify" ? "Email verified. You can return to your dashboard." : "Password reset. You can login securely now.");
  }

  async function requestVerification() {
    setLoading(true);
    setError(null);
    const response = await fetch("/api/auth/verify-email/request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    const data = (await response.json()) as { ok?: boolean; error?: string; verificationUrl?: string };
    setLoading(false);
    if (!response.ok || !data.ok) setError(data.error || "Could not request verification");
    else setStatus(data.verificationUrl ? `Development verification link: ${data.verificationUrl}` : "Verification email queued.");
  }

  return (
    <section className="w-full max-w-xl rounded-[2rem] border border-white/10 bg-white/[0.055] p-6 shadow-glass backdrop-blur-2xl sm:p-8">
      <Link href="/" className="text-sm font-semibold tracking-[0.28em] text-white/70">NEXORA AI</Link>
      <h1 className="mt-8 text-4xl font-semibold tracking-[-0.05em]">{mode === "verify" ? "Verify email" : "Reset password"}</h1>
      <p className="mt-3 text-white/55">{mode === "verify" ? "Paste your secure email verification token or request a fresh one." : "Paste your reset token and choose a new strong password."}</p>
      {(status || error) && <div className={`mt-5 rounded-2xl border p-4 text-sm ${error ? "border-red-400/30 bg-red-400/10 text-red-100" : "border-cyan-300/30 bg-cyan-300/10 text-cyan-100"}`}>{error || status}</div>}
      <form onSubmit={submit} className="mt-7 space-y-4">
        {mode === "verify" && (
          <label className="block text-sm text-white/70">
            Email
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-cyan-300/50" placeholder="you@company.com" />
          </label>
        )}
        <label className="block text-sm text-white/70">
          Token
          <input value={token} onChange={(event) => setToken(event.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-cyan-300/50" placeholder="Paste secure token" required />
        </label>
        {mode === "reset" && (
          <label className="block text-sm text-white/70">
            New password
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-cyan-300/50" required />
          </label>
        )}
        <button disabled={loading} className="w-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-400 px-5 py-4 text-sm font-semibold text-white shadow-glow disabled:opacity-60">{loading ? "Processing…" : mode === "verify" ? "Verify email" : "Reset password"}</button>
      </form>
      {mode === "verify" && <button type="button" onClick={requestVerification} className="mt-4 w-full rounded-full border border-white/10 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-white/75 hover:text-white">Request verification token</button>}
      <Link href="/auth" className="mt-6 inline-flex text-sm text-white/45 hover:text-white">Back to authentication</Link>
    </section>
  );
}
