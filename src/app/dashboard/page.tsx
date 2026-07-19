import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getWorkspaceSnapshot } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  const snapshot = await getWorkspaceSnapshot(user);
  const completed = snapshot.tasks.filter((task) => task.status === "completed").length;
  const avgProductivity = Math.round(snapshot.employees.reduce((sum, employee) => sum + employee.productivityScore, 0) / Math.max(snapshot.employees.length, 1));
  const connected = snapshot.integrations.filter((integration) => integration.status === "connected").length;

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[2.2rem] border border-white/10 bg-white/[0.045] p-6 shadow-glass backdrop-blur-xl lg:p-8">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-100/60">Welcome section</p>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-[-0.06em] md:text-6xl">Good to see you, {user.name.split(" ")[0]}. Your AI workforce is online.</h1>
            <p className="mt-5 max-w-2xl text-white/58">Monitor activity, delegate work, search knowledge, connect integrations, and manage your autonomous team from one command center.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/dashboard/employees" className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#050816]">Hire / manage employees</Link>
              <Link href="/dashboard/knowledge" className="rounded-full border border-white/10 bg-white/[0.055] px-5 py-3 text-sm font-semibold text-white/72">Upload knowledge</Link>
            </div>
          </div>
          <div className="rounded-[1.8rem] border border-cyan-300/20 bg-cyan-300/[0.08] p-5">
            <p className="text-sm uppercase tracking-[0.22em] text-cyan-100/60">AI Activity Overview</p>
            <div className="mt-5 space-y-4">
              {snapshot.notifications.slice(0, 3).map((notification) => (
                <div key={notification.id} className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                  <p className="font-medium">{notification.title}</p>
                  <p className="mt-1 text-sm text-white/45">{notification.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["AI Employees", snapshot.employees.length, "active workforce"],
          ["Avg productivity", `${avgProductivity}%`, "performance metrics"],
          ["Tasks completed", completed, "tracked execution"],
          ["Integrations", `${connected}/${snapshot.integrations.length}`, "connected tools"],
        ].map(([label, value, caption]) => (
          <div key={label} className="rounded-[1.7rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl">
            <p className="text-sm text-white/45">{label}</p>
            <p className="mt-3 text-4xl font-semibold tracking-[-0.06em]">{value}</p>
            <p className="mt-2 text-xs uppercase tracking-[0.18em] text-cyan-100/45">{caption}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold tracking-[-0.04em]">Analytics</h2>
            <span className="rounded-full bg-emerald-300/10 px-3 py-1 text-sm text-emerald-100">Live</span>
          </div>
          <div className="mt-6 flex h-72 items-end gap-3 rounded-3xl border border-white/10 bg-black/20 p-4">
            {[56, 72, 64, 88, 79, 94, 84, 97, 91, 99, 93, 98].map((value, index) => (
              <div key={index} className="flex flex-1 flex-col items-center gap-2">
                <div className="w-full rounded-t-2xl bg-gradient-to-t from-blue-500 to-cyan-300 shadow-glow" style={{ height: `${value}%` }} />
                <span className="text-[10px] text-white/35">{index + 1}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl">
          <h2 className="text-2xl font-semibold tracking-[-0.04em]">Task overview</h2>
          <div className="mt-5 space-y-3">
            {snapshot.tasks.slice(0, 6).map((task) => (
              <div key={task.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{task.title}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.18em] text-white/35">{task.employeeSlug} · {task.status}</p>
                  </div>
                  <span className="text-sm text-cyan-100">{task.progress}%</span>
                </div>
                <div className="mt-3 h-2 rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" style={{ width: `${task.progress}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-3">
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl xl:col-span-2">
          <h2 className="text-2xl font-semibold tracking-[-0.04em]">Recent activity</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {snapshot.automations.map((automation) => (
              <div key={automation.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="font-medium">{automation.name}</p>
                <p className="mt-1 text-sm text-white/45">{automation.runCount} runs · {automation.successRate}% success</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl">
          <h2 className="text-2xl font-semibold tracking-[-0.04em]">Quick actions</h2>
          <div className="mt-5 grid gap-3">
            {[["Chat with AI CEO", "/dashboard/employees/ai-ceo"], ["Create knowledge", "/dashboard/knowledge"], ["Install workflow", "/dashboard/marketplace"], ["View billing", "/dashboard/billing"]].map(([label, href]) => (
              <Link key={href} href={href} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm font-semibold text-white/72 transition hover:border-cyan-300/30 hover:text-white">{label}</Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
