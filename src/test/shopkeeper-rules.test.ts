import { describe, expect, it } from "vitest";

import {
  applicationProblem,
  filterShelfItems,
  formatCountdown,
  isLowStock,
  progressPercent,
  shopLoginId,
} from "@/features/shopkeeper/rules";
import type { ShelfItem, ShopApplication } from "@/features/shopkeeper/types";

describe("shopkeeper rules", () => {
  it("accepts any typed sign-in detail and only rejects an empty one", () => {
    expect(shopLoginId("  12345 ")).toBe("12345");
    expect(shopLoginId("anything at all")).toBe("anything at all");
    expect(shopLoginId("   ")).toBeNull();
  });

  it("asks for the missing application field", () => {
    const filled: ShopApplication = {
      shopName: "Balaji General Stores",
      ownerName: "Balaji R",
      mobile: "9876543210",
      location: "Near Saveetha Gate",
      rackSize: "small",
      photoName: null,
    };
    expect(applicationProblem(filled)).toBeNull();
    expect(applicationProblem({ ...filled, mobile: "98765" })).toBe(
      "Enter a 10-digit mobile number.",
    );
    expect(applicationProblem({ ...filled, shopName: " " })).toBe("Enter your shop name.");
  });

  it("shows the packing countdown as minutes and seconds", () => {
    expect(formatCountdown(165)).toBe("02:45");
    expect(formatCountdown(-3)).toBe("00:00");
  });
});

describe("shopkeeper stock and scanning", () => {
  const item = (id: string, units: number, capacity: number, extra: Partial<ShelfItem> = {}) => ({
    id,
    name: id,
    place: "Rack A",
    imageUrl: "",
    units,
    capacity,
    restockRequested: false,
    fastMoving: false,
    ...extra,
  });
  const shelf: ShelfItem[] = [
    item("Amul Milk", 18, 24),
    item("Parle-G", 4, 20),
    item("Maggi", 12, 30, { fastMoving: true }),
    item("Tropicana", 2, 12, { restockRequested: true, place: "Rack B" }),
  ];

  it("marks an item low once a quarter or less of its space is filled", () => {
    expect(isLowStock({ units: 4, capacity: 20 })).toBe(true);
    expect(isLowStock({ units: 12, capacity: 30 })).toBe(false);
  });

  it("filters the shelf by chip and by search text", () => {
    const names = (list: ShelfItem[]) => list.map((entry) => entry.id);
    expect(names(filterShelfItems(shelf, "low", ""))).toEqual(["Parle-G", "Tropicana"]);
    expect(names(filterShelfItems(shelf, "restock", ""))).toEqual(["Tropicana"]);
    expect(names(filterShelfItems(shelf, "fast", ""))).toEqual(["Maggi"]);
    expect(names(filterShelfItems(shelf, "all", "rack b"))).toEqual(["Tropicana"]);
  });

  it("shows scanning progress as a whole percentage", () => {
    expect(progressPercent(2, 4)).toBe(50);
    expect(progressPercent(1, 3)).toBe(33);
    expect(progressPercent(0, 0)).toBe(0);
  });
});
