import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { BinderWithCount } from "@/types";

export function useBinders() {
  return useQuery<BinderWithCount[]>({
    queryKey: ["binders"],
    queryFn: async () => {
      const res = await fetch("/api/binders");
      if (!res.ok) throw new Error("Failed to fetch binders");
      return res.json();
    },
  });
}

export function useBinder(id: string) {
  return useQuery({
    queryKey: ["binder", id],
    queryFn: async () => {
      const res = await fetch(`/api/binders/${id}`);
      if (!res.ok) throw new Error("Binder not found");
      return res.json();
    },
    enabled: !!id,
  });
}

export function useCreateBinder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { name: string; description?: string; type?: string; color?: string }) => {
      const res = await fetch("/api/binders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create binder");
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["binders"] }),
  });
}

export function useDeleteBinder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/binders/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete binder");
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["binders"] }),
  });
}
