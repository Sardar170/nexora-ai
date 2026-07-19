import { and, count, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  aiEmployees,
  auditLogs,
  automationRuns,
  employeeChats,
  employeeMemories,
  employeeTasks,
  featureFlags,
  installedMarketplaceItems,
  integrations,
  knowledgeItems,
  marketplaceItems,
  notes,
  notifications,
  projects,
  subscriptions,
  users,
  workspaceMembers,
  workspaceTasks,
  workspaces,
  type User,
} from "@/db/schema";
import { aiEmployees as catalogEmployees, employeeMap, integrationsCatalog, marketplaceCatalog } from "@/lib/catalog";
import { randomId } from "@/lib/auth";

function workspaceSlug(user: User) {
  const base = (user.name || user.email.split("@")[0]).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "workspace";
  return `${base}-${randomId("nx").slice(-6)}`;
}

export async function ensureMarketplaceSeed() {
  const [{ value }] = await db.select({ value: count() }).from(marketplaceItems);
  if (value > 0) return;
  await db.insert(marketplaceItems).values(
    marketplaceCatalog.map((item) => ({
      id: randomId("mkt"),
      slug: item.slug,
      type: item.type as "employee" | "template" | "workflow" | "prompt" | "automation_pack",
      name: item.name,
      description: item.description,
      price: item.price,
      rating: item.rating,
      installs: item.installs,
      metadata: { source: "seed", premium: true },
    })),
  );
}

