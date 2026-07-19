import { MarketplaceInstallButton } from "@/components/marketplace-install-button";
import { requireUser } from "@/lib/auth";
import { getMarketplaceSnapshot } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function MarketplacePage() {
  const user = await requireUser();
  const snapshot = await getMarketplaceSnapshot(user);

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-6 shadow-glass backdrop-blur-xl">
        <p className="text-sm uppercase tracking-[0.28em] text-cyan-100/60">Marketplace</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.06em] md:text-6xl">Install employees, templates, workflows, prompts, and automation packs.</h1>
      </section>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {snapshot.items.map((item) => (
          <article key={item.id} className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl">
            <div className="flex items-start justify-between gap-4">
              <span className="rounded-full bg-cyan-300/10 px-3 py-1 text-xs uppercase tracking-[0.16em] text-cyan-100">{item.type.replaceAll("_", " ")}</span>
              <span className="text-sm text-white/45">★ {item.rating / 10}</span>
            </div>
            <h2 className="mt-5 text-2xl font-semibold tracking-[-0.04em]">{item.name}</h2>
            <p className="mt-3 min-h-24 text-sm leading-6 text-white/55">{item.description}</p>
            <div className="mt-5 grid grid-cols-2 gap-3 text-sm"><div className="rounded-2xl bg-white/[0.05] p-3"><p className="font-semibold">{item.installs.toLocaleString()}</p><p className="text-white/40">installs</p></div><div className="rounded-2xl bg-white/[0.05] p-3"><p className="font-semibold">{item.price}</p><p className="text-white/40">price</p></div></div>
            <MarketplaceInstallButton slug={item.slug} installed={snapshot.installedIds.has(item.id)} />
          </article>
        ))}
      </section>
    </div>
  );
}
