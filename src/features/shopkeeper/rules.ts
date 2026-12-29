import type { RackSize, ShelfItem, ShopApplication, StockFilter } from "./types";

export const RACK_OPTIONS: { id: RackSize; label: string }[] = [
  { id: "small", label: "1 Rack (Small)" },
  { id: "medium", label: "2 Racks (Medium)" },
  { id: "large", label: "3+ Racks (Large)" },
];

/** The Partner ID as typed, trimmed; null when nothing was typed. The backend checks it. */
export function shopLoginId(input: string): string | null {
  const cleaned = input.trim().slice(0, 40);
  return cleaned.length > 0 ? cleaned : null;
}

/** Keeps only the digits of a typed mobile number, at most ten. */
export function mobileDigits(input: string): string {
  return input.replace(/\D/g, "").slice(0, 10);
}

/** First problem with an application, or null when it can be sent. */
export function applicationProblem(application: ShopApplication): string | null {
  if (application.shopName.trim().length === 0) return "Enter your shop name.";
  if (application.ownerName.trim().length === 0) return "Enter the owner's full name.";
  if (mobileDigits(application.mobile).length !== 10) return "Enter a 10-digit mobile number.";
  if (application.location.trim().length === 0) return "Enter your shop location or gate.";
  return null;
}

/** "02:45" for 165 seconds. */
export function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(Math.floor(safe / 60))}:${pad(safe % 60)}`;
}

/** Whole-number share of `done` out of `total`, 0 when there is nothing to do. */
export function progressPercent(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((Math.min(done, total) / total) * 100);
}

/** A shelf item is low once a quarter or less of its space is filled. */
export function isLowStock(item: Pick<ShelfItem, "units" | "capacity">): boolean {
  return item.capacity > 0 && item.units / item.capacity <= 0.25;
}

export const STOCK_FILTERS: StockFilter[] = ["all", "low", "restock", "fast"];

export function isStockFilter(value: unknown): value is StockFilter {
  return typeof value === "string" && (STOCK_FILTERS as string[]).includes(value);
}

/** Shelf items matching the chosen chip and the typed search (name or rack). */
export function filterShelfItems(
  items: ShelfItem[],
  filter: StockFilter,
  query: string,
): ShelfItem[] {
  const needle = query.trim().toLowerCase();
  return items.filter((item) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "low" && isLowStock(item)) ||
      (filter === "restock" && item.restockRequested) ||
      (filter === "fast" && item.fastMoving);
    const matchesQuery =
      needle.length === 0 || `${item.name} ${item.place}`.toLowerCase().includes(needle);
    return matchesFilter && matchesQuery;
  });
}

export interface StockSearch {
  q?: string;
  filter?: Exclude<StockFilter, "all">;
}

/** Reads the shelf-stock search from the address bar, dropping anything unknown. */
export function parseStockSearch(raw: Record<string, unknown>): StockSearch {
  const search: StockSearch = {};
  const q = raw["q"];
  if (typeof q === "string" && q.trim().length > 0) search.q = q.slice(0, 60);
  const filter = raw["filter"];
  if (isStockFilter(filter) && filter !== "all") search.filter = filter;
  return search;
}
