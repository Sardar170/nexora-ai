import { db } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const started = Date.now();
  try {
    await db.execute(sql`select 1`);
    return Response.json({ ok: true, service: "nexora-ai", database: "reachable", latencyMs: Date.now() - started, timestamp: new Date().toISOString() });
  } catch (error) {
    return Response.json({ ok: false, service: "nexora-ai", database: "unreachable", error: error instanceof Error ? error.message : "Unknown database error" }, { status: 500 });
  }
}
