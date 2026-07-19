import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { integrations } from "@/db/schema";
import { jsonError, readJson } from "@/lib/api";
import { createAuditLog, requireUser } from "@/lib/auth";
import { bootstrapWorkspaceForUser } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await requireUser();
  const workspace = await bootstrapWorkspaceForUser(user);
  const body = await readJson(request);
  const provider = typeof body.provider === "string" ? body.provider : "";
  if (!provider) return jsonError("Provider is required.");
  const [integration] = await db.update(integrations).set({ status: "connected", lastSyncedAt: new Date(), config: { connectedBy: user.email, connectedAt: new Date().toISOString() } }).where(and(eq(integrations.workspaceId, workspace.id), eq(integrations.provider, provider))).returning();
  if (!integration) return jsonError("Integration provider not found.", 404);
  await createAuditLog({ userId: user.id, workspaceId: workspace.id, action: "integration.connected", metadata: { provider } });
  return Response.json({ ok: true, integration });
}
