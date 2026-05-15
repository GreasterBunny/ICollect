"use client";

import Image from "next/image";
import Link from "next/link";
import { cn, formatPrice, rarityColor } from "@/lib/utils";
import type { ScryfallCard } from "@/lib/scryfall";
import { getCardImageUri } from "@/lib/scryfall";
import { Plus } from "lucide-react";

interface Props {
  card: ScryfallCard;
  onAdd?: (card: ScryfallCard) => void;
  showPrice?: boolean;
  className?: string;
}

export function CardThumbnail({ card, onAdd, showPrice = true, className }: Props) {
  const imageUrl = getCardImageUri(card, "normal");
  const price = card.prices.usd;
  const rarityDot = rarityColor(card.rarity);

  return (
    <div
      className={cn(
        "group relative rounded-xl overflow-hidden bg-[#1c1c22] border border-white/[0.06] transition-all duration-200 hover:border-white/20 hover:shadow-[0_8px_32px_rgba(0,0,0,0.4)] hover:-translate-y-0.5",
        className
      )}
    >
      <Link href={`/cards/${card.id}`} className="block">
        <div className="relative aspect-[63/88] w-full overflow-hidden">
          <Image
            src={imageUrl}
            alt={card.name}
            fill
            sizes="(max-width: 768px) 50vw, 180px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            unoptimized
          />
          {/* gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
        </div>
      </Link>

      {showPrice && (
        <div className="px-2.5 py-2">
          <p className="text-xs font-medium text-zinc-200 truncate leading-tight">{card.name}</p>
          <div className="flex items-center justify-between mt-1">
            <div className="flex items-center gap-1.5">
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ background: rarityDot }}
              />
              <span className="text-[11px] text-zinc-500">{card.set.toUpperCase()}</span>
            </div>
            <span className="text-[11px] font-semibold text-[#7c5cfc]">
              {price ? formatPrice(parseFloat(price)) : "—"}
            </span>
          </div>
        </div>
      )}

      {onAdd && (
        <button
          onClick={() => onAdd(card)}
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#7c5cfc] hover:bg-[#6a4de8] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110 active:scale-95 shadow-lg"
          aria-label={`Add ${card.name} to collection`}
        >
          <Plus size={14} />
        </button>
      )}
    </div>
  );
}
