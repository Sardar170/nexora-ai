import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { bootstrapWorkspaceForUser } from "@/lib/workspace";
import { createAuditLog, createSession, isValidEmail, normalizeEmail, verifyPassword } from "@/lib/auth";
import { jsonError, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await readJson(request);
  const email = normalizeEmail(typeof body.email === "string" ? body.email : "");
  const password = typeof body.password === "string" ? body.password : "";
  if (!isValidEmail(email) || !password) return jsonError("Invalid email or password.", 401);

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user || !(await verifyPassword(password, user.passwordHash))) return jsonError("Invalid email or password.", 401);

  const workspace = await bootstrapWorkspaceForUser(user);
  await createSession(user.id);
  await createAuditLog({ userId: user.id, workspaceId: workspace.id, action: "auth.login" });
  return Response.json({ ok: true, user: { id: user.id, name: user.name, email: user.email } });
}
