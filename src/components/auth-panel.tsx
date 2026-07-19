"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";

type Mode = "login" | "signup";

async function postJson(path: string, payload: Record<string, unknown>) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await response.json()) as { ok?: boolean; error?: string; resetUrl?: string; verificationUrl?: string };
  if (!response.ok || !data.ok) throw new Error(data.error || "Request failed");
  return data;
}

export function AuthPanel({ message }: { message?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<Mode>(searchParams.get("mode") === "signup" ? "signup" : "login");
  const [name, setName] = useState("Alex Morgan");
  const [email, setEmail] = useState("alex@nexora.demo");
  const [password, setPassword] = useState("NexoraDemo123");
  const [forgotEmail, setForgotEmail] = useState("alex@nexora.demo");
  const [status, setStatus] = useState<string | null>(message || null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const passwordScore = useMemo(() => {
    let score = 0;
    if (password.length >= 10) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    return score;
  }, [password]);

  useEffect(() => {
    if (searchParams.get("demo") === "true") {
      void createDemo();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setStatus(null);
    try {
      await postJson(mode === "signup" ? "/api/auth/register" : "/api/auth/login", { name, email, password });
      router.push("/dashboard");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  async function createDemo() {
    setLoading(true);
    setError(null);
    setStatus("Creating a secure demo workspace…");
    try {
      await postJson("/api/auth/demo", {});
      router.push("/dashboard");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Demo creation failed");
    } finally {
      setLoading(false);
    }
  }

  async function forgotPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await postJson("/api/auth/forgot-password", { email: forgotEmail });
      setStatus(data.resetUrl ? `Development reset link: ${data.resetUrl}` : "If an account exists, a reset email has been queued securely.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Reset request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="w-full max-w-6xl overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/[0.055] shadow-[0_40px_160px_rgba(0,0,0,0.45)] backdrop-blur-2xl">
      <div className="grid lg:grid-cols-[0.95fr_1.05fr]">
        <div className="relative hidden min-h-[680px] overflow-hidden bg-[#0D1224] p-9 lg:block">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(59,130,246,0.42),transparent_32%),radial-gradient(circle_at_85%_10%,rgba(6,182,212,0.24),transparent_28%)]" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <Link href="/" className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-500 to-cyan-400 font-semibold shadow-glow">N</span>
              <span>
                <span className="block text-sm font-semibold tracking-[0.3em]">NEXORA AI</span>
                <span className="block text-xs text-white/50">Your Complete AI Workforce</span>
              </span>
            </Link>
            <div>
              <p className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-100">Secure AI Employee OS</p>
              <h1 className="mt-6 text-5xl font-semibold leading-[0.95] tracking-[-0.06em]">Operate your company with intelligent AI employees.</h1>
              <div className="mt-8 grid grid-cols-3 gap-3">
                {[["30d", "secure sessions"], ["20", "employees"], ["13", "integrations"]].map(([value, label]) => (
                  <div key={label} className="rounded-3xl border border-white/10 bg-white/[0.06] p-4">
                    <p className="text-2xl font-semibold">{value}</p>
                    <p className="mt-1 text-xs text-white/45">{label}</p>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-sm leading-6 text-white/45">Authentication includes secure password hashing, HttpOnly sessions, Google OAuth support, email verification tokens, password reset, audit logs, and demo data bootstrap.</p>
          </div>
        </div>

        <div className="p-6 sm:p-9 lg:p-12">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link href="/" className="font-semibold tracking-[0.24em]">NEXORA AI</Link>
          </div>
          <div className="mb-8 inline-flex rounded-full border border-white/10 bg-white/[0.05] p-1">
            <button type="button" onClick={() => setMode("login")} className={`rounded-full px-4 py-2 text-sm transition ${mode === "login" ? "bg-white text-[#050816]" : "text-white/55 hover:text-white"}`}>Login</button>
            <button type="button" onClick={() => setMode("signup")} className={`rounded-full px-4 py-2 text-sm transition ${mode === "signup" ? "bg-white text-[#050816]" : "text-white/55 hover:text-white"}`}>Sign up</button>
          </div>

          <h2 className="text-4xl font-semibold tracking-[-0.05em] md:text-5xl">{mode === "signup" ? "Create your workspace." : "Welcome back."}</h2>
          <p className="mt-4 text-white/55">{mode === "signup" ? "Hire your first complete AI workforce in under a minute." : "Access your command center, AI Employees, knowledge, automations, and billing."}</p>

          {(status || error) && (
            <div className={`mt-6 rounded-2xl border p-4 text-sm ${error ? "border-red-400/30 bg-red-400/10 text-red-100" : "border-cyan-300/30 bg-cyan-300/10 text-cyan-100"}`}>
              {error || status}
            </div>
          )}

          <form onSubmit={submit} className="mt-8 space-y-4">
            {mode === "signup" && (
              <label className="block text-sm text-white/70">
                Full name
                <input value={name} onChange={(event) => setName(event.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-white/25 focus:border-cyan-300/50" placeholder="Alex Morgan" required />
              </label>
            )}
            <label className="block text-sm text-white/70">
              Work email
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-white/25 focus:border-cyan-300/50" placeholder="you@company.com" required />
            </label>
            <label className="block text-sm text-white/70">
              Password
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-white/25 focus:border-cyan-300/50" placeholder="At least 10 characters" required />
            </label>
            <div className="flex gap-2" aria-label="Password strength">
              {Array.from({ length: 4 }).map((_, index) => (
                <span key={index} className={`h-1.5 flex-1 rounded-full ${index < passwordScore ? "bg-gradient-to-r from-blue-500 to-cyan-400" : "bg-white/10"}`} />
              ))}
            </div>
            <button disabled={loading} className="w-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-400 px-5 py-4 text-sm font-semibold text-white shadow-glow transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? "Securing workspace…" : mode === "signup" ? "Create account" : "Login securely"}
            </button>
          </form>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <a href="/api/auth/google/start" className="rounded-full border border-white/10 bg-white/[0.06] px-5 py-3 text-center text-sm font-semibold text-white/80 transition hover:border-white/25 hover:text-white">Continue with Google</a>
            <button type="button" onClick={createDemo} disabled={loading} className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-5 py-3 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-300/15 disabled:opacity-60">Open demo workspace</button>
          </div>

          <form onSubmit={forgotPassword} className="mt-8 rounded-3xl border border-white/10 bg-white/[0.035] p-5">
            <p className="font-semibold">Forgot password?</p>
            <p className="mt-1 text-sm text-white/45">Request a secure reset link. In development, the link is returned here and stored in the email outbox.</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input type="email" value={forgotEmail} onChange={(event) => setForgotEmail(event.target.value)} className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-cyan-300/50" placeholder="you@company.com" />
              <button disabled={loading} className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#050816] disabled:opacity-60">Send reset</button>
            </div>
          </form>

          <div className="mt-6 flex flex-wrap gap-4 text-sm text-white/45">
            <Link href="/auth/verify" className="hover:text-white">Verify email</Link>
            <Link href="/auth/reset" className="hover:text-white">Reset password</Link>
            <Link href="/" className="hover:text-white">Back to landing</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
