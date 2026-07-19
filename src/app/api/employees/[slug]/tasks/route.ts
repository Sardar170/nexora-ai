import { db } from "@/db";
import { employeeTasks, notifications } from "@/db/schema";
import { jsonError, readJson } from "@/lib/api";
import { createAuditLog, randomId, requireUser } from "@/lib/auth";
import { getEmployeeSnapshot } from "@/lib/workspace";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ slug: string }> };

export async function POST(request: Request, context: Context) {
  const user = await requireUser();
  const { slug } = await context.params;
  const snapshot = await getEmployeeSnapshot(user, slug);
  if (!snapshot) return jsonError("AI Employee not found.", 404);
  const body = await readJson(request);
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const priority = typeof body.priority === "string" ? body.priority.trim() : "medium";
  if (!title) return jsonError("Task title is required.");

  const [task] = await db
    .insert(employeeTasks)
    .values({ id: randomId("etask"), workspaceId: snapshot.workspace.id, employeeId: snapshot.employee.id, employeeSlug: slug, assignedById: user.id, title, description, priority, status: "queued", progress: 5 })
    .returning();
  await db.insert(notifications).values({ id: randomId("ntf"), workspaceId: snapshot.workspace.id, userId: user.id, title: `${snapshot.employee.name} accepted a new task`, body: title, type: "task" });
  await createAuditLog({ userId: user.id, workspaceId: snapshot.workspace.id, action: "ai.employee.task_assigned", metadata: { employeeSlug: slug, taskId: task.id } });
  return Response.json({ ok: true, task: { id: task.id, title: task.title, description: task.description, status: task.status, progress: task.progress, priority: task.priority } });
}
