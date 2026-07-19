import { getMarketplaceSnapshot, getWorkspaceSnapshot } from "@/lib/workspace";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await requireUser();
  const q = new URL(request.url).searchParams.get("q")?.toLowerCase().trim() || "";
  if (!q) return Response.json({ ok: true, results: [] });
  const snapshot = await getWorkspaceSnapshot(user);
  const marketplace = await getMarketplaceSnapshot(user);
  const results = [
    ...snapshot.employees.map((employee) => ({ title: employee.name, subtitle: employee.title, href: `/dashboard/employees/${employee.employeeSlug}`, type: "employee" })),
    ...snapshot.tasks.map((task) => ({ title: task.title, subtitle: `${task.employeeSlug} · ${task.status}`, href: `/dashboard/employees/${task.employeeSlug}`, type: "task" })),
    ...snapshot.knowledge.map((item) => ({ title: item.title, subtitle: `${item.type} · ${item.summary}`, href: "/dashboard/knowledge", type: "knowledge" })),
    ...snapshot.integrations.map((integration) => ({ title: integration.name, subtitle: `${integration.category} · ${integration.status}`, href: "/dashboard/automations", type: "integration" })),
    ...marketplace.items.map((item) => ({ title: item.name, subtitle: item.description, href: "/dashboard/marketplace", type: "marketplace" })),
    { title: "Billing", subtitle: "Subscription management and upgrade flow", href: "/dashboard/billing", type: "settings" },
    { title: "Admin panel", subtitle: "Users, analytics, monitoring, feature flags, audit logs", href: "/dashboard/admin", type: "admin" },
  ].filter((item) => `${item.title} ${item.subtitle} ${item.type}`.toLowerCase().includes(q)).slice(0, 12);
  return Response.json({ ok: true, results });
}
