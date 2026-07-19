import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createTransactionalToken, enqueueEmail, getCurrentUser, normalizeEmail } from "@/lib/auth";
import { jsonError, readJson } from "@/lib/api";
import { verificationEmail } from "@/lib/email-copy";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await readJson(request);
  const current = await getCurrentUser();
  const email = normalizeEmail(typeof body.email === "string" && body.email ? body.email : current?.email || "");
  if (!email) return jsonError("Provide an email address.");
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) return Response.json({ ok: true });
  const token = await createTransactionalToken({ userId: user.id, email, type: "email_verification", expiresInMinutes: 60 * 24 });
  const verificationUrl = `${new URL(request.url).origin}/auth/verify?token=${encodeURIComponent(token)}`;
  await enqueueEmail({ userId: user.id, to: email, subject: "Verify your NEXORA AI email", body: verificationEmail(verificationUrl), metadata: { verificationUrl } });
  return Response.json({ ok: true, verificationUrl: process.env.NODE_ENV === "production" ? undefined : verificationUrl });
}
