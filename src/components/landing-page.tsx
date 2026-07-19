"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { aiEmployees, faqs, integrationsCatalog, pricingPlans, testimonials, workflowSteps } from "@/lib/catalog";
import { ThemeToggle } from "@/components/theme-toggle";

function AnimatedCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let frame = 0;
    const total = 54;
    const tick = () => {
      frame += 1;
      const eased = 1 - Math.pow(1 - frame / total, 3);
      setCount(Math.round(value * eased));
      if (frame < total) requestAnimationFrame(tick);
    };
    const id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [value]);
  return (
    <span>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

function ParticleField() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 34 }).map((_, index) => (
        <span
          key={index}
          className="particle"
          style={{
            left: `${(index * 37) % 100}%`,
            top: `${(index * 19) % 100}%`,
            animationDelay: `${(index % 9) * 0.55}s`,
            animationDuration: `${9 + (index % 7)}s`,
          }}
        />
      ))}
    </div>
  );
}

export function LandingPage() {
  const [selectedSlug, setSelectedSlug] = useState(aiEmployees[0].slug);
  const selectedEmployee = useMemo(() => aiEmployees.find((employee) => employee.slug === selectedSlug) || aiEmployees[0], [selectedSlug]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-visible");
        });
      },
      { threshold: 0.16 },
    );
    document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#050816] text-white">
      <ParticleField />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(59,130,246,0.25),transparent_30%),radial-gradient(circle_at_80%_0%,rgba(6,182,212,0.18),transparent_28%),linear-gradient(180deg,rgba(5,8,22,0)_0%,#050816_78%)]" />

      <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/10 bg-[#050816]/70 backdrop-blur-2xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8" aria-label="Primary navigation">
          <Link href="/" className="flex items-center gap-3" aria-label="NEXORA AI home">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-500 to-cyan-400 font-semibold shadow-[0_0_40px_rgba(59,130,246,0.45)]">N</span>
            <span>
              <span className="block text-sm font-semibold tracking-[0.32em] text-white">NEXORA AI</span>
              <span className="block text-xs text-white/50">Your Complete AI Workforce</span>
            </span>
          </Link>
          <div className="hidden items-center gap-8 text-sm text-white/65 lg:flex">
            <a href="#employees" className="transition hover:text-white">Employees</a>
            <a href="#workflow" className="transition hover:text-white">Workflow</a>
            <a href="#integrations" className="transition hover:text-white">Integrations</a>
            <a href="#pricing" className="transition hover:text-white">Pricing</a>
            <a href="#faq" className="transition hover:text-white">FAQ</a>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/auth" className="hidden rounded-full border border-white/10 px-4 py-2 text-sm text-white/75 transition hover:border-white/25 hover:text-white sm:inline-flex">Login</Link>
            <Link href="/auth?mode=signup" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#050816] shadow-[0_10px_30px_rgba(255,255,255,0.18)] transition hover:scale-[1.02]">Hire AI</Link>
          </div>
        </nav>
      </header>

      <section className="relative z-10 mx-auto grid min-h-screen max-w-7xl items-center gap-12 px-5 pb-20 pt-32 lg:grid-cols-[1.02fr_0.98fr] lg:px-8">
        <div className="reveal max-w-4xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            Enterprise AI Employee Operating System
          </div>
          <h1 className="max-w-5xl text-balance text-[clamp(3rem,8vw,7.8rem)] font-semibold leading-[0.88] tracking-[-0.08em]">
            Hire your complete AI workforce.
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-white/65 md:text-xl">
            NEXORA AI gives every business intelligent AI Employees with memory, tools, task ownership, knowledge grounding, and measurable productivity in one premium operating system.
          </p>
          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <Link href="/auth?mode=signup" className="group rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-400 px-7 py-4 text-center text-sm font-semibold text-white shadow-[0_24px_80px_rgba(59,130,246,0.35)] transition hover:scale-[1.015]">
              Start building your AI company
              <span className="ml-2 inline-block transition group-hover:translate-x-1">→</span>
            </Link>
            <Link href="/auth?demo=true" className="rounded-full border border-white/10 bg-white/[0.06] px-7 py-4 text-center text-sm font-semibold text-white/85 backdrop-blur-xl transition hover:border-white/25 hover:bg-white/[0.1]">Explore live demo</Link>
          </div>
          <div className="mt-11 grid max-w-2xl grid-cols-3 gap-3">
            {[
              [20, "AI Employees"],
              [99, "Productivity", "%"],
              [13, "Integrations"],
            ].map(([value, label, suffix]) => (
              <div key={label} className="rounded-3xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur-xl">
                <div className="text-3xl font-semibold tracking-tight"><AnimatedCounter value={Number(value)} suffix={String(suffix || "")} /></div>
                <div className="mt-1 text-xs uppercase tracking-[0.2em] text-white/45">{label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="reveal relative mx-auto w-full max-w-2xl lg:ml-auto">
          <div className="absolute -inset-8 rounded-[3rem] bg-gradient-to-br from-blue-500/20 via-indigo-500/10 to-cyan-400/20 blur-3xl" />
          <div className="dashboard-preview relative rounded-[2rem] border border-white/12 bg-[#0D1224]/75 p-4 shadow-[0_30px_120px_rgba(0,0,0,0.55)] backdrop-blur-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-cyan-200/70">NEXORA Command</p>
                <h2 className="mt-1 text-xl font-semibold">Autonomous workspace</h2>
              </div>
              <div className="flex -space-x-2">
                {aiEmployees.slice(0, 5).map((employee) => (
                  <span key={employee.slug} className="grid h-9 w-9 place-items-center rounded-full border border-[#0D1224] bg-gradient-to-br text-xs font-semibold text-white shadow-lg" style={{ backgroundImage: `linear-gradient(135deg, ${employee.accent}, rgba(255,255,255,0.22))` }}>{employee.initials.slice(0, 2)}</span>
                ))}
              </div>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-[0.92fr_1.08fr]">
              <div className="space-y-3">
                {aiEmployees.slice(0, 6).map((employee) => (
                  <button key={employee.slug} type="button" onClick={() => setSelectedSlug(employee.slug)} className={`w-full rounded-2xl border p-3 text-left transition ${selectedSlug === employee.slug ? "border-cyan-300/45 bg-cyan-300/10" : "border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.07]"}`}>
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-2xl text-sm font-semibold text-white" style={{ background: `linear-gradient(135deg, ${employee.accent}, rgba(99,102,241,0.65))` }}>{employee.initials}</span>
                      <span>
                        <span className="block text-sm font-semibold text-white">{employee.name}</span>
                        <span className="block text-xs text-white/45">{employee.productivity}% productivity</span>
                      </span>
                    </div>
                  </button>
                ))}
              </div>
              <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.26em] text-white/45">Selected employee</p>
                    <h3 className="mt-2 text-2xl font-semibold">{selectedEmployee.name}</h3>
                    <p className="mt-1 text-sm text-cyan-100/70">{selectedEmployee.title}</p>
                  </div>
                  <span className="grid h-14 w-14 place-items-center rounded-3xl text-xl shadow-glow" style={{ background: `linear-gradient(135deg, ${selectedEmployee.accent}, rgba(255,255,255,0.16))` }}>{selectedEmployee.avatar}</span>
                </div>
                <p className="mt-5 text-sm leading-6 text-white/62">{selectedEmployee.summary}</p>
                <div className="mt-5 grid grid-cols-3 gap-2">
                  {Object.entries(selectedEmployee.metrics).map(([label, value]) => (
                    <div key={label} className="rounded-2xl bg-white/[0.06] p-3">
                      <p className="text-lg font-semibold">{value}%</p>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-white/40">{label}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="text-xs uppercase tracking-[0.22em] text-cyan-100/55">Live task</p>
                  <p className="mt-2 text-sm text-white/82">{selectedEmployee.exampleTasks[0]}</p>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" style={{ width: `${selectedEmployee.productivity - 8}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="employees" className="relative z-10 mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="reveal mx-auto max-w-3xl text-center">
          <p className="text-sm uppercase tracking-[0.32em] text-cyan-200/70">AI Employee Showcase</p>
          <h2 className="mt-4 text-4xl font-semibold tracking-[-0.04em] md:text-6xl">A complete intelligent org chart.</h2>
          <p className="mt-5 text-white/60">Every employee has a profile, skills, memory, chat, task tracking, file support, voice input, and performance metrics.</p>
        </div>
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {aiEmployees.map((employee, index) => (
            <Link href={`/dashboard/employees/${employee.slug}`} key={employee.slug} className="reveal group rounded-[1.65rem] border border-white/10 bg-white/[0.045] p-5 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-cyan-300/30 hover:bg-white/[0.075]" style={{ transitionDelay: `${(index % 6) * 35}ms` }}>
              <div className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-2xl text-sm font-semibold text-white shadow-lg" style={{ background: `linear-gradient(135deg, ${employee.accent}, rgba(99,102,241,0.8))` }}>{employee.initials}</span>
                <span className="rounded-full bg-emerald-400/10 px-2 py-1 text-xs text-emerald-200">{employee.productivity}%</span>
              </div>
              <h3 className="mt-5 font-semibold text-white">{employee.name}</h3>
              <p className="mt-1 text-sm text-white/45">{employee.title}</p>
              <p className="mt-4 line-clamp-3 text-sm leading-6 text-white/58">{employee.summary}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {employee.skills.slice(0, 2).map((skill) => (
                  <span key={skill} className="rounded-full border border-white/10 px-2 py-1 text-[11px] text-white/55">{skill}</span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="features" className="relative z-10 mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="grid gap-4 lg:grid-cols-3">
          {[
            ["Knowledge-grounded execution", "Upload documents, URLs, CSVs, and FAQs so every AI Employee answers with company context."],
            ["Tasks with measurable progress", "Delegate work, track status, inspect productivity scores, and keep AI work accountable."],
            ["Enterprise governance", "Sessions, audit logs, admin analytics, content moderation surfaces, feature flags, and billing controls."],
          ].map(([title, body]) => (
            <article key={title} className="reveal rounded-[2rem] border border-white/10 bg-[#0D1224]/70 p-8 shadow-glass backdrop-blur-xl">
              <div className="mb-8 h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 shadow-glow" />
              <h3 className="text-2xl font-semibold tracking-[-0.03em]">{title}</h3>
              <p className="mt-4 leading-7 text-white/58">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="workflow" className="relative z-10 mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="reveal">
            <p className="text-sm uppercase tracking-[0.32em] text-cyan-200/70">Workflow</p>
            <h2 className="mt-4 text-4xl font-semibold tracking-[-0.04em] md:text-6xl">From knowledge to autonomous work.</h2>
          </div>
          <div className="space-y-4">
            {workflowSteps.map((step, index) => (
              <div key={step} className="reveal flex gap-5 rounded-[1.6rem] border border-white/10 bg-white/[0.045] p-5 backdrop-blur-xl">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-sm font-semibold text-[#050816]">{index + 1}</span>
                <p className="pt-2 text-lg text-white/75">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="integrations" className="relative z-10 mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="reveal mx-auto max-w-3xl text-center">
          <p className="text-sm uppercase tracking-[0.32em] text-cyan-200/70">Integrations</p>
          <h2 className="mt-4 text-4xl font-semibold tracking-[-0.04em] md:text-6xl">Connect the tools your company already trusts.</h2>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
          {integrationsCatalog.map((integration) => (
            <div key={integration.provider} className="reveal rounded-3xl border border-white/10 bg-white/[0.045] p-4 text-center backdrop-blur-xl transition hover:-translate-y-1 hover:border-white/20">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl text-sm font-bold text-white" style={{ background: `linear-gradient(135deg, ${integration.accent}, rgba(59,130,246,0.55))` }}>{integration.name.slice(0, 2)}</div>
              <p className="mt-3 text-sm font-medium">{integration.name}</p>
              <p className="mt-1 text-xs text-white/40">{integration.category}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="grid gap-4 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <blockquote key={testimonial.name} className="reveal rounded-[2rem] border border-white/10 bg-white/[0.045] p-7 backdrop-blur-xl">
              <p className="text-lg leading-8 text-white/72">“{testimonial.quote}”</p>
              <footer className="mt-6 border-t border-white/10 pt-5">
                <p className="font-semibold">{testimonial.name}</p>
                <p className="text-sm text-white/45">{testimonial.title}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      <section id="pricing" className="relative z-10 mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="reveal mx-auto max-w-3xl text-center">
          <p className="text-sm uppercase tracking-[0.32em] text-cyan-200/70">Pricing</p>
          <h2 className="mt-4 text-4xl font-semibold tracking-[-0.04em] md:text-6xl">Start lean. Scale to an AI-native enterprise.</h2>
        </div>
        <div className="mt-12 grid gap-4 lg:grid-cols-4">
          {pricingPlans.map((plan) => (
            <div key={plan.plan} className={`reveal rounded-[2rem] border p-6 backdrop-blur-xl ${plan.plan === "Business" ? "border-cyan-300/35 bg-cyan-300/10 shadow-glow" : "border-white/10 bg-white/[0.045]"}`}>
              <p className="text-lg font-semibold">{plan.plan}</p>
              <div className="mt-5 flex items-end gap-2">
                <span className="text-4xl font-semibold tracking-[-0.05em]">{plan.price}</span>
                <span className="pb-1 text-sm text-white/45">{plan.cadence}</span>
              </div>
              <p className="mt-4 min-h-20 text-sm leading-6 text-white/58">{plan.description}</p>
              <ul className="mt-6 space-y-3 text-sm text-white/72">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2"><span className="text-emerald-300">✓</span>{feature}</li>
                ))}
              </ul>
              <Link href="/auth?mode=signup" className="mt-7 inline-flex w-full justify-center rounded-full bg-white px-4 py-3 text-sm font-semibold text-[#050816] transition hover:scale-[1.02]">Choose {plan.plan}</Link>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className="relative z-10 mx-auto max-w-4xl px-5 py-20 lg:px-8">
        <div className="reveal text-center">
          <p className="text-sm uppercase tracking-[0.32em] text-cyan-200/70">FAQ</p>
          <h2 className="mt-4 text-4xl font-semibold tracking-[-0.04em] md:text-5xl">Enterprise clarity before you hire AI.</h2>
        </div>
        <div className="mt-10 space-y-3">
          {faqs.map((faq) => (
            <details key={faq.question} className="reveal group rounded-3xl border border-white/10 bg-white/[0.045] p-6 backdrop-blur-xl">
              <summary className="cursor-pointer list-none text-lg font-semibold marker:hidden">{faq.question}<span className="float-right text-cyan-200 transition group-open:rotate-45">＋</span></summary>
              <p className="mt-4 leading-7 text-white/60">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/10 px-5 py-12 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-lg font-semibold tracking-[0.24em]">NEXORA AI</p>
            <p className="mt-2 text-sm text-white/45">Your Complete AI Workforce</p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-white/50">
            <a href="#employees" className="hover:text-white">Employees</a>
            <a href="#integrations" className="hover:text-white">Integrations</a>
            <Link href="/auth" className="hover:text-white">Login</Link>
            <Link href="/dashboard" className="hover:text-white">Dashboard</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
