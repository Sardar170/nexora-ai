import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { bootstrapWorkspaceForUser } from "@/lib/workspace";
import { createAuditLog, createSession, hashPassword, randomId } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const email = "demo@nexora.ai";
  let [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) {
    [user] = await db
      .insert(users)
      .values({ id: randomId("usr"), name: "NEXORA Demo Operator", email, passwordHash: await hashPassword("NexoraDemo123"), role: "super_admin", emailVerified: true })
      .returning();
  }
  const workspace = await bootstrapWorkspaceForUser(user);
  await createSession(user.id);
  await createAuditLog({ userId: user.id, workspaceId: workspace.id, action: "auth.demo_session.created" });
  return Response.json({ ok: true });
}
