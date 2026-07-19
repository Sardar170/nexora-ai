import { eq } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs, subscriptions, workspaces } from "@/db/schema";
import { jsonError, readJson } from "@/lib/api";
import { createAuditLog, randomId, requireUser } from "@/lib/auth";
import { bootstrapWorkspaceForUser } from "@/lib/workspace";

export const dynamic = "force-dynamic";

const validPlans = new Set(["free", "pro", "business", "enterprise"]);

export async function POST(request: Request) {
  const user = await requireUser();
  const workspace = await bootstrapWorkspaceForUser(user);
  const body = await readJson(request);
  const plan = typeof body.plan === "string" ? body.plan.toLowerCase() : "";
  if (!validPlans.has(plan)) return jsonError("Invalid subscription plan.");

  const priceId = process.env[`STRIPE_PRICE_${plan.toUpperCase()}`];
  if (process.env.STRIPE_SECRET_KEY && priceId && plan !== "enterprise") {
    const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ mode: "subscription", success_url: `${new URL(request.url).origin}/dashboard/billing?success=true`, cancel_url: `${new URL(request.url).origin}/dashboard/billing?canceled=true`, "line_items[0][price]": priceId, "line_items[0][quantity]": "1", client_reference_id: workspace.id }),
    });
    if (!response.ok) return jsonError("Stripe checkout session failed.", 502);
    const session = (await response.json()) as { url?: string };
    await createAuditLog({ userId: user.id, workspaceId: workspace.id, action: "billing.checkout.created", metadata: { plan } });
    return Response.json({ ok: true, checkoutUrl: session.url });
  }

  await db.update(subscriptions).set({ plan: plan as "free" | "pro" | "business" | "enterprise", status: plan === "enterprise" ? "trialing" : "active", updatedAt: new Date() }).where(eq(subscriptions.workspaceId, workspace.id));
  await db.update(workspaces).set({ plan: plan as "free" | "pro" | "business" | "enterprise", updatedAt: new Date() }).where(eq(workspaces.id, workspace.id));
  await db.insert(auditLogs).values({ id: randomId("aud"), userId: user.id, workspaceId: workspace.id, action: "billing.plan_intent.recorded", severity: "info", metadata: { plan, stripeConfigured: false } });
  return Response.json({ ok: true, message: plan === "enterprise" ? "Enterprise request recorded. Sales operations can follow up from audit logs." : `Workspace moved to ${plan} for local/development billing.` });
}
