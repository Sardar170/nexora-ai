"use client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#050816] px-4 text-white">
      <section className="max-w-xl rounded-[2rem] border border-red-400/20 bg-red-400/10 p-8 shadow-glass backdrop-blur-xl">
        <p className="text-sm uppercase tracking-[0.28em] text-red-100/70">Error handling</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em]">Something needs attention.</h1>
        <p className="mt-4 text-sm leading-6 text-white/60">{error.message || "The NEXORA runtime caught an unexpected error."}</p>
        <button onClick={reset} className="mt-6 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#050816]">Try again</button>
      </section>
    </main>
  );
}
