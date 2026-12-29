import { describe, expect, it } from "vitest";

import { budgetEstimate, clampBudget, initialsOf, nameFromEmail } from "@/features/account/profile";
import {
  discountPercent,
  poolPackPrice,
  poolSaving,
  unitPrice,
} from "@/features/instamart/pricing";
import type { PackSize, Product } from "@/features/instamart/types";

const maggi: Product = {
  id: "maggi",
  name: "Maggi",
  imageUrl: "",
  imageAlt: "",
  rating: 4.8,
  deliveryMinutes: 10,
  price: 56,
  mrp: 64,
  poolPrice: 48,
  promo: null,
  available: true,
  categoryIds: [],
  lateNight: true,
};
const packOf4: PackSize = { id: "pack-4", label: "Pack of 4", price: 56, mrp: 64, units: 4 };
const packOf8: PackSize = { id: "pack-8", label: "Pack of 8", price: 108, mrp: 128, units: 8 };

describe("product pricing", () => {
  it("shows ₹56 on a ₹64 MRP as 12% off and ₹14 per unit", () => {
    expect(discountPercent(56, 64)).toBe(12);
    expect(discountPercent(108, 128)).toBe(15);
    expect(discountPercent(30, null)).toBe(0);
    expect(unitPrice(packOf4)).toBe(14);
  });

  it("saves ₹8 on the main pack in a pool order, and nothing on other packs", () => {
    expect(poolPackPrice(maggi, packOf4)).toBe(48);
    expect(poolSaving(maggi, packOf4)).toBe(8);
    expect(poolSaving(maggi, packOf8)).toBe(0);
  });
});

describe("campus profile", () => {
  it("keeps the weekly budget between ₹500 and ₹3,000", () => {
    expect(clampBudget(100)).toBe(500);
    expect(clampBudget(9000)).toBe(3000);
    expect(clampBudget(1210)).toBe(1200);
  });

  it("estimates a ₹1,200 week as about ₹171 a day and 5 pooled meals", () => {
    expect(budgetEstimate(1200)).toBe("~₹171 / day • ~5 pooled meals");
  });

  it("names a student from their campus email", () => {
    expect(nameFromEmail("aarav.mehta@saveetha.ac.in")).toBe("Aarav Mehta");
    expect(initialsOf("Aarav Mehta")).toBe("AM");
  });
});
