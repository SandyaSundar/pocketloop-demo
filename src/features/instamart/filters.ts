import type { MaterialIconName } from "@/components/common/MaterialIcon";

import type { Product } from "./types";

export const INSTAMART_FILTER_IDS = [
  "fast",
  "under-99",
  "rating-4-5",
  "pool-deals",
  "late-night",
  "snacks",
  "drinks",
] as const;
export type InstamartFilterId = (typeof INSTAMART_FILTER_IDS)[number];

export interface InstamartFilter {
  id: InstamartFilterId;
  label: string;
  /** Resting look from the reference: tinted, solid orange or plain. */
  tone: "tint" | "solid" | "plain";
  icon?: { name: MaterialIconName; className: string };
  matches: (product: Product) => boolean;
}

export const INSTAMART_FILTERS: InstamartFilter[] = [
  {
    id: "fast",
    label: "10-15 Mins",
    tone: "tint",
    icon: { name: "bolt", className: "text-primary" },
    matches: (p) => p.deliveryMinutes <= 15,
  },
  { id: "under-99", label: "Under ₹99", tone: "plain", matches: (p) => p.price < 99 },
  {
    id: "rating-4-5",
    label: "4.5+",
    tone: "plain",
    icon: { name: "star", className: "text-star" },
    matches: (p) => p.rating >= 4.5,
  },
  { id: "pool-deals", label: "Pool Deals", tone: "solid", matches: (p) => p.poolPrice !== null },
  { id: "late-night", label: "Late Night", tone: "plain", matches: (p) => p.lateNight },
  {
    id: "snacks",
    label: "Snacks",
    tone: "plain",
    matches: (p) => p.categoryIds.includes("chips-snacks"),
  },
  {
    id: "drinks",
    label: "Drinks",
    tone: "plain",
    matches: (p) => p.categoryIds.includes("drinks-soda"),
  },
];

/** Instamart's URL state: search text, active filter chips and the picked category. */
export interface InstamartSearch {
  q?: string;
  filters?: InstamartFilterId[];
  category?: string;
}

/** Reads raw URL params; anything unrecognised is dropped rather than rejected. */
export function parseInstamartSearch(raw: Record<string, unknown>): InstamartSearch {
  const out: InstamartSearch = {};
  const q = raw["q"];
  if (typeof q === "string" && q.length > 0) out.q = q;
  else if (typeof q === "number") out.q = String(q);

  const filters = raw["filters"];
  if (Array.isArray(filters)) {
    const valid = INSTAMART_FILTER_IDS.filter((id) => filters.includes(id));
    if (valid.length > 0) out.filters = [...valid];
  }

  const category = raw["category"];
  if (typeof category === "string" && category.length > 0) out.category = category;
  return out;
}

export function toggleFilter(search: InstamartSearch, id: InstamartFilterId): InstamartSearch {
  const current = search.filters ?? [];
  const next = current.includes(id)
    ? current.filter((item) => item !== id)
    : INSTAMART_FILTER_IDS.filter((item) => item === id || current.includes(item));
  const { filters: _filters, ...rest } = search;
  return next.length > 0 ? { ...rest, filters: [...next] } : rest;
}

export function toggleCategory(search: InstamartSearch, id: string): InstamartSearch {
  const { category, ...rest } = search;
  return category === id ? rest : { ...rest, category: id };
}

export function setQuery(search: InstamartSearch, q: string): InstamartSearch {
  const { q: _q, ...rest } = search;
  return q.length > 0 ? { ...rest, q } : rest;
}

export function hasActiveSearch(search: InstamartSearch): boolean {
  return Boolean(search.q?.trim() || search.filters?.length || search.category);
}

export function filterProducts(products: Product[], search: InstamartSearch): Product[] {
  const term = search.q?.trim().toLowerCase() ?? "";
  const active = INSTAMART_FILTERS.filter((filter) => search.filters?.includes(filter.id));

  return products.filter((product) => {
    if (search.category && !product.categoryIds.includes(search.category)) return false;
    if (!active.every((filter) => filter.matches(product))) return false;
    if (!term) return true;
    const haystack = [product.name, product.promo?.label ?? "", ...product.categoryIds]
      .join(" ")
      .toLowerCase();
    return haystack.includes(term);
  });
}
