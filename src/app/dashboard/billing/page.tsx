import { UpgradeFlow } from "@/components/upgrade-flow";
import { pricingPlans } from "@/lib/catalog";
import { requireUser } from "@/lib/auth";
import { getWorkspaceSnapshot } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function BillingPage() {
  const user = await requireUser();
  const snapshot = await getWorkspaceSnapshot(user);
  const subscription = snapshot.subscription;
  const plan = subscription?.plan || snapshot.workspace.plan;
  const creditsUsed = subscription?.aiCreditsUsed ?? 0;
  const creditsLimit = subscription?.aiCreditsLimit ?? 1;

  return (
    <div className="space-y-6">
      <section className="grid gap-5 xl:grid-cols-[0.92fr_1.08fr]">
        <UpgradeFlow plan={plan} />
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl">
          <p className="text-sm uppercase tracking-[0.22em] text-white/40">Billing dashboard</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.06em]">Usage and subscription controls.</h1>
          <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.04] p-5">
            <div className="flex justify-between text-sm"><span>AI credits used</span><span>{creditsUsed.toLocaleString()} / {creditsLimit.toLocaleString()}</span></div>
            <div className="mt-3 h-2 rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" style={{ width: `${Math.min(100, Math.round((creditsUsed / creditsLimit) * 100))}%` }} /></div>
          </div>
        </div>
      </section>
      <section className="grid gap-4 lg:grid-cols-4">
        {pricingPlans.map((item) => <article key={item.plan} className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl"><p className="text-lg font-semibold">{item.plan}</p><p className="mt-4 text-4xl font-semibold tracking-[-0.06em]">{item.price}</p><p className="mt-2 text-sm text-white/45">{item.cadence}</p><ul className="mt-5 space-y-2 text-sm text-white/62">{item.features.map((feature) => <li key={feature}>✓ {feature}</li>)}</ul></article>)}
      </section>
    </div>
  );
}
