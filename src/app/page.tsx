import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function LandingPage() {
  const { userId } = await auth();
  if (userId) redirect("/dashboard");

  return (
    <main className="min-h-screen bg-[#0d0d0f] flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[#7c5cfc]/10 blur-[120px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center max-w-2xl gap-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#7c5cfc]/30 bg-[#7c5cfc]/10 text-[#9d80ff] text-xs font-medium tracking-wide uppercase">
          Magic: The Gathering
        </div>

        <h1 className="text-5xl sm:text-6xl font-bold tracking-[-0.03em] text-white leading-tight">
          Your collection,
          <br />
          <span className="text-[#7c5cfc]">quantified.</span>
        </h1>

        <p className="text-lg text-zinc-400 leading-relaxed max-w-lg">
          Track every card. Know its worth. Organize your binders. Watch your collection grow — powered by real-time Scryfall market data.
        </p>

        <div className="flex gap-3 flex-col sm:flex-row w-full sm:w-auto">
          <Link
            href="/sign-up"
            className="px-8 py-3 rounded-xl bg-[#7c5cfc] hover:bg-[#6a4de8] text-white font-semibold text-sm transition-all duration-200 hover:shadow-[0_0_24px_rgba(124,92,252,0.4)] active:scale-95"
          >
            Start for free
          </Link>
          <Link
            href="/sign-in"
            className="px-8 py-3 rounded-xl border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 text-zinc-300 font-semibold text-sm transition-all duration-200 active:scale-95"
          >
            Sign in
          </Link>
        </div>

        <div className="flex gap-8 text-sm text-zinc-500 mt-2">
          <span>✦ Real-time prices</span>
          <span>✦ Binder organization</span>
          <span>✦ Value tracking</span>
        </div>
      </div>
    </main>
  );
}
