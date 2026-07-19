import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { bootstrapWorkspaceForUser } from "@/lib/workspace";
import { createAuditLog, createSession, createTransactionalToken, enqueueEmail, hashPassword, isStrongPassword, isValidEmail, normalizeEmail, randomId } from "@/lib/auth";
import { jsonError, readJson } from "@/lib/api";
import { verificationEmail } from "@/lib/email-copy";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await readJson(request);
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = normalizeEmail(typeof body.email === "string" ? body.email : "");
  const password = typeof body.password === "string" ? body.password : "";

  if (!name || name.length < 2) return jsonError("Name must be at least 2 characters.");
  if (!isValidEmail(email)) return jsonError("Enter a valid work email.");
  if (!isStrongPassword(password)) return jsonError("Password must be at least 10 characters and include uppercase, lowercase, and a number.");

  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing) return jsonError("An account with this email already exists.", 409);

  const [user] = await db
    .insert(users)
    .values({ id: randomId("usr"), name, email, passwordHash: await hashPassword(password), role: "owner" })
    .returning();

  const workspace = await bootstrapWorkspaceForUser(user);
  const token = await createTransactionalToken({ userId: user.id, email, type: "email_verification", expiresInMinutes: 60 * 24 });
  const verificationUrl = `${new URL(request.url).origin}/auth/verify?token=${encodeURIComponent(token)}`;
  await enqueueEmail({ userId: user.id, to: email, subject: "Verify your NEXORA AI workspace", body: verificationEmail(verificationUrl), metadata: { verificationUrl } });
  await createSession(user.id);
  await createAuditLog({ userId: user.id, workspaceId: workspace.id, action: "auth.register", metadata: { email } });

  return Response.json({ ok: true, user: { id: user.id, email: user.email, name: user.name }, verificationUrl: process.env.NODE_ENV === "production" ? undefined : verificationUrl });
}
