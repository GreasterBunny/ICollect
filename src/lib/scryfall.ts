// Scryfall API client with in-memory caching and rate limiting
const BASE_URL = "https://api.scryfall.com";

// Simple in-memory cache (server-side, per-instance)
const cache = new Map<string, { data: unknown; expiresAt: number }>();
const CACHE_TTL = 1000 * 60 * 60; // 1 hour

// Rate limiting: Scryfall asks for 50–100ms between requests
let lastRequestAt = 0;
const MIN_DELAY = 100;

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchScryfall<T>(path: string): Promise<T> {
  const cacheKey = path;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data as T;
  }

  const now = Date.now();
  const wait = MIN_DELAY - (now - lastRequestAt);
  if (wait > 0) await sleep(wait);
  lastRequestAt = Date.now();

  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "User-Agent": "iCollect/1.0" },
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    if (res.status === 404) return null as T;
    throw new Error(`Scryfall error ${res.status}: ${path}`);
  }

  const data = await res.json();
  cache.set(cacheKey, { data, expiresAt: Date.now() + CACHE_TTL });
  return data as T;
}

export interface ScryfallCard {
  id: string;
  oracle_id: string;
  name: string;
  set: string;
  set_name: string;
  collector_number: string;
  rarity: string;
  image_uris?: {
    small: string;
    normal: string;
    large: string;
    art_crop: string;
    border_crop: string;
  };
  card_faces?: Array<{
    name: string;
    image_uris?: {
      small: string;
      normal: string;
      large: string;
      art_crop: string;
    };
  }>;
  mana_cost?: string;
  type_line?: string;
  oracle_text?: string;
  power?: string;
  toughness?: string;
  colors?: string[];
  color_identity: string[];
  keywords: string[];
  legalities: Record<string, string>;
  artist?: string;
  flavor_text?: string;
  released_at?: string;
  prices: {
    usd?: string;
    usd_foil?: string;
    eur?: string;
    tix?: string;
  };
  scryfall_uri: string;
  prints_search_uri?: string;
  rulings_uri?: string;
  related_uris?: Record<string, string>;
}

export interface ScryfallSearchResponse {
  object: string;
  total_cards: number;
  has_more: boolean;
  next_page?: string;
  data: ScryfallCard[];
}

export async function searchCards(
  query: string,
  page = 1
): Promise<ScryfallSearchResponse | null> {
  if (!query.trim()) return null;
  const encoded = encodeURIComponent(query);
  return fetchScryfall<ScryfallSearchResponse>(
    `/cards/search?q=${encoded}&page=${page}&order=name`
  );
}

export async function getCardById(id: string): Promise<ScryfallCard | null> {
  return fetchScryfall<ScryfallCard>(`/cards/${id}`);
}

export async function getCardByName(name: string): Promise<ScryfallCard | null> {
  const encoded = encodeURIComponent(name);
  return fetchScryfall<ScryfallCard>(`/cards/named?exact=${encoded}`);
}

export async function getCardPrints(
  printsSearchUri: string
): Promise<ScryfallSearchResponse | null> {
  const path = printsSearchUri.replace(BASE_URL, "");
  return fetchScryfall<ScryfallSearchResponse>(path);
}

export async function autocompleteCards(query: string): Promise<string[]> {
  if (query.length < 2) return [];
  const encoded = encodeURIComponent(query);
  const res = await fetchScryfall<{ data: string[] }>(
    `/cards/autocomplete?q=${encoded}`
  );
  return res?.data ?? [];
}

export function getCardImageUri(
  card: ScryfallCard,
  size: "small" | "normal" | "large" | "art_crop" = "normal"
): string {
  if (card.image_uris) return card.image_uris[size] ?? card.image_uris.normal;
  if (card.card_faces?.[0]?.image_uris) {
    return card.card_faces[0].image_uris[size] ?? card.card_faces[0].image_uris.normal;
  }
  return "/card-placeholder.png";
}

export function scryfallCardToDb(card: ScryfallCard) {
  return {
    scryfallId: card.id,
    oracleId: card.oracle_id ?? null,
    name: card.name,
    setCode: card.set,
    setName: card.set_name,
    collectorNumber: card.collector_number,
    rarity: card.rarity,
    imageUri: card.image_uris?.normal ?? card.card_faces?.[0]?.image_uris?.normal ?? null,
    imageUriSmall: card.image_uris?.small ?? card.card_faces?.[0]?.image_uris?.small ?? null,
    imageUriLarge: card.image_uris?.large ?? card.card_faces?.[0]?.image_uris?.large ?? null,
    manaCost: card.mana_cost ?? null,
    typeLine: card.type_line ?? null,
    oracleText: card.oracle_text ?? null,
    power: card.power ?? null,
    toughness: card.toughness ?? null,
    colors: card.colors ?? [],
    colorIdentity: card.color_identity,
    keywords: card.keywords,
    legalities: card.legalities,
    artist: card.artist ?? null,
    flavorText: card.flavor_text ?? null,
    releasedAt: card.released_at ? new Date(card.released_at) : null,
    priceUsd: card.prices.usd ? parseFloat(card.prices.usd) : null,
    priceUsdFoil: card.prices.usd_foil ? parseFloat(card.prices.usd_foil) : null,
    priceEur: card.prices.eur ? parseFloat(card.prices.eur) : null,
    priceTix: card.prices.tix ? parseFloat(card.prices.tix) : null,
    scryfallUri: card.scryfall_uri,
    lastPricedAt: new Date(),
  };
}
