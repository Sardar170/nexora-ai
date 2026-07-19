import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getWorkspaceSnapshot } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function EmployeesPage() {
  const user = await requireUser();
  const snapshot = await getWorkspaceSnapshot(user);

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-6 shadow-glass backdrop-blur-xl">
        <p className="text-sm uppercase tracking-[0.28em] text-cyan-100/60">AI Employees</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.06em] md:text-6xl">Hire and operate specialized AI employees.</h1>
        <p className="mt-4 max-w-3xl text-white/58">Each employee includes a professional profile, unique avatar, chat interface, task assignment, progress tracking, memory, file support, voice support, and productivity metrics.</p>
      </section>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {snapshot.employees.map((employee) => (
          <Link key={employee.id} href={`/dashboard/employees/${employee.employeeSlug}`} className="group rounded-[1.8rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl transition hover:-translate-y-1 hover:border-cyan-300/30">
            <div className="flex items-center justify-between">
              <span className="grid h-14 w-14 place-items-center rounded-3xl text-xl font-semibold" style={{ background: `linear-gradient(135deg, ${employee.accent}, rgba(99,102,241,0.66))` }}>{employee.avatar}</span>
              <span className="rounded-full bg-emerald-300/10 px-2 py-1 text-xs text-emerald-100">{employee.status}</span>
            </div>
            <h2 className="mt-5 text-lg font-semibold">{employee.name}</h2>
            <p className="mt-1 text-sm text-cyan-100/55">{employee.title}</p>
            <p className="mt-4 line-clamp-3 text-sm leading-6 text-white/55">{employee.profile}</p>
            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
              <span className="text-sm text-white/45">Productivity</span>
              <span className="text-lg font-semibold">{employee.productivityScore}%</span>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
