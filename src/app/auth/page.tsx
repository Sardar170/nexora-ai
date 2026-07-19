import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthPanel } from "@/components/auth-panel";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

function messageFromParam(message?: string) {
  if (message === "google-not-configured") return "Google login is ready, but GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI must be configured first.";
  if (message === "google-error") return "Google authentication failed. Please try again or use email login.";
  return undefined;
}

export default async function AuthPage({ searchParams }: { searchParams: Promise<{ message?: string }> }) {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");
  const params = await searchParams;

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#050816] px-4 py-10 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(59,130,246,0.28),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(6,182,212,0.18),transparent_28%)]" />
      <Suspense fallback={<div className="rounded-3xl border border-white/10 bg-white/[0.05] p-8">Loading secure authentication…</div>}>
        <AuthPanel message={messageFromParam(params.message)} />
      </Suspense>
    </main>
  );
}
