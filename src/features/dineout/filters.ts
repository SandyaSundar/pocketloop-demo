import type { DineoutRestaurant } from "./types";

export const DINEOUT_FILTER_IDS = [
  "near",
  "coins",
  "up-to-50",
  "student",
  "buffet",
  "cafe",
] as const;
export type DineoutFilterId = (typeof DINEOUT_FILTER_IDS)[number];

export const DINEOUT_FILTERS: {
  id: DineoutFilterId;
  label: string;
  matches: (restaurant: DineoutRestaurant) => boolean;
}[] = [
  { id: "near", label: "Near Campus (<1.2 km)", matches: (r) => r.distanceKm < 1.2 },
  { id: "coins", label: "Coins Accepted", matches: (r) => r.coinNote !== null },
  {
    id: "up-to-50",
    label: "Up to 50% OFF",
    matches: (r) => r.discountPercent > 0 && r.discountPercent <= 50,
  },
  { id: "student", label: "Student Discounts", matches: (r) => r.studentDiscount },
  { id: "buffet", label: "Buffets", matches: (r) => r.buffet },
  { id: "cafe", label: "Cafes", matches: (r) => r.cafe },
];

export interface DineoutSearch {
  q?: string;
  filters?: DineoutFilterId[];
}

export function parseDineoutSearch(raw: Record<string, unknown>): DineoutSearch {
  const out: DineoutSearch = {};
  const q = raw["q"];
  if (typeof q === "string" && q.length > 0) out.q = q;
  else if (typeof q === "number") out.q = String(q);

  const filters = raw["filters"];
  if (Array.isArray(filters)) {
    const valid = DINEOUT_FILTER_IDS.filter((id) => filters.includes(id));
    if (valid.length > 0) out.filters = [...valid];
  }
  return out;
}

export function toggleDineoutFilter(search: DineoutSearch, id: DineoutFilterId): DineoutSearch {
  const current = search.filters ?? [];
  const next = DINEOUT_FILTER_IDS.filter((item) =>
    item === id ? !current.includes(id) : current.includes(item),
  );
  const { filters: _filters, ...rest } = search;
  return next.length > 0 ? { ...rest, filters: [...next] } : rest;
}

export function setDineoutQuery(search: DineoutSearch, q: string): DineoutSearch {
  const { q: _q, ...rest } = search;
  return q.length > 0 ? { ...rest, q } : rest;
}

export function filterDineout(
  restaurants: DineoutRestaurant[],
  search: DineoutSearch,
): DineoutRestaurant[] {
  const term = search.q?.trim().toLowerCase() ?? "";
  const active = DINEOUT_FILTERS.filter((filter) => search.filters?.includes(filter.id));
  return restaurants.filter(
    (restaurant) =>
      active.every((filter) => filter.matches(restaurant)) &&
      `${restaurant.name} ${restaurant.area} ${restaurant.cafe ? "cafe" : ""}`
        .toLowerCase()
        .includes(term),
  );
}
