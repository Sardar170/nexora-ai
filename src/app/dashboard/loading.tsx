export default function DashboardLoading() {
  return (
    <div className="space-y-5">
      <div className="h-56 animate-pulse rounded-[2rem] border border-white/10 bg-white/[0.045]" />
      <div className="grid gap-4 md:grid-cols-4">{Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-36 animate-pulse rounded-[1.7rem] border border-white/10 bg-white/[0.045]" />)}</div>
      <div className="h-80 animate-pulse rounded-[2rem] border border-white/10 bg-white/[0.045]" />
    </div>
  );
}
