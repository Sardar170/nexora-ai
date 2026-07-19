import { TokenActionPanel } from "@/components/token-action-panel";

export const dynamic = "force-dynamic";

export default function VerifyEmailPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#050816] px-4 py-10 text-white">
      <TokenActionPanel mode="verify" />
    </main>
  );
}
