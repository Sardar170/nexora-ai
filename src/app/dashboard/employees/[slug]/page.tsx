import { notFound } from "next/navigation";
import { EmployeeChat } from "@/components/employee-chat";
import { requireUser } from "@/lib/auth";
import { getEmployeeSnapshot } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function EmployeeDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser();
  const { slug } = await params;
  const snapshot = await getEmployeeSnapshot(user, slug);
  if (!snapshot) notFound();
  const { employee, messages, tasks, knowledge } = snapshot;

  return (
    <EmployeeChat
      employee={{
        slug: employee.employeeSlug,
        name: employee.name,
        title: employee.title,
        avatar: employee.avatar,
        accent: employee.accent,
        productivityScore: employee.productivityScore,
        skills: employee.skills,
        tools: employee.tools,
        memory: employee.memory,
        performanceMetrics: employee.performanceMetrics,
        voiceProfile: employee.voiceProfile,
        fileTypes: employee.fileTypes,
      }}
      initialMessages={messages.map((message) => ({ id: message.id, role: message.role, content: message.content, createdAt: message.createdAt.toISOString() }))}
      initialTasks={tasks.map((task) => ({ id: task.id, title: task.title, description: task.description, status: task.status, progress: task.progress, priority: task.priority }))}
      knowledge={knowledge.map((item) => ({ id: item.id, title: item.title, type: item.type, summary: item.summary }))}
    />
  );
}
