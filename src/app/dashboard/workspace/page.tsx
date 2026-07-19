import { requireUser } from "@/lib/auth";
import { getWorkspaceSnapshot } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function WorkspacePage() {
  const user = await requireUser();
  const snapshot = await getWorkspaceSnapshot(user);

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-6 shadow-glass backdrop-blur-xl">
        <p className="text-sm uppercase tracking-[0.28em] text-cyan-100/60">Workspace</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.06em] md:text-6xl">Collaborate with humans and AI in one shared operating layer.</h1>
      </section>
      <section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl">
          <h2 className="text-2xl font-semibold tracking-[-0.04em]">Projects</h2>
          <div className="mt-5 space-y-3">
            {snapshot.projects.map((project) => (
              <article key={project.id} className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold">{project.name}</h3>
                    <p className="mt-2 text-sm leading-6 text-white/50">{project.description}</p>
                  </div>
                  <span className="rounded-full bg-cyan-300/10 px-3 py-1 text-sm text-cyan-100">{project.status}</span>
                </div>
                <div className="mt-5 h-2 rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" style={{ width: `${project.progress}%` }} /></div>
              </article>
            ))}
          </div>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl">
          <h2 className="text-2xl font-semibold tracking-[-0.04em]">Tasks & comments</h2>
          <div className="mt-5 space-y-3">
            {snapshot.tasks.slice(0, 5).map((task) => (
              <div key={task.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="font-medium">{task.title}</p>
                <p className="mt-1 text-sm text-white/45">{task.description}</p>
                <div className="mt-3 flex items-center justify-between text-xs uppercase tracking-[0.16em] text-white/35"><span>{task.status}</span><span>{task.priority}</span></div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl lg:col-span-2">
          <h2 className="text-2xl font-semibold tracking-[-0.04em]">Notes</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {snapshot.notes.map((note) => <article key={note.id} className="rounded-3xl border border-white/10 bg-white/[0.04] p-5"><h3 className="font-semibold">{note.title}</h3><p className="mt-2 text-sm leading-6 text-white/50">{note.body}</p></article>)}
          </div>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-glass backdrop-blur-xl">
          <h2 className="text-2xl font-semibold tracking-[-0.04em]">Activity timeline</h2>
          <div className="mt-5 space-y-4">
            {snapshot.notifications.map((notification) => <div key={notification.id} className="border-l border-cyan-300/30 pl-4"><p className="font-medium">{notification.title}</p><p className="mt-1 text-sm text-white/45">{notification.body}</p></div>)}
          </div>
        </div>
      </section>
    </div>
  );
}
