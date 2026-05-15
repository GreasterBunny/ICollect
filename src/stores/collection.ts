import { create } from "zustand";
import type { SortField, SortDirection } from "@/types";

interface CollectionStore {
  sortField: SortField;
  sortDirection: SortDirection;
  filterRarity: string[];
  filterColors: string[];
  searchQuery: string;
  setSortField: (field: SortField) => void;
  setSortDirection: (dir: SortDirection) => void;
  toggleSort: (field: SortField) => void;
  setFilterRarity: (rarities: string[]) => void;
  setFilterColors: (colors: string[]) => void;
  setSearchQuery: (q: string) => void;
  resetFilters: () => void;
}

export const useCollectionStore = create<CollectionStore>((set, get) => ({
  sortField: "addedAt",
  sortDirection: "desc",
  filterRarity: [],
  filterColors: [],
  searchQuery: "",

  setSortField: (field) => set({ sortField: field }),
  setSortDirection: (dir) => set({ sortDirection: dir }),

  toggleSort: (field) => {
    const { sortField, sortDirection } = get();
    if (sortField === field) {
      set({ sortDirection: sortDirection === "asc" ? "desc" : "asc" });
    } else {
      set({ sortField: field, sortDirection: "desc" });
    }
  },

  setFilterRarity: (rarities) => set({ filterRarity: rarities }),
  setFilterColors: (colors) => set({ filterColors: colors }),
  setSearchQuery: (q) => set({ searchQuery: q }),

  resetFilters: () =>
    set({
      sortField: "addedAt",
      sortDirection: "desc",
      filterRarity: [],
      filterColors: [],
      searchQuery: "",
    }),
}));
