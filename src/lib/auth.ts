import { and, eq, gt, isNull } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes, scrypt as nodeScrypt, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { db } from "@/db";
import { auditLogs, emailDeliveries, sessions, users, verificationTokens, type User } from "@/db/schema";

const scryptAsync = promisify(nodeScrypt);
export const SESSION_COOKIE = "nexora_session";
const SESSION_DAYS = 30;

export function randomId(prefix: string) {
  return `${prefix}_${randomBytes(16).toString("hex")}`;
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return `scrypt:${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, passwordHash: string | null) {
  if (!passwordHash) return false;
  const [algorithm, salt, stored] = passwordHash.split(":");
  if (algorithm !== "scrypt" || !salt || !stored) return false;
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  const storedBuffer = Buffer.from(stored, "hex");
  return storedBuffer.length === derived.length && timingSafeEqual(storedBuffer, derived);
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isStrongPassword(password: string) {
  return password.length >= 10 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password);
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  const headerStore = await headers();
  const ipAddress = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ?? headerStore.get("x-real-ip") ?? null;
  const userAgent = headerStore.get("user-agent") ?? null;

  await db.insert(sessions).values({
    id: randomId("ses"),
    userId,
    tokenHash,
    ipAddress,
    userAgent,
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  await db.update(users).set({ lastLoginAt: new Date(), updatedAt: new Date() }).where(eq(users.id, userId));
  return token;
}

export async function clearSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.update(sessions).set({ revokedAt: new Date() }).where(eq(sessions.tokenHash, hashToken(token)));
  }
  cookieStore.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const [session] = await db
    .select()
    .from(sessions)
    .where(and(eq(sessions.tokenHash, hashToken(token)), isNull(sessions.revokedAt), gt(sessions.expiresAt, new Date())))
    .limit(1);

  if (!session) return null;
  const [user] = await db.select().from(users).where(eq(users.id, session.userId)).limit(1);
  return user ?? null;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");
  return user;
}

export async function createAuditLog(input: {
  userId?: string | null;
  workspaceId?: string | null;
  action: string;
  severity?: "info" | "warning" | "critical";
  metadata?: Record<string, unknown>;
}) {
  const headerStore = await headers();
  await db.insert(auditLogs).values({
    id: randomId("aud"),
    userId: input.userId ?? null,
    workspaceId: input.workspaceId ?? null,
    action: input.action,
    severity: input.severity ?? "info",
    ipAddress: headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    metadata: input.metadata ?? {},
  });
}

export async function createTransactionalToken(input: {
  userId?: string | null;
  email: string;
  type: "email_verification" | "password_reset" | "google_oauth_state";
  expiresInMinutes: number;
  metadata?: Record<string, unknown>;
}) {
  const token = randomBytes(32).toString("base64url");
  await db.insert(verificationTokens).values({
    id: randomId("tok"),
    userId: input.userId ?? null,
    email: normalizeEmail(input.email),
    type: input.type,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + input.expiresInMinutes * 60 * 1000),
    metadata: input.metadata ?? {},
  });
  return token;
}

export async function consumeTransactionalToken(token: string, type: "email_verification" | "password_reset" | "google_oauth_state") {
  const [record] = await db
    .select()
    .from(verificationTokens)
    .where(and(eq(verificationTokens.tokenHash, hashToken(token)), eq(verificationTokens.type, type), isNull(verificationTokens.consumedAt), gt(verificationTokens.expiresAt, new Date())))
    .limit(1);

  if (!record) return null;
  await db.update(verificationTokens).set({ consumedAt: new Date() }).where(eq(verificationTokens.id, record.id));
  return record;
}

export async function enqueueEmail(input: {
  userId?: string | null;
  to: string;
  subject: string;
  body: string;
  metadata?: Record<string, unknown>;
}) {
  await db.insert(emailDeliveries).values({
    id: randomId("mail"),
    userId: input.userId ?? null,
    to: normalizeEmail(input.to),
    subject: input.subject,
    body: input.body,
    metadata: input.metadata ?? {},
    status: process.env.RESEND_API_KEY || process.env.SMTP_HOST ? "queued" : "stored-development-outbox",
  });
}
