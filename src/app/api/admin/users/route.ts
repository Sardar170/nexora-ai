import { desc } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { jsonError } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await requireUser();
  if (!["owner", "admin", "super_admin"].includes(user.role)) return jsonError("Insufficient permissions.", 403);
  const rows = await db.select({ id: users.id, name: users.name, email: users.email, role: users.role, emailVerified: users.emailVerified, createdAt: users.createdAt }).from(users).orderBy(desc(users.createdAt)).limit(50);
  return Response.json({ ok: true, users: rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() })) });
}
