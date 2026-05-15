import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(
  price: number | string | null | undefined,
  currency = "USD"
): string {
  if (price == null) return "—";
  const num = typeof price === "string" ? parseFloat(price) : price;
  if (isNaN(num)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}

export function rarityColor(rarity: string): string {
  switch (rarity.toLowerCase()) {
    case "mythic":
      return "#e87c33";
    case "rare":
      return "#c4a44a";
    case "uncommon":
      return "#8fa3b1";
    default:
      return "#b8b8b8";
  }
}

export function conditionLabel(condition: string): string {
  const map: Record<string, string> = {
    MINT: "M",
    NEAR_MINT: "NM",
    LIGHTLY_PLAYED: "LP",
    MODERATELY_PLAYED: "MP",
    HEAVILY_PLAYED: "HP",
    DAMAGED: "DMG",
  };
  return map[condition] ?? condition;
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
