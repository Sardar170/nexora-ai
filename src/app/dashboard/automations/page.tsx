import { requireUser } from "@/lib/auth";
import { getWorkspaceSnapshot } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function AutomationsPage() {
  const user = await requireUser();
  const snapshot = await getWorkspaceSnapshot(user);

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-6 shadow-glass backdrop-blur-xl">
        <p className="text-sm uppercase tracking-[0.28em] text-cyan-100/60">Automations</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.06em] md:text-6xl">Connect tools and automate repeatable work.</h1>
        <p className="mt-4 max-w-3xl text-white/58">Gmail, Google Drive, Google Calendar, Slack, Discord, Telegram, WhatsApp, WordPress, Shopify, Stripe, GitHub, Notion, and n8n are modeled for secure integration workflows.</p>
      </section>
      <section className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl">
          <h2 className="text-2xl font-semibold tracking-[-0.04em]">Automation runs</h2>
          <div className="mt-5 space-y-3">
            {snapshot.automations.map((automation) => (
              <article key={automation.id} className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                <div className="flex items-start justify-between gap-3"><h3 className="font-semibold">{automation.name}</h3><span className="rounded-full bg-emerald-300/10 px-2 py-1 text-xs text-emerald-100">{automation.status}</span></div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm"><div className="rounded-2xl bg-white/[0.05] p-3"><p className="text-2xl font-semibold">{automation.runCount}</p><p className="text-white/40">runs</p></div><div className="rounded-2xl bg-white/[0.05] p-3"><p className="text-2xl font-semibold">{automation.successRate}%</p><p className="text-white/40">success</p></div></div>
              </article>
            ))}
          </div>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl">
          <h2 className="text-2xl font-semibold tracking-[-0.04em]">Integration catalog</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {snapshot.integrations.map((integration) => (
              <article key={integration.id} className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 transition hover:border-cyan-300/25">
                <div className="flex items-center justify-between gap-3">
                  <div><p className="font-semibold">{integration.name}</p><p className="mt-1 text-sm text-white/45">{integration.category}</p></div>
                  <span className="rounded-full bg-white/[0.06] px-2 py-1 text-xs text-white/50">{integration.status}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
