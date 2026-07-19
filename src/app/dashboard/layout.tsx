import { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { requireUser } from "@/lib/auth";
import { bootstrapWorkspaceForUser } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const workspace = await bootstrapWorkspaceForUser(user);
  return (
    <AppShell
      user={{ name: user.name, email: user.email, role: user.role, emailVerified: user.emailVerified }}
      workspace={{ name: workspace.name, slug: workspace.slug, plan: workspace.plan }}
    >
      {children}
    </AppShell>
  );
}
