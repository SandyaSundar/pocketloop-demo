import { describe, expect, it } from "vitest";

import { filterMenu } from "@/features/menu/filters";
import type { RestaurantMenuSection } from "@/features/menu/types";
import { coinsApplied, equalShare, summariseCrew } from "@/features/split-pay/rules";
import type { CrewMember } from "@/features/split-pay/types";

const member = (id: string, coins: number, paid: boolean, isYou = false): CrewMember => ({
  id,
  name: id,
  avatarUrl: "",
  coins,
  paid,
  isYou,
});

const crew = [
  member("a", 100, true),
  member("b", 100, true),
  member("c", 80, true),
  member("d", 80, true),
  member("you", 120, false, true),
  member("f", 60, false),
];

describe("Crew Split & Pay", () => {
  it("splits ₹1,560 equally between 6 people", () => {
    expect(equalShare(1560, 6)).toBe(260);
  });

  it("takes 1 coin as ₹1, leaving ₹140 of a ₹260 share with 120 coins", () => {
    expect(260 - coinsApplied(120, 120, 260)).toBe(140);
    expect(coinsApplied(120, 100, 260)).toBe(100);
    expect(coinsApplied(120, 0, 260)).toBe(0);
  });

  it("shows 4 of 6 paid (66%) and pools 480 coins only while yours are applied", () => {
    expect(summariseCrew(crew, 260, 120, true)).toEqual({
      paidCount: 4,
      paidPercent: 66,
      coinsPooled: 480,
    });
    expect(summariseCrew(crew, 260, 120, false).coinsPooled).toBe(360);
  });
});

describe("Restaurant menu filters", () => {
  const sections: RestaurantMenuSection[] = [
    {
      id: "s",
      title: "S",
      chipLabel: "S",
      kind: "regular",
      items: [139, 149, 169].map((price) => ({
        id: String(price),
        name: `Dish ${price}`,
        price,
        isVeg: true,
      })),
    },
  ];

  it("keeps only dishes under ₹149 for Pocket Deals", () => {
    const prices = filterMenu(sections, { pocket: true }).flatMap((s) =>
      s.items.map((i) => i.price),
    );
    expect(prices).toEqual([139]);
  });
});
