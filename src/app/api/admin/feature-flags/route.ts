import { eq } from "drizzle-orm";
import { db } from "@/db";
import { featureFlags } from "@/db/schema";
import { jsonError, readJson } from "@/lib/api";
import { createAuditLog, requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await requireUser();
  if (!["owner", "admin", "super_admin"].includes(user.role)) return jsonError("Insufficient permissions.", 403);
  const flags = await db.select().from(featureFlags).orderBy(featureFlags.key);
  return Response.json({ ok: true, flags });
}

export async function PATCH(request: Request) {
  const user = await requireUser();
  if (!["owner", "admin", "super_admin"].includes(user.role)) return jsonError("Insufficient permissions.", 403);
  const body = await readJson(request);
  const key = typeof body.key === "string" ? body.key : "";
  const enabled = Boolean(body.enabled);
  const [flag] = await db.update(featureFlags).set({ enabled }).where(eq(featureFlags.key, key)).returning();
  if (!flag) return jsonError("Feature flag not found.", 404);
  await createAuditLog({ userId: user.id, action: "admin.feature_flag.updated", metadata: { key, enabled } });
  return Response.json({ ok: true, flag });
}
