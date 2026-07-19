"use client";

import { FormEvent, useMemo, useRef, useState } from "react";

type Message = { id: string; role: string; content: string; createdAt: string };
type Task = { id: string; title: string; description: string; status: string; progress: number; priority: string };
type Knowledge = { id: string; title: string; type: string; summary: string };
type Employee = { slug: string; name: string; title: string; avatar: string; accent: string; productivityScore: number; skills: string[]; tools: string[]; memory: string[]; performanceMetrics: Record<string, number>; voiceProfile: string; fileTypes: string[] };

export function EmployeeChat({ employee, initialMessages, initialTasks, knowledge }: { employee: Employee; initialMessages: Message[]; initialTasks: Task[]; knowledge: Knowledge[] }) {
  const [messages, setMessages] = useState(initialMessages);
  const [tasks, setTasks] = useState(initialTasks);
  const [message, setMessage] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [attachments, setAttachments] = useState<Array<{ name: string; type: string; size: number }>>([]);
  const [loading, setLoading] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const recognitionRef = useRef<NexoraSpeechRecognition | null>(null);

  const latestAssistant = useMemo(() => [...messages].reverse().find((item) => item.role === "assistant"), [messages]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!message.trim()) return;
    setLoading(true);
    const optimistic: Message = { id: `local-${Date.now()}`, role: "user", content: message, createdAt: new Date().toISOString() };
    setMessages((current) => [...current, optimistic]);
    const currentMessage = message;
    setMessage("");
    try {
      const response = await fetch(`/api/employees/${employee.slug}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: currentMessage, attachments }),
      });
      const data = (await response.json()) as { ok?: boolean; answer?: string; error?: string; assistantMessage?: Message };
      if (!response.ok || !data.ok) throw new Error(data.error || "AI response failed");
      setMessages((current) => [...current, data.assistantMessage || { id: `assistant-${Date.now()}`, role: "assistant", content: data.answer || "Done.", createdAt: new Date().toISOString() }]);
      setAttachments([]);
    } catch (caught) {
      setMessages((current) => [...current, { id: `error-${Date.now()}`, role: "system", content: caught instanceof Error ? caught.message : "Message failed", createdAt: new Date().toISOString() }]);
    } finally {
      setLoading(false);
    }
  }

  async function assignTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!taskTitle.trim()) return;
    setLoading(true);
    const response = await fetch(`/api/employees/${employee.slug}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: taskTitle, description: taskDescription, priority: "high" }),
    });
    const data = (await response.json()) as { ok?: boolean; task?: Task; error?: string };
    setLoading(false);
    if (response.ok && data.ok && data.task) {
      setTasks((current) => [data.task as Task, ...current]);
      setTaskTitle("");
      setTaskDescription("");
    } else {
      setMessages((current) => [...current, { id: `task-error-${Date.now()}`, role: "system", content: data.error || "Task assignment failed", createdAt: new Date().toISOString() }]);
    }
  }

  function toggleVoice() {
    if (voiceActive) {
      recognitionRef.current?.stop();
      setVoiceActive(false);
      return;
    }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      setMessages((current) => [...current, { id: `voice-${Date.now()}`, role: "system", content: "Voice input is not supported in this browser. Try Chrome or Edge for live dictation.", createdAt: new Date().toISOString() }]);
      return;
    }
    const recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript || "";
      setMessage((current) => `${current} ${transcript}`.trim());
    };
    recognition.onend = () => setVoiceActive(false);
    recognitionRef.current = recognition;
    recognition.start();
    setVoiceActive(true);
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1.08fr_0.92fr]">
      <section className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.045] shadow-glass backdrop-blur-xl">
        <div className="flex flex-col gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="grid h-14 w-14 place-items-center rounded-3xl text-xl font-semibold text-white" style={{ background: `linear-gradient(135deg, ${employee.accent}, rgba(99,102,241,0.65))` }}>{employee.avatar}</span>
            <div>
              <h1 className="text-2xl font-semibold tracking-[-0.04em]">{employee.name}</h1>
              <p className="text-sm text-white/45">{employee.title} · {employee.productivityScore}% productivity</p>
            </div>
          </div>
          <button type="button" onClick={toggleVoice} className={`rounded-full border px-4 py-2 text-sm transition ${voiceActive ? "border-emerald-300/30 bg-emerald-300/10 text-emerald-100" : "border-white/10 bg-white/[0.05] text-white/65 hover:text-white"}`}>Voice {voiceActive ? "listening" : "support"}</button>
        </div>
        <div className="h-[540px] space-y-4 overflow-y-auto p-5">
          {messages.length === 0 && (
            <div className="grid h-full place-items-center rounded-3xl border border-dashed border-white/10 bg-white/[0.03] p-8 text-center">
              <div>
                <p className="text-xl font-semibold">Start a dedicated conversation with {employee.name}.</p>
                <p className="mt-2 max-w-md text-sm leading-6 text-white/45">This chat uses employee memory, uploaded knowledge, attachments metadata, and AI provider integration when configured.</p>
              </div>
            </div>
          )}
          {messages.map((item) => (
            <div key={item.id} className={`flex ${item.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[86%] whitespace-pre-wrap rounded-[1.4rem] border p-4 text-sm leading-6 ${item.role === "user" ? "border-blue-300/20 bg-blue-500/20 text-blue-50" : item.role === "system" ? "border-amber-300/20 bg-amber-300/10 text-amber-100" : "border-white/10 bg-white/[0.06] text-white/75"}`}>{item.content}</div>
            </div>
          ))}
        </div>
        <form onSubmit={sendMessage} className="border-t border-white/10 p-4">
          {attachments.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {attachments.map((file) => <span key={file.name} className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs text-white/55">{file.name}</span>)}
            </div>
          )}
          <div className="flex flex-col gap-3 md:flex-row">
            <input value={message} onChange={(event) => setMessage(event.target.value)} className="min-h-12 flex-1 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none placeholder:text-white/25 focus:border-cyan-300/45" placeholder={`Ask ${employee.name} to create, analyze, or execute…`} />
            <label className="grid cursor-pointer place-items-center rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm text-white/60 transition hover:text-white">
              Files
              <input type="file" multiple accept=".pdf,.docx,.txt,.csv" className="hidden" onChange={(event) => setAttachments(Array.from(event.target.files || []).map((file) => ({ name: file.name, type: file.type || file.name.split(".").pop() || "file", size: file.size })))} />
            </label>
            <button disabled={loading} className="rounded-2xl bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-400 px-6 py-3 text-sm font-semibold text-white shadow-glow disabled:opacity-60">{loading ? "Thinking…" : "Send"}</button>
          </div>
        </form>
      </section>

      <aside className="space-y-5">
        <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 backdrop-blur-xl">
          <h2 className="text-lg font-semibold">Assign task</h2>
          <form onSubmit={assignTask} className="mt-4 space-y-3">
            <input value={taskTitle} onChange={(event) => setTaskTitle(event.target.value)} className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-cyan-300/45" placeholder="Task title" />
            <textarea value={taskDescription} onChange={(event) => setTaskDescription(event.target.value)} className="min-h-24 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-cyan-300/45" placeholder="Acceptance criteria, context, deadline…" />
            <button disabled={loading} className="w-full rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-[#050816] disabled:opacity-60">Delegate to employee</button>
          </form>
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 backdrop-blur-xl">
          <h2 className="text-lg font-semibold">Progress tracking</h2>
          <div className="mt-4 space-y-3">
            {tasks.map((task) => (
              <div key={task.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-white/85">{task.title}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.18em] text-white/35">{task.status}</p>
                  </div>
                  <span className="rounded-full bg-cyan-300/10 px-2 py-1 text-xs text-cyan-100">{task.progress}%</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" style={{ width: `${task.progress}%` }} /></div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 backdrop-blur-xl">
          <h2 className="text-lg font-semibold">Memory, files & performance</h2>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {Object.entries(employee.performanceMetrics).map(([label, value]) => <div key={label} className="rounded-2xl bg-white/[0.05] p-3"><p className="font-semibold">{value}%</p><p className="text-[10px] uppercase tracking-[0.16em] text-white/35">{label}</p></div>)}
          </div>
          <p className="mt-4 text-sm leading-6 text-white/50">Voice: {employee.voiceProfile}. Files: {employee.fileTypes.join(", ")}. Latest response: {latestAssistant?.content.slice(0, 88) || "No response yet."}</p>
          <div className="mt-4 flex flex-wrap gap-2">{employee.skills.slice(0, 5).map((skill) => <span key={skill} className="rounded-full border border-white/10 px-2 py-1 text-xs text-white/55">{skill}</span>)}</div>
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 backdrop-blur-xl">
          <h2 className="text-lg font-semibold">Knowledge in context</h2>
          <div className="mt-4 space-y-2">
            {knowledge.map((item) => <div key={item.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-3"><p className="text-sm font-medium">{item.title}</p><p className="mt-1 text-xs text-white/40">{item.type} · {item.summary || "Indexed source"}</p></div>)}
          </div>
        </section>
      </aside>
    </div>
  );
}
