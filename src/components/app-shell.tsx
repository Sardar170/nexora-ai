import Link from "next/link";
import { ReactNode } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { SearchCommand } from "@/components/search-command";

const navItems = [
  ["Dashboard", "/dashboard", "⌘"],
  ["AI Employees", "/dashboard/employees", "◈"],
  ["Workspace", "/dashboard/workspace", "▦"],
  ["Knowledge", "/dashboard/knowledge", "◌"],
  ["Automations", "/dashboard/automations", "✣"],
  ["Marketplace", "/dashboard/marketplace", "◆"],
  ["Billing", "/dashboard/billing", "◍"],
  ["Admin", "/dashboard/admin", "⬢"],
  ["Settings", "/dashboard/settings", "⚙"],
] as const;

export function AppShell({
  children,
  user,
  workspace,
}: {
  children: ReactNode;
  user: { name: string; email: string; role: string; emailVerified: boolean };
  workspace: { name: string; slug: string; plan: string };
}) {
  return (
    <div className="min-h-screen bg-[#050816] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_0%_0%,rgba(59,130,246,0.22),transparent_30%),radial-gradient(circle_at_100%_0%,rgba(6,182,212,0.13),transparent_25%)]" />
      <aside className="fixed bottom-0 left-0 top-0 z-40 hidden w-72 border-r border-white/10 bg-[#080C1A]/82 p-4 backdrop-blur-2xl lg:block">
        <Link href="/dashboard" className="flex items-center gap-3 rounded-3xl border border-white/10 bg-white/[0.05] p-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-500 to-cyan-400 font-semibold shadow-glow">N</span>
          <span>
            <span className="block text-sm font-semibold tracking-[0.28em]">NEXORA AI</span>
            <span className="block text-xs text-white/45">AI Workforce OS</span>
          </span>
        </Link>
        <div className="mt-5 rounded-3xl border border-white/10 bg-white/[0.04] p-4">
          <p className="text-xs uppercase tracking-[0.24em] text-white/35">Workspace</p>
          <div className="mt-3 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 text-sm font-semibold">{workspace.name.slice(0, 1)}</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{workspace.name}</p>
              <p className="text-xs capitalize text-cyan-100/55">{workspace.plan} plan · {workspace.slug}</p>
            </div>
          </div>
        </div>
        <nav className="mt-5 space-y-1" aria-label="Dashboard navigation">
          {navItems.map(([label, href, icon]) => (
            <Link key={href} href={href} className="group flex items-center gap-3 rounded-2xl px-3 py-3 text-sm text-white/58 transition hover:bg-white/[0.06] hover:text-white">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/[0.05] text-white/55 transition group-hover:bg-cyan-300/10 group-hover:text-cyan-100">{icon}</span>
              {label}
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-4 left-4 right-4 rounded-3xl border border-white/10 bg-white/[0.04] p-4">
          <p className="text-sm font-semibold">{user.name}</p>
          <p className="mt-1 truncate text-xs text-white/45">{user.email}</p>
          {!user.emailVerified && <p className="mt-3 rounded-full bg-amber-300/10 px-3 py-1 text-xs text-amber-100">Email verification pending</p>}
        </div>
      </aside>

      <div className="relative z-10 lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#050816]/72 backdrop-blur-2xl">
          <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 lg:hidden">
              <Link href="/dashboard" className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-500 to-cyan-400 font-semibold">N</Link>
            </div>
            <SearchCommand />
            <div className="ml-auto flex items-center gap-3">
              <ThemeToggle />
              <form action="/api/auth/logout" method="post">
                <button className="rounded-full border border-white/10 bg-white/[0.055] px-4 py-2 text-sm text-white/62 transition hover:border-white/25 hover:text-white">Logout</button>
              </form>
            </div>
          </div>
          <nav className="flex gap-2 overflow-x-auto border-t border-white/10 px-4 py-2 lg:hidden" aria-label="Mobile dashboard navigation">
            {navItems.map(([label, href]) => (
              <Link key={href} href={href} className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-white/60">{label}</Link>
            ))}
          </nav>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
