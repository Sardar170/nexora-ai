import { requireUser } from "@/lib/auth";
import { getWorkspaceSnapshot } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await requireUser();
  const snapshot = await getWorkspaceSnapshot(user);
  const sections = [
    ["Profile", "Name, avatar, role, locale, and personal workspace identity."],
    ["Security", "Password, sessions, email verification, Google login, and audit visibility."],
    ["Billing", "Plan, usage, invoices, AI credits, and upgrade workflows."],
    ["API Keys", "Create hashed API keys for internal NEXORA integrations."],
    ["Notifications", "Activity alerts, billing notices, and automation failure alerts."],
    ["Language", "Workspace language, timezone, and enterprise localization."],
    ["Theme", "Dark by default with optional light mode and reduced-motion support."],
    ["Team permissions", "Owner, admin, member, and viewer permissions for shared workspaces."],
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-6 shadow-glass backdrop-blur-xl">
        <p className="text-sm uppercase tracking-[0.28em] text-cyan-100/60">Settings</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.06em] md:text-6xl">Configure profile, security, billing, API keys, notifications, language, theme, and permissions.</h1>
      </section>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {sections.map(([title, body]) => <article key={title} className="rounded-[1.8rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl"><h2 className="text-lg font-semibold">{title}</h2><p className="mt-3 text-sm leading-6 text-white/50">{body}</p></article>)}
      </section>
      <section className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl"><h2 className="text-2xl font-semibold tracking-[-0.04em]">Profile</h2><div className="mt-5 space-y-3 text-sm text-white/60"><p>Name: {user.name}</p><p>Email: {user.email}</p><p>Role: {user.role}</p><p>Email verified: {user.emailVerified ? "Yes" : "No"}</p></div></div>
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl"><h2 className="text-2xl font-semibold tracking-[-0.04em]">Workspace permissions</h2><p className="mt-4 text-sm leading-6 text-white/55">{snapshot.workspace.name} is configured on the {snapshot.workspace.plan} plan with shared projects, AI Employees, knowledge, marketplace packs, audit logs, and team permission layers.</p><div className="mt-5 grid gap-3 sm:grid-cols-3">{["Owner", "Admin", "Member"].map((role) => <div key={role} className="rounded-2xl bg-white/[0.05] p-4"><p className="font-semibold">{role}</p><p className="mt-1 text-xs text-white/40">Permission set</p></div>)}</div></div>
      </section>
    </div>
  );
}
