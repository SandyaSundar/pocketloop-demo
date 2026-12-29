import { describe, expect, it } from "vitest";

import { filterRestaurants, parseDiscoverSearch, toggleFilter } from "@/features/discover/filters";
import type { Restaurant } from "@/features/discover/types";

function restaurant(overrides: Partial<Restaurant> & { id: string }): Restaurant {
  return {
    name: overrides.id,
    imageUrl: "",
    imageAlt: "",
    isVeg: true,
    rating: 4.2,
    etaMinMinutes: 15,
    etaMaxMinutes: 20,
    priceForOne: 120,
    offer: null,
    popularDish: null,
    featuredDish: { id: `${overrides.id}:dish`, name: "Dish", price: 100, available: true },
    categoryIds: [],
    ...overrides,
  };
}

const burger = restaurant({
  id: "burger",
  name: "The Burger Club",
  priceForOne: 120,
  offer: { kind: "discount", label: "FLAT 25% OFF" },
  categoryIds: ["burgers"],
});
const biryani = restaurant({
  id: "biryani",
  name: "Biryani Blues",
  priceForOne: 149,
  etaMinMinutes: 20,
  etaMaxMinutes: 25,
  offer: { kind: "combo", label: "Student Combo" },
  categoryIds: ["biryani"],
});
const all = [burger, biryani];
const ids = (list: Restaurant[]) => list.map((r) => r.id);

describe("Discover filtering", () => {
  it("shows everything when nothing is selected", () => {
    expect(ids(filterRestaurants(all, {}))).toEqual(["burger", "biryani"]);
  });

  it("Under ₹149 excludes a ₹149 restaurant", () => {
    expect(ids(filterRestaurants(all, { filters: ["under-149"] }))).toEqual(["burger"]);
  });

  it("Combos keeps only combo offers, and filters combine", () => {
    expect(ids(filterRestaurants(all, { filters: ["combos"] }))).toEqual(["biryani"]);
    expect(filterRestaurants(all, { filters: ["combos", "super-fast"] })).toEqual([]);
  });

  it("matches search text against name and craving, case-insensitively", () => {
    expect(ids(filterRestaurants(all, { q: "  BURGER " }))).toEqual(["burger"]);
    expect(ids(filterRestaurants(all, { category: "biryani" }))).toEqual(["biryani"]);
  });

  it("drops unknown filters from the URL and toggles chips on and off", () => {
    expect(parseDiscoverSearch({ filters: ["veg", "nope"], q: "" })).toEqual({ filters: ["veg"] });
    const on = toggleFilter({}, "veg");
    expect(on).toEqual({ filters: ["veg"] });
    expect(toggleFilter(on, "veg")).toEqual({});
  });
});
