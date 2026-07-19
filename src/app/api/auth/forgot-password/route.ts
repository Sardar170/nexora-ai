import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createTransactionalToken, enqueueEmail, normalizeEmail } from "@/lib/auth";
import { readJson } from "@/lib/api";
import { passwordResetEmail } from "@/lib/email-copy";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await readJson(request);
  const email = normalizeEmail(typeof body.email === "string" ? body.email : "");
  const [user] = email ? await db.select().from(users).where(eq(users.email, email)).limit(1) : [];
  let resetUrl: string | undefined;
  if (user) {
    const token = await createTransactionalToken({ userId: user.id, email, type: "password_reset", expiresInMinutes: 30 });
    resetUrl = `${new URL(request.url).origin}/auth/reset?token=${encodeURIComponent(token)}`;
    await enqueueEmail({ userId: user.id, to: email, subject: "Reset your NEXORA AI password", body: passwordResetEmail(resetUrl), metadata: { resetUrl } });
  }
  return Response.json({ ok: true, resetUrl: process.env.NODE_ENV === "production" ? undefined : resetUrl });
}
