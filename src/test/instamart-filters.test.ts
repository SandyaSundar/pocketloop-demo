import { describe, expect, it } from "vitest";

import { filterProducts, parseInstamartSearch } from "@/features/instamart/filters";
import type { Product } from "@/features/instamart/types";

function product(overrides: Partial<Product> & { id: string }): Product {
  return {
    name: overrides.id,
    imageUrl: "",
    imageAlt: "",
    rating: 4.6,
    deliveryMinutes: 10,
    price: 50,
    mrp: null,
    poolPrice: null,
    promo: null,
    available: true,
    categoryIds: [],
    lateNight: false,
    ...overrides,
  };
}

const maggi = product({
  id: "maggi",
  name: "Maggi Noodles",
  poolPrice: 48,
  lateNight: true,
  categoryIds: ["noodles-soup"],
});
const cola = product({
  id: "cola",
  name: "Cola",
  price: 99,
  rating: 4.4,
  categoryIds: ["drinks-soda"],
});
const all = [maggi, cola];
const ids = (list: Product[]) => list.map((p) => p.id);

describe("Instamart filtering", () => {
  it("Pool Deals keeps only products with a pool price", () => {
    expect(ids(filterProducts(all, { filters: ["pool-deals"] }))).toEqual(["maggi"]);
  });

  it("Under ₹99 excludes ₹99 and 4.5+ excludes 4.4", () => {
    expect(ids(filterProducts(all, { filters: ["under-99"] }))).toEqual(["maggi"]);
    expect(ids(filterProducts(all, { filters: ["rating-4-5"] }))).toEqual(["maggi"]);
  });

  it("filters by category, drinks chip and search text", () => {
    expect(ids(filterProducts(all, { category: "drinks-soda" }))).toEqual(["cola"]);
    expect(ids(filterProducts(all, { filters: ["drinks"] }))).toEqual(["cola"]);
    expect(ids(filterProducts(all, { q: "noodle" }))).toEqual(["maggi"]);
  });

  it("drops unknown filters from the URL", () => {
    expect(parseInstamartSearch({ filters: ["drinks", "x"] })).toEqual({ filters: ["drinks"] });
  });
});
