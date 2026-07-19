import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { oauthAccounts, users } from "@/db/schema";
import { bootstrapWorkspaceForUser } from "@/lib/workspace";
import { consumeTransactionalToken, createAuditLog, createSession, normalizeEmail, randomId } from "@/lib/auth";

type GoogleProfile = { sub: string; email: string; name?: string; picture?: string; email_verified?: boolean };

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieState = (await cookies()).get("nexora_oauth_state")?.value;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${url.origin}/api/auth/google/callback`;

  if (!code || !state || !cookieState || state !== cookieState || !(await consumeTransactionalToken(state, "google_oauth_state"))) {
    return NextResponse.redirect(new URL("/auth?message=google-error", request.url));
  }

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ code, client_id: process.env.GOOGLE_CLIENT_ID || "", client_secret: process.env.GOOGLE_CLIENT_SECRET || "", redirect_uri: redirectUri, grant_type: "authorization_code" }),
    });
    if (!tokenResponse.ok) throw new Error("Google token exchange failed");
    const tokenData = (await tokenResponse.json()) as { access_token: string; refresh_token?: string; expires_in?: number };
    const profileResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", { headers: { Authorization: `Bearer ${tokenData.access_token}` } });
    if (!profileResponse.ok) throw new Error("Google profile fetch failed");
    const profile = (await profileResponse.json()) as GoogleProfile;
    const email = normalizeEmail(profile.email);
    let [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user) {
      [user] = await db.insert(users).values({ id: randomId("usr"), name: profile.name || email.split("@")[0], email, avatarUrl: profile.picture, emailVerified: Boolean(profile.email_verified), role: "owner" }).returning();
    } else {
      await db.update(users).set({ name: profile.name || user.name, avatarUrl: profile.picture || user.avatarUrl, emailVerified: user.emailVerified || Boolean(profile.email_verified), updatedAt: new Date() }).where(eq(users.id, user.id));
    }
    const [existingAccount] = await db.select().from(oauthAccounts).where(eq(oauthAccounts.providerAccountId, profile.sub)).limit(1);
    if (!existingAccount) {
      await db.insert(oauthAccounts).values({ id: randomId("oauth"), userId: user.id, provider: "google", providerAccountId: profile.sub, accessToken: tokenData.access_token, refreshToken: tokenData.refresh_token, expiresAt: tokenData.expires_in ? new Date(Date.now() + tokenData.expires_in * 1000) : null });
    }
    const workspace = await bootstrapWorkspaceForUser(user);
    await createSession(user.id);
    await createAuditLog({ userId: user.id, workspaceId: workspace.id, action: "auth.google_login" });
    return NextResponse.redirect(new URL("/dashboard", request.url));
  } catch {
    return NextResponse.redirect(new URL("/auth?message=google-error", request.url));
  }
}
