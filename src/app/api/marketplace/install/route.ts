import { eq } from "drizzle-orm";
import { db } from "@/db";
import { installedMarketplaceItems, marketplaceItems } from "@/db/schema";
import { jsonError, readJson } from "@/lib/api";
import { createAuditLog, randomId, requireUser } from "@/lib/auth";
import { bootstrapWorkspaceForUser } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await requireUser();
  const workspace = await bootstrapWorkspaceForUser(user);
  const body = await readJson(request);
  const slug = typeof body.slug === "string" ? body.slug : "";
  const [item] = await db.select().from(marketplaceItems).where(eq(marketplaceItems.slug, slug)).limit(1);
  if (!item) return jsonError("Marketplace item not found.", 404);
  await db.insert(installedMarketplaceItems).values({ id: randomId("inst"), workspaceId: workspace.id, marketplaceItemId: item.id, installedById: user.id }).onConflictDoNothing({ target: [installedMarketplaceItems.workspaceId, installedMarketplaceItems.marketplaceItemId] });
  await createAuditLog({ userId: user.id, workspaceId: workspace.id, action: "marketplace.item.installed", metadata: { slug } });
  return Response.json({ ok: true });
}
