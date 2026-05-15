"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCollection, useRemoveCard } from "@/hooks/useCollection";
import { useCollectionStore } from "@/stores/collection";
import { formatPrice, rarityColor, conditionLabel } from "@/lib/utils";
import type { SortField, CollectionCardWithCard } from "@/types";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Trash2,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const SORT_COLS: { field: SortField; label: string }[] = [
  { field: "name", label: "Card" },
  { field: "setCode", label: "Set" },
  { field: "rarity", label: "Rarity" },
  { field: "priceUsd", label: "Price" },
  { field: "quantity", label: "Qty" },
  { field: "addedAt", label: "Added" },
];

function SortIcon({ field, active, dir }: { field: SortField; active: boolean; dir: "asc" | "desc" }) {
  if (!active) return <ArrowUpDown size={12} className="text-zinc-600" />;
  return dir === "asc" ? <ArrowUp size={12} className="text-[#7c5cfc]" /> : <ArrowDown size={12} className="text-[#7c5cfc]" />;
}

export function CollectionClient() {
  const [page, setPage] = useState(1);
  const { sortField, sortDirection, searchQuery, toggleSort, setSearchQuery } = useCollectionStore();
  const { data, isLoading } = useCollection(sortField, sortDirection, page, searchQuery);
  const removeCard = useRemoveCard();
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const totalPages = data ? Math.ceil(data.total / data.limit) : 1;

  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    setSearchQuery(e.target.value);
    setPage(1);
  }

  async function handleDelete(id: string) {
    await removeCard.mutateAsync(id);
    setConfirmDelete(null);
  }

  return (
    <div className="max-w-6xl space-y-5">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-52">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Filter collection..."
            className="w-full pl-9 pr-4 py-2 bg-[#141418] border border-white/[0.08] rounded-lg text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#7c5cfc]/50 transition-colors"
          />
        </div>
        {data && (
          <p className="text-xs text-zinc-500 shrink-0">
            {data.total.toLocaleString()} cards
          </p>
        )}
      </div>

      {/* Table */}
      <div className="bg-[#141418] border border-white/[0.06] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                {SORT_COLS.map(({ field, label }) => (
                  <th
                    key={field}
                    className="px-4 py-3 text-left"
                  >
                    <button
                      onClick={() => { toggleSort(field); setPage(1); }}
                      className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
                    >
                      {label}
                      <SortIcon field={field} active={sortField === field} dir={sortDirection} />
                    </button>
                  </th>
                ))}
                <th className="px-4 py-3 w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {isLoading &&
                Array.from({ length: 12 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="skeleton h-4 rounded w-full" />
                      </td>
                    ))}
                  </tr>
                ))}

              {!isLoading && data?.cards.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-zinc-500">
                    No cards found.{" "}
                    <Link href="/search" className="text-[#7c5cfc] hover:underline">
                      Search and add some!
                    </Link>
                  </td>
                </tr>
              )}

              {!isLoading &&
                data?.cards.map((entry: CollectionCardWithCard) => (
                  <tr
                    key={entry.id}
                    className="hover:bg-white/[0.02] transition-colors group"
                  >
                    {/* Card */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative w-8 h-11 rounded-md overflow-hidden shrink-0">
                          {entry.card.imageUriSmall && (
                            <Image
                              src={entry.card.imageUriSmall}
                              alt={entry.card.name}
                              fill
                              className="object-cover"
                              unoptimized
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/cards/${entry.scryfallId}`}
                            className="text-sm text-zinc-200 font-medium hover:text-white transition-colors truncate block max-w-[180px]"
                          >
                            {entry.card.name}
                          </Link>
                          <p className="text-xs text-zinc-500 truncate">{entry.card.typeLine}</p>
                        </div>
                      </div>
                    </td>
                    {/* Set */}
                    <td className="px-4 py-3">
                      <span className="text-xs text-zinc-400 font-mono">{entry.card.setCode.toUpperCase()}</span>
                    </td>
                    {/* Rarity */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ background: rarityColor(entry.card.rarity) }} />
                        <span className="text-xs text-zinc-400 capitalize">{entry.card.rarity}</span>
                      </div>
                    </td>
                    {/* Price */}
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm font-semibold text-[#7c5cfc]">
                          {entry.card.priceUsd ? formatPrice(parseFloat(entry.card.priceUsd)) : "—"}
                        </p>
                        {entry.foilQuantity > 0 && entry.card.priceUsdFoil && (
                          <p className="text-xs text-zinc-500">
                            ✦ {formatPrice(parseFloat(entry.card.priceUsdFoil))}
                          </p>
                        )}
                      </div>
                    </td>
                    {/* Qty */}
                    <td className="px-4 py-3">
                      <div className="text-sm text-zinc-300">
                        {entry.quantity > 0 && <span>{entry.quantity}</span>}
                        {entry.foilQuantity > 0 && (
                          <span className="text-zinc-500 ml-1">+{entry.foilQuantity}✦</span>
                        )}
                      </div>
                    </td>
                    {/* Added */}
                    <td className="px-4 py-3">
                      <span className="text-xs text-zinc-500">
                        {new Date(entry.addedAt).toLocaleDateString()}
                      </span>
                    </td>
                    {/* Delete */}
                    <td className="px-4 py-3">
                      {confirmDelete === entry.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleDelete(entry.id)}
                            className="text-xs text-red-400 hover:text-red-300 font-medium px-1.5 py-0.5 rounded hover:bg-red-500/10 transition-colors"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setConfirmDelete(null)}
                            className="text-xs text-zinc-500 hover:text-zinc-300 px-1.5 py-0.5 rounded transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDelete(entry.id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-500/10 text-zinc-500 hover:text-red-400 transition-all"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-white/[0.06]">
            <span className="text-xs text-zinc-500">
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg border border-white/[0.06] hover:border-white/20 text-zinc-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-1.5 rounded-lg border border-white/[0.06] hover:border-white/20 text-zinc-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
