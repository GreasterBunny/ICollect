import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { CollectionCardWithCard, SortField, SortDirection } from "@/types";

interface CollectionResponse {
  cards: CollectionCardWithCard[];
  total: number;
  page: number;
  limit: number;
}

interface AddCardPayload {
  scryfallId: string;
  quantity?: number;
  foilQuantity?: number;
  condition?: string;
  language?: string;
  purchasePrice?: string;
  notes?: string;
}

interface UpdateCardPayload {
  id: string;
  quantity?: number;
  foilQuantity?: number;
  condition?: string;
  notes?: string;
}

async function fetchCollection(
  sort: SortField,
  dir: SortDirection,
  page: number,
  search: string
): Promise<CollectionResponse> {
  const params = new URLSearchParams({
    sort,
    dir,
    page: String(page),
    limit: "50",
    ...(search ? { q: search } : {}),
  });
  const res = await fetch(`/api/collection?${params}`);
  if (!res.ok) throw new Error("Failed to fetch collection");
  return res.json();
}

export function useCollection(
  sort: SortField = "addedAt",
  dir: SortDirection = "desc",
  page = 1,
  search = ""
) {
  return useQuery({
    queryKey: ["collection", sort, dir, page, search],
    queryFn: () => fetchCollection(sort, dir, page, search),
  });
}

export function useCollectionStats() {
  return useQuery({
    queryKey: ["collection-stats"],
    queryFn: async () => {
      const res = await fetch("/api/collection/stats");
      if (!res.ok) throw new Error("Failed to fetch stats");
      return res.json();
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useAddCard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: AddCardPayload) => {
      const res = await fetch("/api/collection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to add card");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["collection"] });
      qc.invalidateQueries({ queryKey: ["collection-stats"] });
    },
  });
}

export function useUpdateCard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: UpdateCardPayload) => {
      const res = await fetch(`/api/collection/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update card");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["collection"] });
      qc.invalidateQueries({ queryKey: ["collection-stats"] });
    },
  });
}

export function useRemoveCard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/collection/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to remove card");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["collection"] });
      qc.invalidateQueries({ queryKey: ["collection-stats"] });
    },
  });
}
