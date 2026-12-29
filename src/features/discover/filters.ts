import type { MaterialIconName } from "@/components/common/MaterialIcon";

import type { Restaurant } from "./types";

export const FILTER_IDS = [
  "super-fast",
  "under-149",
  "rating-4",
  "veg",
  "offers",
  "combos",
] as const;
export type FilterId = (typeof FILTER_IDS)[number];

export function isFilterId(value: unknown): value is FilterId {
  return typeof value === "string" && (FILTER_IDS as readonly string[]).includes(value);
}

export type FilterChipIcon =
  | { type: "material"; name: MaterialIconName; className: string }
  | { type: "rupee" }
  | { type: "veg" };

export interface FilterDefinition {
  id: FilterId;
  label: string;
  icon: FilterChipIcon;
  matches: (restaurant: Restaurant) => boolean;
}

export const FILTERS: FilterDefinition[] = [
  {
    id: "super-fast",
    label: "Super Fast",
    icon: { type: "material", name: "bolt", className: "text-star" },
    matches: (r) => r.etaMaxMinutes <= 20,
  },
  {
    id: "under-149",
    label: "Under ₹149",
    icon: { type: "rupee" },
    matches: (r) => r.priceForOne < 149,
  },
  {
    id: "rating-4",
    label: "4.0+",
    icon: { type: "material", name: "star", className: "text-star" },
    matches: (r) => r.rating >= 4,
  },
  { id: "veg", label: "Veg Only", icon: { type: "veg" }, matches: (r) => r.isVeg },
  {
    id: "offers",
    label: "Offers",
    icon: { type: "material", name: "verified", className: "text-primary" },
    matches: (r) => r.offer !== null,
  },
  {
    id: "combos",
    label: "Combos",
    icon: { type: "material", name: "lunch_dining", className: "text-coin" },
    matches: (r) => r.offer?.kind === "combo",
  },
];

/** Discover's URL state: search text, active filter chips and the picked craving. */
export interface DiscoverSearch {
  q?: string;
  filters?: FilterId[];
  category?: string;
}

/** Reads raw URL params; anything unrecognised is dropped rather than rejected. */
export function parseDiscoverSearch(raw: Record<string, unknown>): DiscoverSearch {
  const out: DiscoverSearch = {};
  const q = raw["q"];
  if (typeof q === "string" && q.length > 0) out.q = q;
  else if (typeof q === "number") out.q = String(q);

  const filters = raw["filters"];
  if (Array.isArray(filters)) {
    const valid = FILTER_IDS.filter((id) => filters.includes(id));
    if (valid.length > 0) out.filters = [...valid];
  }

  const category = raw["category"];
  if (typeof category === "string" && category.length > 0) out.category = category;
  return out;
}

export function toggleFilter(search: DiscoverSearch, id: FilterId): DiscoverSearch {
  const current = search.filters ?? [];
  const next = current.includes(id)
    ? current.filter((item) => item !== id)
    : FILTER_IDS.filter((item) => item === id || current.includes(item));
  const { filters: _filters, ...rest } = search;
  return next.length > 0 ? { ...rest, filters: [...next] } : rest;
}

export function toggleCategory(search: DiscoverSearch, id: string): DiscoverSearch {
  const { category, ...rest } = search;
  return category === id ? rest : { ...rest, category: id };
}

export function setQuery(search: DiscoverSearch, q: string): DiscoverSearch {
  const { q: _q, ...rest } = search;
  return q.length > 0 ? { ...rest, q } : rest;
}

export function hasActiveSearch(search: DiscoverSearch): boolean {
  return Boolean(search.q?.trim() || search.filters?.length || search.category);
}

export function filterRestaurants(restaurants: Restaurant[], search: DiscoverSearch): Restaurant[] {
  const term = search.q?.trim().toLowerCase() ?? "";
  const active = FILTERS.filter((filter) => search.filters?.includes(filter.id));

  return restaurants.filter((restaurant) => {
    if (search.category && !restaurant.categoryIds.includes(search.category)) return false;
    if (!active.every((filter) => filter.matches(restaurant))) return false;
    if (!term) return true;
    const haystack = [
      restaurant.name,
      restaurant.popularDish ?? "",
      restaurant.featuredDish.name,
      restaurant.offer?.label ?? "",
      ...restaurant.categoryIds,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(term);
  });
}
