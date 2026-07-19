import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { consumeTransactionalToken, createAuditLog } from "@/lib/auth";
import { jsonError, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await readJson(request);
  const token = typeof body.token === "string" ? body.token : "";
  if (!token) return jsonError("Verification token is required.");
  const record = await consumeTransactionalToken(token, "email_verification");
  if (!record?.userId) return jsonError("Verification token is invalid or expired.", 401);
  await db.update(users).set({ emailVerified: true, updatedAt: new Date() }).where(eq(users.id, record.userId));
  await createAuditLog({ userId: record.userId, action: "auth.email_verified" });
  return Response.json({ ok: true });
}
