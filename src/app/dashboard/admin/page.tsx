import { requireUser } from "@/lib/auth";
import { getAdminSnapshot } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await requireUser();
  const snapshot = await getAdminSnapshot(user);

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-6 shadow-glass backdrop-blur-xl">
        <p className="text-sm uppercase tracking-[0.28em] text-cyan-100/60">Admin Panel</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.06em] md:text-6xl">Govern users, subscriptions, usage, moderation, flags, and audit logs.</h1>
      </section>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[["Users", snapshot.platform.totalUsers], ["Workspaces", snapshot.totals.totalWorkspaces], ["Active AI", snapshot.totals.activeEmployees], ["AI usage", snapshot.platform.totalUsage]].map(([label, value]) => <div key={label} className="rounded-[1.7rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass"><p className="text-sm text-white/45">{label}</p><p className="mt-3 text-4xl font-semibold tracking-[-0.06em]">{Number(value).toLocaleString()}</p></div>)}
      </section>
      <section className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl"><h2 className="text-2xl font-semibold tracking-[-0.04em]">User management</h2><div className="mt-5 space-y-3">{snapshot.users.map((row) => <div key={row.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"><p className="font-medium">{row.name}</p><p className="mt-1 text-sm text-white/45">{row.email} · {row.role} · {row.emailVerified ? "verified" : "pending"}</p></div>)}</div></div>
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl"><h2 className="text-2xl font-semibold tracking-[-0.04em]">Feature flags</h2><div className="mt-5 space-y-3">{snapshot.featureFlags.map((flag) => <div key={flag.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"><div className="flex items-center justify-between gap-4"><p className="font-medium">{flag.key}</p><span className="rounded-full bg-white/[0.06] px-2 py-1 text-xs text-white/45">{flag.enabled ? "enabled" : "disabled"}</span></div><p className="mt-1 text-sm text-white/45">{flag.description}</p></div>)}</div></div>
      </section>
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl"><h2 className="text-2xl font-semibold tracking-[-0.04em]">Audit logs & system monitoring</h2><div className="mt-5 grid gap-3 md:grid-cols-2">{snapshot.auditLogs.map((log) => <div key={log.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"><p className="font-medium">{log.action}</p><p className="mt-1 text-sm text-white/45">{log.severity} · {log.createdAt.toISOString()}</p></div>)}</div></section>
    </div>
  );
}
