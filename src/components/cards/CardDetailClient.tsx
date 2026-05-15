"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCard } from "@/hooks/useCardSearch";
import { AddToCollectionModal } from "./AddToCollectionModal";
import { formatPrice, rarityColor } from "@/lib/utils";
import { Plus, ArrowLeft, ExternalLink } from "lucide-react";
import type { ScryfallCard } from "@/lib/scryfall";
import { getCardImageUri } from "@/lib/scryfall";

const LEGALITY_FORMATS = [
  "standard", "pioneer", "modern", "legacy", "vintage",
  "commander", "pauper", "historic", "explorer",
];

function LegalityBadge({ status }: { status: string }) {
  const legal = status === "legal";
  const restricted = status === "restricted";
  return (
    <span
      className={`text-[10px] font-medium px-1.5 py-0.5 rounded uppercase tracking-wide ${
        legal
          ? "bg-emerald-500/15 text-emerald-400"
          : restricted
          ? "bg-amber-500/15 text-amber-400"
          : "bg-zinc-700/50 text-zinc-500"
      }`}
    >
      {status === "not_legal" ? "illegal" : status}
    </span>
  );
}

function ManaSymbol({ symbol }: { symbol: string }) {
  const clean = symbol.replace(/[{}]/g, "");
  const colorMap: Record<string, string> = {
    W: "bg-yellow-100 text-yellow-900",
    U: "bg-blue-500 text-white",
    B: "bg-zinc-900 text-white border border-zinc-600",
    R: "bg-red-600 text-white",
    G: "bg-green-600 text-white",
    C: "bg-zinc-500 text-white",
  };
  const cls = colorMap[clean] ?? "bg-zinc-700 text-zinc-200";
  return (
    <span className={`inline-flex w-5 h-5 rounded-full text-[10px] font-bold items-center justify-center ${cls}`}>
      {clean}
    </span>
  );
}

function parseMana(manaCost: string) {
  return manaCost.match(/\{[^}]+\}/g) ?? [];
}

export function CardDetailClient({ id }: { id: string }) {
  const { data: card, isLoading } = useCard(id);
  const [showAddModal, setShowAddModal] = useState(false);

  if (isLoading) {
    return (
      <div className="max-w-4xl">
        <div className="skeleton h-6 w-32 rounded mb-8" />
        <div className="grid md:grid-cols-[280px_1fr] gap-8">
          <div className="skeleton aspect-[63/88] rounded-2xl" />
          <div className="space-y-4">
            <div className="skeleton h-8 w-48 rounded" />
            <div className="skeleton h-4 w-32 rounded" />
            <div className="skeleton h-24 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!card) {
    return (
      <div className="text-center py-24">
        <p className="text-zinc-400">Card not found.</p>
        <Link href="/search" className="text-[#7c5cfc] hover:underline text-sm mt-2 inline-block">← Back to search</Link>
      </div>
    );
  }

  const imageUrl = card.imageUri ?? card.imageUriLarge;
  const manaCost = card.manaCost ? parseMana(card.manaCost) : [];
  const legalities = card.legalities as Record<string, string> | null;

  return (
    <div className="max-w-4xl space-y-8">
      <Link
        href="/search"
        className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors"
      >
        <ArrowLeft size={14} /> Back to search
      </Link>

      <div className="grid md:grid-cols-[280px_1fr] gap-8">
        {/* Card image */}
        <div className="space-y-3">
          {imageUrl && (
            <div className="relative aspect-[63/88] w-full rounded-2xl overflow-hidden shadow-[0_16px_64px_rgba(0,0,0,0.5)]">
              <Image
                src={imageUrl}
                alt={card.name}
                fill
                className="object-cover"
                unoptimized
                priority
              />
            </div>
          )}
          <button
            onClick={() => setShowAddModal(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#7c5cfc] hover:bg-[#6a4de8] text-white text-sm font-semibold transition-all duration-200 active:scale-95"
          >
            <Plus size={14} /> Add to Collection
          </button>
        </div>

        {/* Card info */}
        <div className="space-y-5">
          <div>
            <div className="flex items-start gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-white tracking-tight">{card.name}</h1>
              {manaCost.length > 0 && (
                <div className="flex items-center gap-0.5 mt-1">
                  {manaCost.map((s, i) => <ManaSymbol key={i} symbol={s} />)}
                </div>
              )}
            </div>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ background: rarityColor(card.rarity) }} />
                <span className="text-sm text-zinc-400 capitalize">{card.rarity}</span>
              </div>
              <span className="text-zinc-600">·</span>
              <span className="text-sm text-zinc-400">{card.setName}</span>
              <span className="text-zinc-600">·</span>
              <span className="text-xs text-zinc-500 font-mono">#{card.collectorNumber}</span>
            </div>
          </div>

          {/* Type line */}
          {card.typeLine && (
            <p className="text-sm text-zinc-300 font-medium">{card.typeLine}</p>
          )}

          {/* Oracle text */}
          {card.oracleText && (
            <div className="bg-[#141418] border border-white/[0.06] rounded-xl p-4">
              <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">{card.oracleText}</p>
            </div>
          )}

          {/* P/T */}
          {card.power && card.toughness && (
            <p className="text-sm text-zinc-400">
              <span className="font-semibold text-white">{card.power}/{card.toughness}</span>
            </p>
          )}

          {/* Prices */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#141418] border border-white/[0.06] rounded-xl p-4">
              <p className="text-xs text-zinc-500 mb-1">Market Price</p>
              <p className="text-xl font-bold text-[#7c5cfc]">
                {card.priceUsd ? formatPrice(parseFloat(card.priceUsd)) : "—"}
              </p>
            </div>
            <div className="bg-[#141418] border border-white/[0.06] rounded-xl p-4">
              <p className="text-xs text-zinc-500 mb-1">Foil Price</p>
              <p className="text-xl font-bold text-[#c4a44a]">
                {card.priceUsdFoil ? formatPrice(parseFloat(card.priceUsdFoil)) : "—"}
              </p>
            </div>
          </div>

          {/* Artist */}
          {card.artist && (
            <p className="text-xs text-zinc-500">
              Illustrated by <span className="text-zinc-300">{card.artist}</span>
            </p>
          )}

          {/* Legalities */}
          {legalities && (
            <div>
              <p className="text-xs text-zinc-500 uppercase tracking-wider font-medium mb-3">Legality</p>
              <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                {LEGALITY_FORMATS.filter((f) => legalities[f]).map((format) => (
                  <div key={format} className="flex items-center justify-between">
                    <span className="text-xs text-zinc-400 capitalize">{format}</span>
                    <LegalityBadge status={legalities[format]} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add modal */}
      {showAddModal && card && (
        <AddToCollectionModal
          card={card as unknown as ScryfallCard}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </div>
  );
}