export async function bootstrapWorkspaceForUser(user: User) {
  const [existing] = await db
    .select({ workspace: workspaces })
    .from(workspaceMembers)
    .innerJoin(workspaces, eq(workspaceMembers.workspaceId, workspaces.id))
    .where(eq(workspaceMembers.userId, user.id))
    .limit(1);

  if (existing?.workspace) {
    await ensureMarketplaceSeed();
    return existing.workspace;
  }

  const workspaceId = randomId("ws");
  const workspaceName = `${user.name.split(" ")[0] || "NEXORA"} Workspace`;
  await db.insert(workspaces).values({
    id: workspaceId,
    name: workspaceName,
    slug: workspaceSlug(user),
    ownerId: user.id,
    plan: "business",
    seatLimit: 25,
  });
  await db.insert(workspaceMembers).values({
    id: randomId("mem"),
    workspaceId,
    userId: user.id,
    role: "owner",
    title: "Founder / Operator",
  });
  await db.insert(subscriptions).values({
    id: randomId("sub"),
    workspaceId,
    plan: "business",
    status: "trialing",
    aiCreditsLimit: 100000,
    aiCreditsUsed: 12480,
    currentPeriodEnd: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
  });

  await db.insert(aiEmployees).values(
    catalogEmployees.map((employee) => ({
      id: randomId("emp"),
      workspaceId,
      employeeSlug: employee.slug,
      name: employee.name,
      title: employee.title,
      avatar: employee.avatar,
      accent: employee.accent,
      profile: employee.summary,
      skills: employee.skills,
      tools: employee.tools,
      memory: employee.memory,
      voiceProfile: employee.voiceProfile,
      performanceMetrics: employee.metrics,
      productivityScore: employee.productivity,
      status: employee.slug.includes("legal") ? ("training" as const) : ("active" as const),
    })),
  );

  const employeeRows = await db.select().from(aiEmployees).where(eq(aiEmployees.workspaceId, workspaceId));
  const employeeBySlug = Object.fromEntries(employeeRows.map((employee) => [employee.employeeSlug, employee]));
  const projectId = randomId("prj");
  await db.insert(projects).values({
    id: projectId,
    workspaceId,
    name: "Autonomous Revenue Launch",
    description: "Cross-functional launch run by AI Sales, Marketing, Content, Design, Data, and Project Management employees.",
    status: "active",
    progress: 68,
  });

  const taskSeeds = [
    ["ai-ceo", "Create board-ready operating narrative", "Summarize top initiatives, risks, and next-quarter operating decisions.", "review", 84],
    ["ai-sales-manager", "Prioritize enterprise outreach accounts", "Score target accounts and draft first-touch messaging.", "in_progress", 62],
    ["ai-marketing-manager", "Prepare product launch campaign", "Define channels, launch timeline, and creative requirements.", "in_progress", 58],
    ["ai-data-analyst", "Analyze trial-to-paid conversion", "Review CSV export and identify drop-off segments.", "completed", 100],
    ["ai-automation-engineer", "Design lead routing automation", "Map Gmail, Slack, and n8n trigger/action architecture.", "queued", 12],
  ] as const;

  await db.insert(employeeTasks).values(
    taskSeeds.map(([slug, title, description, status, progress]) => ({
      id: randomId("etask"),
      workspaceId,
      employeeId: employeeBySlug[slug]?.id ?? employeeRows[0].id,
      employeeSlug: slug,
      assignedById: user.id,
      title,
      description,
      status,
      progress,
      priority: progress > 80 ? "high" : "medium",
      dueAt: new Date(Date.now() + (progress > 80 ? 2 : 6) * 24 * 60 * 60 * 1000),
    })),
  );

  await db.insert(employeeChats).values([
    {
      id: randomId("chat"),
      workspaceId,
      employeeId: employeeBySlug["ai-ceo"]?.id ?? employeeRows[0].id,
      employeeSlug: "ai-ceo",
      userId: user.id,
      role: "assistant",
      content: "I have prepared the operating cadence. The highest leverage move is to connect revenue signals to weekly executive decisions.",
      tokensUsed: 142,
    },
    {
      id: randomId("chat"),
      workspaceId,
      employeeId: employeeBySlug["ai-customer-support"]?.id ?? employeeRows[0].id,
      employeeSlug: "ai-customer-support",
      userId: user.id,
      role: "assistant",
      content: "Support trends show onboarding questions cluster around integrations. I recommend a guided setup article and an in-app checklist.",
      tokensUsed: 118,
    },
  ]);

  await db.insert(employeeMemories).values(
    employeeRows.slice(0, 8).map((employee) => ({
      id: randomId("memry"),
      workspaceId,
      employeeId: employee.id,
      key: "operating_context",
      value: "NEXORA demo workspace prioritizes enterprise readiness, premium UX, and measurable AI productivity.",
      confidence: 94,
    })),
  );

  await db.insert(knowledgeItems).values([
    {
      id: randomId("kn"),
      workspaceId,
      uploadedById: user.id,
      type: "faq",
      title: "NEXORA Brand FAQ",
      source: "internal-faq",
      content: "NEXORA AI is a premium AI Employee Operating System. Tone: elegant, concise, enterprise-ready. Primary value: hire AI Employees that execute tasks with memory, tools, and measurable productivity.",
      summary: "Brand positioning and FAQ guidance for AI Employees.",
      tags: ["brand", "faq", "positioning"],
    },
    {
      id: randomId("kn"),
      workspaceId,
      uploadedById: user.id,
      type: "csv",
      title: "Demo KPI Snapshot",
      source: "demo-kpis.csv",
      content: "metric,value\ntrial_to_paid,18.4%\nactivation,62%\nsupport_sla,97%\nautomation_success_rate,98%",
      summary: "Sample KPIs available to analysts and executives.",
      tags: ["analytics", "demo"],
    },
  ]);

  await db.insert(integrations).values(
    integrationsCatalog.map((integration, index) => ({
      id: randomId("int"),
      workspaceId,
      provider: integration.provider,
      name: integration.name,
      category: integration.category,
      status: index < 4 ? ("connected" as const) : ("available" as const),
      config: { accent: integration.accent, scopes: ["read", "write"], environment: "demo" },
      lastSyncedAt: index < 4 ? new Date(Date.now() - index * 45 * 60 * 1000) : null,
    })),
  );

  await db.insert(automationRuns).values([
    { id: randomId("auto"), workspaceId, name: "New lead enrichment → Slack briefing", status: "active", runCount: 184, successRate: 99, lastRunAt: new Date() },
    { id: randomId("auto"), workspaceId, name: "Support ticket theme detection", status: "active", runCount: 512, successRate: 97, lastRunAt: new Date(Date.now() - 28 * 60 * 1000) },
    { id: randomId("auto"), workspaceId, name: "Weekly KPI narrative generation", status: "ready", runCount: 22, successRate: 100, lastRunAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
  ]);

  await db.insert(workspaceTasks).values([
    { id: randomId("task"), workspaceId, projectId, ownerId: user.id, title: "Review AI CEO operating memo", description: "Approve recommendations and turn into weekly objectives.", status: "review", priority: "high" },
    { id: randomId("task"), workspaceId, projectId, ownerId: user.id, title: "Connect customer support knowledge source", description: "Upload latest docs and refund policy.", status: "in_progress", priority: "medium" },
    { id: randomId("task"), workspaceId, projectId, ownerId: user.id, title: "Install SEO Content Engine workflow", description: "Use marketplace workflow for next content sprint.", status: "queued", priority: "medium" },
  ]);

  await db.insert(notes).values({
    id: randomId("note"),
    workspaceId,
    authorId: user.id,
    title: "Executive workspace note",
    body: "Delegate repeatable work to specialized AI Employees. Review progress weekly and promote winning workflows into automations.",
  });

  await db.insert(notifications).values([
    { id: randomId("ntf"), workspaceId, userId: user.id, title: "AI CEO completed strategy review", body: "Operating memo is ready for review.", type: "success" },
    { id: randomId("ntf"), workspaceId, userId: user.id, title: "Gmail integration synced", body: "AI Email Assistant can now draft and summarize messages.", type: "integration" },
    { id: randomId("ntf"), workspaceId, userId: user.id, title: "Knowledge base indexed", body: "2 sources are available to your AI workforce.", type: "knowledge" },
  ]);

  await ensureMarketplaceSeed();
  await db.insert(featureFlags).values([
    { id: randomId("flag"), key: "voice_tasks", description: "Enable voice-first task assignment flows.", enabled: true, audience: "business" },
    { id: randomId("flag"), key: "agent_marketplace", description: "Expose premium marketplace workflows and employees.", enabled: true, audience: "all" },
  ]).onConflictDoNothing({ target: featureFlags.key });

  await db.insert(auditLogs).values({
    id: randomId("aud"),
    workspaceId,
    userId: user.id,
    action: "workspace.bootstrap.completed",
    severity: "info",
    metadata: { employees: catalogEmployees.length, integrations: integrationsCatalog.length },
  });

  return (await db.select().from(workspaces).where(eq(workspaces.id, workspaceId)).limit(1))[0];
}

export async function getWorkspaceSnapshot(user: User) {
  const workspace = await bootstrapWorkspaceForUser(user);
  const [subscription] = await db.select().from(subscriptions).where(eq(subscriptions.workspaceId, workspace.id)).limit(1);
  const employeeRows = await db.select().from(aiEmployees).where(eq(aiEmployees.workspaceId, workspace.id)).orderBy(desc(aiEmployees.productivityScore));
  const taskRows = await db.select().from(employeeTasks).where(eq(employeeTasks.workspaceId, workspace.id)).orderBy(desc(employeeTasks.createdAt)).limit(12);
  const knowledgeRows = await db.select().from(knowledgeItems).where(eq(knowledgeItems.workspaceId, workspace.id)).orderBy(desc(knowledgeItems.createdAt)).limit(12);
  const notificationRows = await db.select().from(notifications).where(eq(notifications.workspaceId, workspace.id)).orderBy(desc(notifications.createdAt)).limit(8);
  const integrationRows = await db.select().from(integrations).where(eq(integrations.workspaceId, workspace.id)).orderBy(desc(integrations.createdAt));
  const projectRows = await db.select().from(projects).where(eq(projects.workspaceId, workspace.id)).orderBy(desc(projects.createdAt));
  const automationRows = await db.select().from(automationRuns).where(eq(automationRuns.workspaceId, workspace.id)).orderBy(desc(automationRuns.createdAt));
  const noteRows = await db.select().from(notes).where(eq(notes.workspaceId, workspace.id)).orderBy(desc(notes.createdAt)).limit(6);

  const [{ totalUsers }] = await db.select({ totalUsers: count() }).from(users);
  const [{ totalUsage }] = await db.select({ totalUsage: sql<number>`coalesce(sum(${subscriptions.aiCreditsUsed}), 0)` }).from(subscriptions);

  return {
    workspace,
    subscription,
    employees: employeeRows,
    tasks: taskRows,
    knowledge: knowledgeRows,
    notifications: notificationRows,
    integrations: integrationRows,
    projects: projectRows,
    automations: automationRows,
    notes: noteRows,
    platform: { totalUsers, totalUsage: Number(totalUsage ?? 0) },
  };
}

export async function getEmployeeSnapshot(user: User, slug: string) {
  const workspace = await bootstrapWorkspaceForUser(user);
  let [employee] = await db
    .select()
    .from(aiEmployees)
    .where(and(eq(aiEmployees.workspaceId, workspace.id), eq(aiEmployees.employeeSlug, slug)))
    .limit(1);

  const profile = employeeMap[slug];
  if (!employee && profile) {
    await db.insert(aiEmployees).values({
      id: randomId("emp"),
      workspaceId: workspace.id,
      employeeSlug: profile.slug,
      name: profile.name,
      title: profile.title,
      avatar: profile.avatar,
      accent: profile.accent,
      profile: profile.summary,
      skills: profile.skills,
      tools: profile.tools,
      memory: profile.memory,
      voiceProfile: profile.voiceProfile,
      performanceMetrics: profile.metrics,
      productivityScore: profile.productivity,
    });
    [employee] = await db.select().from(aiEmployees).where(and(eq(aiEmployees.workspaceId, workspace.id), eq(aiEmployees.employeeSlug, slug))).limit(1);
  }

  if (!employee) return null;

  const messages = await db.select().from(employeeChats).where(and(eq(employeeChats.workspaceId, workspace.id), eq(employeeChats.employeeId, employee.id))).orderBy(employeeChats.createdAt).limit(30);
  const tasks = await db.select().from(employeeTasks).where(and(eq(employeeTasks.workspaceId, workspace.id), eq(employeeTasks.employeeId, employee.id))).orderBy(desc(employeeTasks.createdAt)).limit(8);
  const memories = await db.select().from(employeeMemories).where(and(eq(employeeMemories.workspaceId, workspace.id), eq(employeeMemories.employeeId, employee.id))).orderBy(desc(employeeMemories.createdAt)).limit(8);
  const knowledge = await db.select().from(knowledgeItems).where(eq(knowledgeItems.workspaceId, workspace.id)).orderBy(desc(knowledgeItems.createdAt)).limit(8);
  return { workspace, employee, profile, messages, tasks, memories, knowledge };
}

export async function getMarketplaceSnapshot(user: User) {
  const workspace = await bootstrapWorkspaceForUser(user);
  await ensureMarketplaceSeed();
  const items = await db.select().from(marketplaceItems).orderBy(desc(marketplaceItems.installs));
  const installs = await db.select().from(installedMarketplaceItems).where(eq(installedMarketplaceItems.workspaceId, workspace.id));
  const installedIds = new Set(installs.map((install) => install.marketplaceItemId));
  return { workspace, items, installedIds };
}

export async function getAdminSnapshot(user: User) {
  const snapshot = await getWorkspaceSnapshot(user);
  const userRows = await db.select({ id: users.id, name: users.name, email: users.email, role: users.role, createdAt: users.createdAt, emailVerified: users.emailVerified }).from(users).orderBy(desc(users.createdAt)).limit(10);
  const auditRows = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(12);
  const flagRows = await db.select().from(featureFlags).orderBy(featureFlags.key);
  const [{ totalWorkspaces }] = await db.select({ totalWorkspaces: count() }).from(workspaces);
  const [{ activeEmployees }] = await db.select({ activeEmployees: count() }).from(aiEmployees).where(inArray(aiEmployees.status, ["active", "training"]));
  return { ...snapshot, users: userRows, auditLogs: auditRows, featureFlags: flagRows, totals: { totalWorkspaces, activeEmployees } };
}
