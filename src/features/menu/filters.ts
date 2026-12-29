import type { RestaurantMenuSection } from "./types";

/** "Pocket Deals" are dishes priced under this. */
export const POCKET_DEAL_LIMIT = 149;

/** Menu search and chips, kept in the URL. */
export interface MenuSearch {
  q?: string;
  veg?: boolean;
  best?: boolean;
  pocket?: boolean;
  section?: string;
}

export function parseMenuSearch(raw: Record<string, unknown>): MenuSearch {
  const search: MenuSearch = {};
  if (typeof raw["q"] === "string" && raw["q"]) search.q = raw["q"];
  if (raw["veg"] === true) search.veg = true;
  if (raw["best"] === true) search.best = true;
  if (raw["pocket"] === true) search.pocket = true;
  if (typeof raw["section"] === "string" && raw["section"]) search.section = raw["section"];
  return search;
}

/** Applies every active filter and drops sections left with no dishes. */
export function filterMenu(
  sections: RestaurantMenuSection[],
  search: MenuSearch,
): RestaurantMenuSection[] {
  const query = search.q?.trim().toLowerCase() ?? "";
  return sections
    .filter((section) => !search.section || section.id === search.section)
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) =>
          (!search.veg || item.isVeg) &&
          (!search.best || item.badge === "bestseller") &&
          (!search.pocket || item.price < POCKET_DEAL_LIMIT) &&
          (!query || `${item.name} ${item.description ?? ""}`.toLowerCase().includes(query)),
      ),
    }))
    .filter((section) => section.items.length > 0);
}
