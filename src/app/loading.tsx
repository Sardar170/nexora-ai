export default function Loading() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#050816] p-6 text-white">
      <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-white/[0.045] p-6 shadow-glass backdrop-blur-xl">
        <div className="h-4 w-32 animate-pulse rounded-full bg-white/10" />
        <div className="mt-5 h-10 w-full animate-pulse rounded-2xl bg-white/10" />
        <div className="mt-3 h-10 w-3/4 animate-pulse rounded-2xl bg-white/10" />
      </div>
    </main>
  );
}
