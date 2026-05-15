export type { ScryfallCard, ScryfallSearchResponse } from "@/lib/scryfall";

export interface CollectionCardWithCard {
  id: string;
  collectionId: string;
  scryfallId: string;
  quantity: number;
  foilQuantity: number;
  condition: CardCondition;
  language: string;
  purchasePrice: string | null;
  notes: string | null;
  addedAt: string;
  updatedAt: string;
  card: CardData;
}

export interface CardData {
  scryfallId: string;
  name: string;
  setCode: string;
  setName: string;
  collectorNumber: string;
  rarity: string;
  imageUri: string | null;
  imageUriSmall: string | null;
  imageUriLarge: string | null;
  manaCost: string | null;
  typeLine: string | null;
  colors: string[];
  priceUsd: string | null;
  priceUsdFoil: string | null;
  artist: string | null;
  lastPricedAt: string | null;
}

export interface CollectionStats {
  totalCards: number;
  totalValue: number;
  foilValue: number;
  uniqueCards: number;
  topCards: CollectionCardWithCard[];
  recentCards: CollectionCardWithCard[];
}

export interface BinderWithCount {
  id: string;
  name: string;
  description: string | null;
  type: BinderType;
  color: string | null;
  icon: string | null;
  createdAt: string;
  _count: { cards: number };
}

export type CardCondition =
  | "MINT"
  | "NEAR_MINT"
  | "LIGHTLY_PLAYED"
  | "MODERATELY_PLAYED"
  | "HEAVILY_PLAYED"
  | "DAMAGED";

export type BinderType = "BINDER" | "DECK_BOX" | "FOLDER" | "WISHLIST";

export type SortField =
  | "name"
  | "priceUsd"
  | "priceUsdFoil"
  | "quantity"
  | "addedAt"
  | "rarity"
  | "setCode";

export type SortDirection = "asc" | "desc";
