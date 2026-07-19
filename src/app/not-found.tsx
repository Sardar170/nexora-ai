import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#050816] px-4 text-white">
      <section className="max-w-xl rounded-[2rem] border border-white/10 bg-white/[0.045] p-8 text-center shadow-glass backdrop-blur-xl">
        <p className="text-sm uppercase tracking-[0.28em] text-cyan-100/60">404</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em]">This workspace route does not exist.</h1>
        <Link href="/dashboard" className="mt-6 inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#050816]">Return to dashboard</Link>
      </section>
    </main>
  );
}
