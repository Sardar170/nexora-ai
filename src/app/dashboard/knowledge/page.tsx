import { KnowledgeManager } from "@/components/knowledge-manager";
import { requireUser } from "@/lib/auth";
import { getWorkspaceSnapshot } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function KnowledgePage() {
  const user = await requireUser();
  const snapshot = await getWorkspaceSnapshot(user);
  return <KnowledgeManager initialItems={snapshot.knowledge.map((item) => ({ id: item.id, title: item.title, type: item.type, source: item.source, summary: item.summary, createdAt: item.createdAt.toISOString() }))} />;
}
