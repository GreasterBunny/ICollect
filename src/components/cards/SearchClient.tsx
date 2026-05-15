"use client";

import { useState, useCallback, useRef } from "react";
import { Search, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { useCardSearch } from "@/hooks/useCardSearch";
import { CardThumbnail } from "./CardThumbnail";
import { AddToCollectionModal } from "./AddToCollectionModal";
import { debounce } from "@/lib/utils";
import type { ScryfallCard } from "@/lib/scryfall";

export function SearchClient() {
  const [inputValue, setInputValue] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selectedCard, setSelectedCard] = useState<ScryfallCard | null>(null);

  const debouncedSearch = useCallback(
    debounce((...args: unknown[]) => {
      const q = args[0] as string;
      setQuery(q);
      setPage(1);
    }, 350),
    []
  );

  function handleInput(e: React.ChangeEvent<HTMLInputElement>) {
    setInputValue(e.target.value);
    debouncedSearch(e.target.value);
  }

  const { data, isLoading, isFetching } = useCardSearch(query, page);

  return (
    <div className="max-w-6xl space-y-6">
      {/* Search bar */}
      <div className="relative">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
        <input
          type="text"
          value={inputValue}
          onChange={handleInput}
          placeholder="Search by card name, set, type..."
          className="w-full pl-10 pr-4 py-3 bg-[#141418] border border-white/[0.08] rounded-xl text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#7c5cfc]/50 transition-colors"
          autoFocus
        />
        {isFetching && (
          <Loader2 size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 animate-spin" />
        )}
      </div>

      {/* Results count */}
      {data && query && (
        <p className="text-xs text-zinc-500">
          {data.total_cards.toLocaleString()} results for &ldquo;{query}&rdquo;
        </p>
      )}

      {/* Empty state */}
      {!query && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#7c5cfc]/10 flex items-center justify-center mb-4">
            <Search size={24} className="text-[#7c5cfc]" />
          </div>
          <p className="text-zinc-300 font-medium">Search for any MTG card</p>
          <p className="text-sm text-zinc-500 mt-1">Try &ldquo;Black Lotus&rdquo; or &ldquo;Lightning Bolt&rdquo;</p>
        </div>
      )}

      {/* Loading skeleton */}
      {isLoading && query && (
        <div className="card-grid">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="skeleton aspect-[63/88] rounded-xl" />
          ))}
        </div>
      )}

      {/* Results */}
      {!isLoading && data?.data && (
        <div className="card-grid">
          {data.data.map((card) => (
            <CardThumbnail
              key={card.id}
              card={card}
              onAdd={setSelectedCard}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {data && (data.has_more || page > 1) && (
        <div className="flex items-center justify-center gap-3 pt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#141418] border border-white/[0.06] text-sm text-zinc-300 hover:text-white hover:border-white/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft size={14} /> Prev
          </button>
          <span className="text-sm text-zinc-500">Page {page}</span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={!data.has_more}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#141418] border border-white/[0.06] text-sm text-zinc-300 hover:text-white hover:border-white/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            Next <ChevronRight size={14} />
          </button>
        </div>
      )}

      {/* Add to collection modal */}
      {selectedCard && (
        <AddToCollectionModal
          card={selectedCard}
          onClose={() => setSelectedCard(null)}
        />
      )}
    </div>
  );
}
