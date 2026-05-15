"use client";

import Link from "next/link";
import Image from "next/image";
import { useCollectionStats } from "@/hooks/useCollection";
import { formatPrice, formatNumber, rarityColor } from "@/lib/utils";
import { TrendingUp, Archive, Layers, Star, ChevronRight, Search } from "lucide-react";

function StatCard({
  label,
  value,
  icon: Icon,
  sub,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  sub?: string;
}) {
  return (
    <div className="bg-[#141418] border border-white/[0.06] rounded-2xl p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-zinc-500 uppercase tracking-wider font-medium">{label}</p>
          <p className="text-2xl font-bold text-white mt-2 tracking-tight">{value}</p>
          {sub && <p className="text-xs text-zinc-400 mt-1">{sub}</p>}
        </div>
        <div className="w-9 h-9 rounded-xl bg-[#7c5cfc]/15 flex items-center justify-center">
          <Icon size={17} className="text-[#7c5cfc]" />
        </div>
      </div>
    </div>
  );
}

export function DashboardClient() {
  const { data: stats, isLoading } = useCollectionStats();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-28 rounded-2xl" />
          ))}
        </div>
        <div className="skeleton h-64 rounded-2xl" />
      </div>
    );
  }

  const totalValue = stats?.totalValue ?? 0;
  const totalCards = stats?.totalCards ?? 0;
  const uniqueCards = stats?.uniqueCards ?? 0;

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Overview</h1>
          <p className="text-sm text-zinc-500 mt-0.5">Your collection at a glance</p>
        </div>
        <Link
          href="/search"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7c5cfc] hover:bg-[#6a4de8] text-white text-sm font-medium transition-all duration-200 active:scale-95"
        >
          <Search size={14} />
          Add Cards
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Value"
          value={formatPrice(totalValue)}
          icon={TrendingUp}
          sub="Based on market prices"
        />
        <StatCard
          label="Total Cards"
          value={formatNumber(totalCards)}
          icon={Archive}
          sub={`${formatNumber(uniqueCards)} unique`}
        />
        <StatCard
          label="Unique Cards"
          value={formatNumber(uniqueCards)}
          icon={Layers}
        />
        <StatCard
          label="Avg. Card Value"
          value={uniqueCards > 0 ? formatPrice(totalValue / uniqueCards) : "—"}
          icon={Star}
        />
      </div>

      {/* Top cards + Recent */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top by value */}
        <div className="bg-[#141418] border border-white/[0.06] rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
            <h2 className="text-sm font-semibold text-white">Most Valuable</h2>
            <Link href="/collection?sort=priceUsd&dir=desc" className="text-xs text-[#7c5cfc] hover:text-[#9d80ff] flex items-center gap-0.5">
              View all <ChevronRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-white/[0.04]">
            {stats?.topCards?.length === 0 && (
              <p className="text-sm text-zinc-500 px-5 py-6 text-center">No cards yet. <Link href="/search" className="text-[#7c5cfc] hover:underline">Search and add some!</Link></p>
            )}
            {stats?.topCards?.map((entry: { id: string; card: { scryfallId: string; imageUriSmall?: string; name: string; setCode: string; rarity: string; priceUsd?: string }; quantity: number; foilQuantity: number }) => (
              <div key={entry.id} className="flex items-center gap-3 px-5 py-3 hover:bg-white/[0.02] transition-colors">
                <div className="relative w-8 h-11 rounded-md overflow-hidden shrink-0">
                  {entry.card.imageUriSmall && (
                    <Image src={entry.card.imageUriSmall} alt={entry.card.name} fill className="object-cover" unoptimized />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-zinc-200 font-medium truncate">{entry.card.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: rarityColor(entry.card.rarity) }} />
                    <span className="text-xs text-zinc-500">{entry.card.setCode.toUpperCase()}</span>
                    <span className="text-xs text-zinc-600">×{entry.quantity + entry.foilQuantity}</span>
                  </div>
                </div>
                <span className="text-sm font-semibold text-[#7c5cfc] shrink-0">
                  {formatPrice(parseFloat(entry.card.priceUsd ?? "0"))}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recently added */}
        <div className="bg-[#141418] border border-white/[0.06] rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
            <h2 className="text-sm font-semibold text-white">Recently Added</h2>
            <Link href="/collection" className="text-xs text-[#7c5cfc] hover:text-[#9d80ff] flex items-center gap-0.5">
              View all <ChevronRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-white/[0.04]">
            {stats?.recentCards?.length === 0 && (
              <p className="text-sm text-zinc-500 px-5 py-6 text-center">No cards yet.</p>
            )}
            {stats?.recentCards?.map((entry: { id: string; card: { imageUriSmall?: string; name: string; setCode: string; rarity: string; priceUsd?: string }; quantity: number; foilQuantity: number; addedAt: string }) => (
              <div key={entry.id} className="flex items-center gap-3 px-5 py-3 hover:bg-white/[0.02] transition-colors">
                <div className="relative w-8 h-11 rounded-md overflow-hidden shrink-0">
                  {entry.card.imageUriSmall && (
                    <Image src={entry.card.imageUriSmall} alt={entry.card.name} fill className="object-cover" unoptimized />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-zinc-200 font-medium truncate">{entry.card.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: rarityColor(entry.card.rarity) }} />
                    <span className="text-xs text-zinc-500">{entry.card.setCode.toUpperCase()}</span>
                  </div>
                </div>
                <span className="text-xs text-zinc-500 shrink-0">
                  {new Date(entry.addedAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
