import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { consumeTransactionalToken, createAuditLog, hashPassword, isStrongPassword } from "@/lib/auth";
import { jsonError, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await readJson(request);
  const token = typeof body.token === "string" ? body.token : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!token || !isStrongPassword(password)) return jsonError("Provide a valid token and a strong password.");

  const record = await consumeTransactionalToken(token, "password_reset");
  if (!record?.userId) return jsonError("Reset token is invalid or expired.", 401);
  await db.update(users).set({ passwordHash: await hashPassword(password), updatedAt: new Date() }).where(eq(users.id, record.userId));
  await createAuditLog({ userId: record.userId, action: "auth.password_reset" });
  return Response.json({ ok: true });
}
