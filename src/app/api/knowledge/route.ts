import { eq } from "drizzle-orm";
import { db } from "@/db";
import { knowledgeItems } from "@/db/schema";
import { jsonError, readJson } from "@/lib/api";
import { createAuditLog, randomId, requireUser } from "@/lib/auth";
import { knowledgeTypeFromSource } from "@/lib/validators";
import { bootstrapWorkspaceForUser } from "@/lib/workspace";

export const dynamic = "force-dynamic";

function summarize(content: string) {
  return content.replace(/\s+/g, " ").trim().slice(0, 260);
}

async function fetchUrlContent(source: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(source, { signal: controller.signal, headers: { "User-Agent": "NEXORA-AI-KnowledgeBot/1.0" } });
    if (!response.ok) return "";
    const html = await response.text();
    return html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 120000);
  } catch {
    return "";
  } finally {
    clearTimeout(timeout);
  }
}

export async function GET() {
  const user = await requireUser();
  const workspace = await bootstrapWorkspaceForUser(user);
  const items = await db.select().from(knowledgeItems).where(eq(knowledgeItems.workspaceId, workspace.id));
  return Response.json({ ok: true, items: items.map((item) => ({ ...item, createdAt: item.createdAt.toISOString(), updatedAt: item.updatedAt.toISOString() })) });
}

export async function POST(request: Request) {
  const user = await requireUser();
  const workspace = await bootstrapWorkspaceForUser(user);
  const body = await readJson(request);
  const source = typeof body.source === "string" ? body.source.trim() : "manual";
  const type = (typeof body.type === "string" ? body.type : knowledgeTypeFromSource(source)) as "pdf" | "docx" | "txt" | "csv" | "url" | "faq";
  const title = typeof body.title === "string" && body.title.trim() ? body.title.trim() : source;
  let content = typeof body.content === "string" ? body.content.trim() : "";
  if (type === "url" && /^https?:\/\//.test(source)) {
    content = (await fetchUrlContent(source)) || content || `URL registered for knowledge grounding: ${source}`;
  }
  if (!content) return jsonError("Knowledge content could not be extracted.");

  const [item] = await db
    .insert(knowledgeItems)
    .values({ id: randomId("kn"), workspaceId: workspace.id, uploadedById: user.id, type, title, source, content, summary: summarize(content), metadata: (body.metadata as Record<string, unknown>) || {} })
    .returning();
  await createAuditLog({ userId: user.id, workspaceId: workspace.id, action: "knowledge.item.created", metadata: { type, source } });
  return Response.json({ ok: true, item: { id: item.id, title: item.title, type: item.type, source: item.source, summary: item.summary, createdAt: item.createdAt.toISOString() } });
}
