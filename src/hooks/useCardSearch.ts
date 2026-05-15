import { useQuery } from "@tanstack/react-query";
import type { ScryfallSearchResponse } from "@/types";

export function useCardSearch(query: string, page = 1) {
  return useQuery<ScryfallSearchResponse>({
    queryKey: ["card-search", query, page],
    queryFn: async () => {
      const params = new URLSearchParams({ q: query, page: String(page) });
      const res = await fetch(`/api/cards/search?${params}`);
      if (!res.ok) throw new Error("Search failed");
      return res.json();
    },
    enabled: query.trim().length > 1,
    staleTime: 1000 * 60 * 5,
    placeholderData: (prev) => prev,
  });
}

export function useCard(id: string) {
  return useQuery({
    queryKey: ["card", id],
    queryFn: async () => {
      const res = await fetch(`/api/cards/${id}`);
      if (!res.ok) throw new Error("Card not found");
      return res.json();
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 60,
  });
}
