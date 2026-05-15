"use client";

import { useState } from "react";
import Image from "next/image";
import { X, Loader2 } from "lucide-react";
import { useAddCard } from "@/hooks/useCollection";
import { getCardImageUri } from "@/lib/scryfall";
import { formatPrice } from "@/lib/utils";
import type { ScryfallCard } from "@/lib/scryfall";

const CONDITIONS = [
  { value: "MINT", label: "Mint (M)" },
  { value: "NEAR_MINT", label: "Near Mint (NM)" },
  { value: "LIGHTLY_PLAYED", label: "Lightly Played (LP)" },
  { value: "MODERATELY_PLAYED", label: "Moderately Played (MP)" },
  { value: "HEAVILY_PLAYED", label: "Heavily Played (HP)" },
  { value: "DAMAGED", label: "Damaged (DMG)" },
];

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "ja", label: "Japanese" },
  { value: "de", label: "German" },
  { value: "fr", label: "French" },
  { value: "es", label: "Spanish" },
  { value: "it", label: "Italian" },
  { value: "pt", label: "Portuguese" },
  { value: "ko", label: "Korean" },
  { value: "ru", label: "Russian" },
  { value: "zhs", label: "Simplified Chinese" },
  { value: "zht", label: "Traditional Chinese" },
];

interface Props {
  card: ScryfallCard;
  onClose: () => void;
  onSuccess?: () => void;
}

export function AddToCollectionModal({ card, onClose, onSuccess }: Props) {
  const [quantity, setQuantity] = useState(1);
  const [foilQuantity, setFoilQuantity] = useState(0);
  const [condition, setCondition] = useState("NEAR_MINT");
  const [language, setLanguage] = useState("en");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [notes, setNotes] = useState("");
  const [success, setSuccess] = useState(false);

  const addCard = useAddCard();
  const imageUrl = getCardImageUri(card, "normal");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await addCard.mutateAsync({
      scryfallId: card.id,
      quantity,
      foilQuantity,
      condition,
      language,
      purchasePrice: purchasePrice || undefined,
      notes: notes || undefined,
    });
    setSuccess(true);
    setTimeout(() => {
      onSuccess?.();
      onClose();
    }, 800);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md bg-[#1c1c22] border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
          <h2 className="text-sm font-semibold text-white">Add to Collection</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        {/* Card preview */}
        <div className="flex items-center gap-4 px-5 py-4 bg-[#141418]/60">
          <div className="relative w-12 h-16 rounded-lg overflow-hidden shrink-0 shadow-lg">
            <Image src={imageUrl} alt={card.name} fill className="object-cover" unoptimized />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{card.name}</p>
            <p className="text-xs text-zinc-400 mt-0.5">{card.set_name} · {card.rarity}</p>
            {card.prices.usd && (
              <p className="text-xs text-[#7c5cfc] font-medium mt-1">
                {formatPrice(parseFloat(card.prices.usd))}
                {card.prices.usd_foil && ` · Foil ${formatPrice(parseFloat(card.prices.usd_foil))}`}
              </p>
            )}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs text-zinc-400 mb-1 block">Qty (Regular)</span>
              <input
                type="number"
                min={0}
                max={99}
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                className="w-full bg-[#141418] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#7c5cfc]/50 transition-colors"
              />
            </label>
            <label className="block">
              <span className="text-xs text-zinc-400 mb-1 block">Qty (Foil)</span>
              <input
                type="number"
                min={0}
                max={99}
                value={foilQuantity}
                onChange={(e) => setFoilQuantity(parseInt(e.target.value) || 0)}
                className="w-full bg-[#141418] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#7c5cfc]/50 transition-colors"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs text-zinc-400 mb-1 block">Condition</span>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full bg-[#141418] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#7c5cfc]/50 transition-colors"
              >
                {CONDITIONS.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs text-zinc-400 mb-1 block">Language</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full bg-[#141418] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#7c5cfc]/50 transition-colors"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.value} value={l.value}>{l.label}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="block">
            <span className="text-xs text-zinc-400 mb-1 block">Purchase Price (optional)</span>
            <input
              type="number"
              step="0.01"
              min={0}
              placeholder="0.00"
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(e.target.value)}
              className="w-full bg-[#141418] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#7c5cfc]/50 transition-colors"
            />
          </label>

          <button
            type="submit"
            disabled={addCard.isPending || success || (quantity === 0 && foilQuantity === 0)}
            className="w-full py-2.5 rounded-xl bg-[#7c5cfc] hover:bg-[#6a4de8] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 active:scale-95"
          >
            {addCard.isPending ? (
              <><Loader2 size={14} className="animate-spin" /> Adding...</>
            ) : success ? (
              "Added ✓"
            ) : (
              "Add to Collection"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
