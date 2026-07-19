import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { knowledgeItems, usageEvents } from "@/db/schema";
import { type AiEmployeeProfile } from "@/lib/catalog";
import { randomId } from "@/lib/auth";

function extractOpenAiText(data: unknown) {
  if (typeof data !== "object" || data === null) return null;
  const maybe = data as { output_text?: unknown; output?: unknown };
  if (typeof maybe.output_text === "string") return maybe.output_text;
  if (!Array.isArray(maybe.output)) return null;
  const text = maybe.output
    .flatMap((item) => {
      if (typeof item !== "object" || item === null || !("content" in item)) return [];
      const content = (item as { content?: unknown }).content;
      if (!Array.isArray(content)) return [];
      return content.map((part) => (typeof part === "object" && part !== null && "text" in part ? String((part as { text?: unknown }).text ?? "") : ""));
    })
    .filter(Boolean)
    .join("\n");
  return text || null;
}

export async function generateEmployeeResponse(input: {
  workspaceId: string;
  userId: string;
  employeeSlug: string;
  employeeName: string;
  employeeTitle: string;
  employeeProfile: AiEmployeeProfile | null | undefined;
  message: string;
}) {
  const knowledge = await db
    .select()
    .from(knowledgeItems)
    .where(eq(knowledgeItems.workspaceId, input.workspaceId))
    .orderBy(desc(knowledgeItems.createdAt))
    .limit(6);

  const knowledgeContext = knowledge
    .map((item) => `Source: ${item.title} (${item.type})\nSummary: ${item.summary || item.content.slice(0, 500)}\nContent: ${item.content.slice(0, 1600)}`)
    .join("\n\n---\n\n");

  const profile = input.employeeProfile;
  const system = [
    `You are ${input.employeeName}, ${input.employeeTitle}, inside NEXORA AI: Your Complete AI Workforce.`,
    profile ? `Professional profile: ${profile.summary}` : "Professional profile: Premium enterprise AI employee.",
    profile ? `Specialized skills: ${profile.skills.join(", ")}` : "Specialized skills: analysis, planning, execution, concise communication.",
    profile ? `Memory: ${profile.memory.join("; ")}` : "Memory: Workspace strategy, preferences, and uploaded company knowledge.",
    "Answer like a premium enterprise operator: concise, structured, specific, and action-oriented.",
    "Use uploaded knowledge when relevant. If information is missing, state the assumption and propose the next step.",
    knowledgeContext ? `Workspace knowledge:\n${knowledgeContext}` : "Workspace knowledge: none uploaded yet.",
  ].join("\n");

  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";
  let answer: string | null = null;
  let tokensUsed = Math.ceil((system.length + input.message.length) / 4);

  if (apiKey) {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        input: [
          { role: "developer", content: system },
          { role: "user", content: input.message },
        ],
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`AI provider error (${response.status}): ${text.slice(0, 240)}`);
    }

    const data = (await response.json()) as { usage?: { total_tokens?: number } };
    answer = extractOpenAiText(data);
    tokensUsed = data.usage?.total_tokens ?? tokensUsed;
  }

  if (!answer) {
    const skillLine = profile?.skills.slice(0, 4).join(", ") ?? "strategy, execution, operations, analysis";
    const knowledgeLine = knowledge[0]
      ? `I used ${knowledge.length} workspace knowledge source${knowledge.length === 1 ? "" : "s"}, especially “${knowledge[0].title}”.`
      : "No knowledge sources are indexed yet, so I am working from role expertise and workspace context.";
    answer = [
      `Here is my recommended execution plan as ${input.employeeName}:`,
      `1. Clarify the outcome: ${input.message.slice(0, 180)}${input.message.length > 180 ? "…" : ""}`,
      `2. Apply my core strengths (${skillLine}) to create a focused deliverable rather than a generic response.`,
      `3. ${knowledgeLine}`,
      "4. Next action: assign this as a task with an owner, deadline, and acceptance criteria so I can track progress.",
      "",
      "If you want, I can convert this into a task brief, executive memo, customer-facing draft, or automation plan.",
    ].join("\n");
  }

  await db.insert(usageEvents).values({
    id: randomId("use"),
    workspaceId: input.workspaceId,
    userId: input.userId,
    event: "ai.employee.response",
    quantity: tokensUsed,
    metadata: { employeeSlug: input.employeeSlug, model: apiKey ? model : "local-deterministic-fallback" },
  });

  return { answer, tokensUsed, provider: apiKey ? "openai" : "local" };
}
