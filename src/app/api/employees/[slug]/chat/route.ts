import { db } from "@/db";
import { employeeChats } from "@/db/schema";
import { jsonError, readJson } from "@/lib/api";
import { createAuditLog, randomId, requireUser } from "@/lib/auth";
import { employeeMap } from "@/lib/catalog";
import { generateEmployeeResponse } from "@/lib/ai";
import { getEmployeeSnapshot } from "@/lib/workspace";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ slug: string }> };

export async function POST(request: Request, context: Context) {
  const user = await requireUser();
  const { slug } = await context.params;
  const snapshot = await getEmployeeSnapshot(user, slug);
  if (!snapshot) return jsonError("AI Employee not found.", 404);
  const body = await readJson(request);
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const attachments = Array.isArray(body.attachments) ? body.attachments.slice(0, 8) : [];
  if (!message) return jsonError("Message is required.");

  await db.insert(employeeChats).values({
    id: randomId("chat"),
    workspaceId: snapshot.workspace.id,
    employeeId: snapshot.employee.id,
    employeeSlug: slug,
    userId: user.id,
    role: "user",
    content: message,
    attachments: attachments as Array<{ name: string; type: string; size: number }>,
  });

  const response = await generateEmployeeResponse({
    workspaceId: snapshot.workspace.id,
    userId: user.id,
    employeeSlug: slug,
    employeeName: snapshot.employee.name,
    employeeTitle: snapshot.employee.title,
    employeeProfile: employeeMap[slug],
    message,
  });

  const [assistantMessage] = await db
    .insert(employeeChats)
    .values({ id: randomId("chat"), workspaceId: snapshot.workspace.id, employeeId: snapshot.employee.id, employeeSlug: slug, userId: user.id, role: "assistant", content: response.answer, tokensUsed: response.tokensUsed })
    .returning();

  await createAuditLog({ userId: user.id, workspaceId: snapshot.workspace.id, action: "ai.employee.chat", metadata: { employeeSlug: slug, provider: response.provider } });
  return Response.json({ ok: true, answer: response.answer, assistantMessage: { id: assistantMessage.id, role: assistantMessage.role, content: assistantMessage.content, createdAt: assistantMessage.createdAt.toISOString() } });
}
