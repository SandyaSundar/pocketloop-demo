import { describe, expect, it } from "vitest";

import { campusDay, couponDiscount, type CouponRule } from "@/features/cart/coupons";
import type { ActiveOrder } from "@/features/orders/types";
import { daysLeftInWeek } from "@/features/pocket/budget";
import { toPoolView } from "@/features/pool/data/pool.repository";
import { MIN_BILL_FOR_COINS, coinsAllowedOn } from "@/features/split-pay/rules";
import { toTrackedOrder } from "@/features/tracking/data/tracking.repository";

const LUNCH10: CouponRule = {
  code: "LUNCH10",
  title: "Campus Lunch 10%",
  discountType: "PERCENT",
  discountValue: 10,
  minOrder: 150,
  maxDiscount: 30,
  venueIds: ["res_lemon_tree_kitchen"],
  validDays: ["MON", "TUE", "WED", "THU", "FRI"],
  isPoolOnly: false,
};
const GATEDROP25: CouponRule = {
  code: "GATEDROP25",
  title: "Gate Drop Flat ₹25",
  discountType: "FLAT",
  discountValue: 25,
  minOrder: 250,
  maxDiscount: 25,
  venueIds: [],
  validDays: [],
  isPoolOnly: true,
};
const cart = { subtotal: 420, venueId: "res_lemon_tree_kitchen", pooled: false, day: "TUE" };

describe("coupons at checkout", () => {
  it("gives 10% off capped at ₹30", () => {
    expect(couponDiscount(LUNCH10, { ...cart, subtotal: 200 })).toEqual({ ok: true, discount: 20 });
    expect(couponDiscount(LUNCH10, cart)).toEqual({ ok: true, discount: 30 });
  });
  it("refuses below the minimum order, on other days and at other restaurants", () => {
    expect(couponDiscount(LUNCH10, { ...cart, subtotal: 149 }).ok).toBe(false);
    expect(couponDiscount(LUNCH10, { ...cart, day: "SAT" }).ok).toBe(false);
    expect(couponDiscount(LUNCH10, { ...cart, venueId: "res_raza_kitchen" }).ok).toBe(false);
  });
  it("keeps pool-only coupons for pooled orders", () => {
    expect(couponDiscount(GATEDROP25, cart).ok).toBe(false);
    expect(couponDiscount(GATEDROP25, { ...cart, pooled: true })).toEqual({
      ok: true,
      discount: 25,
    });
  });
  it("reads the day in campus time", () => {
    // 20:00 UTC on Friday is already Saturday in India.
    expect(campusDay(new Date("2026-12-25T20:00:00Z"))).toBe("SAT");
  });
});

const T0 = Date.parse("2026-12-28T06:00:00Z");
const iso = (minutes: number) => new Date(T0 + minutes * 60_000).toISOString();
const order: ActiveOrder = {
  id: "o1",
  code: "PLABC123",
  kind: "food",
  state: "PLACED",
  venueId: "res_lemon_tree_kitchen",
  items: [{ id: "d1", name: "Chicken Dum Biryani", qty: 2, price: 210 }],
  subtotal: 420,
  deliveryFee: 30,
  soloFee: 30,
  platformFee: 5,
  discount: 0,
  couponCode: null,
  total: 455,
  coinsEarned: 0,
  coinsBasis: 420,
  placedAt: iso(0),
  startAt: iso(0),
  packedAt: null,
  handedAt: null,
  deliveredAt: null,
  gate: "Main Gate Drop Bay",
  venue: { name: "Lemon tree kitchen", prepMins: 20, deliveryMins: 28 },
  pod: null,
  pool: null,
};
const pooled: ActiveOrder = {
  ...order,
  startAt: null,
  deliveryFee: 16,
  total: 441,
  pool: {
    id: "p1",
    code: "PL-204-ABC",
    state: "OPEN",
    closesAt: iso(15),
    lockedAt: null,
    finalSize: null,
    gate: "Main Gate Drop Bay",
    members: [{ name: "Asha", dish: "Chicken Dum Biryani", you: true }],
  },
};

describe("gate drop tracking", () => {
  it("moves a solo food order from preparing to on the way on the restaurant's times", () => {
    expect(toTrackedOrder(order, T0 + 60_000).status).toBe("preparing");
    expect(toTrackedOrder(order, T0 + 60_000).etaMinutes).toBe(47);
    expect(toTrackedOrder(order, T0 + 21 * 60_000).status).toBe("on-the-way");
  });
  it("lets a solo food order be cancelled for 2 minutes only", () => {
    expect(toTrackedOrder(order, T0 + 60_000).canCancel).toBe(true);
    expect(toTrackedOrder(order, T0 + 3 * 60_000).canCancel).toBe(false);
  });
  it("waits for the pool and promises 5% coins until 3 students join", () => {
    const tracked = toTrackedOrder(pooled, T0 + 60_000);
    expect(tracked.status).toBe("waiting-pool");
    expect(tracked.canCancel).toBe(true);
    expect(tracked.coinsEarned).toBe(21);
    expect(tracked.poolSavings).toBe(0);
  });
  it("shares the saving and earns 8% once a pool of 4 is confirmed", () => {
    const base = pooled.pool;
    if (!base) throw new Error("fixture has a pool");
    const locked: ActiveOrder = {
      ...pooled,
      startAt: iso(15),
      deliveryFee: 13,
      pool: {
        ...base,
        state: "LOCKED",
        lockedAt: iso(15),
        finalSize: 4,
        members: [
          ...base.members,
          ...["B", "C", "D"].map((name) => ({ name, dish: "Idli", you: false })),
        ],
      },
    };
    const tracked = toTrackedOrder(locked, T0 + 16 * 60_000);
    expect(tracked.poolSavings).toBe((30 - 13) * 4);
    expect(tracked.coinsEarned).toBe(33);
  });
});

describe("pool page", () => {
  it("shows 6 seats, the first taken by the student", () => {
    const view = toPoolView(pooled);
    expect(view?.members).toHaveLength(1);
    expect(view?.openSeats.map((seat) => seat.seat)).toEqual([2, 3, 4, 5, 6]);
  });
  it("has no pool for a solo order", () => {
    expect(toPoolView(order)).toBeNull();
    expect(toPoolView(null)).toBeNull();
  });
});

describe("wallet rules", () => {
  it("counts the days left in the Monday-to-Sunday week", () => {
    expect(daysLeftInWeek(new Date(2026, 11, 28))).toBe(7); // Monday
    expect(daysLeftInWeek(new Date(2027, 0, 3))).toBe(1); // Sunday
  });
  it("allows coins on dineout bills on weekends only, from ₹200", () => {
    expect(MIN_BILL_FOR_COINS).toBe(200);
    expect(coinsAllowedOn(new Date("2026-12-26T08:00:00Z"))).toBe(true); // Saturday
    expect(coinsAllowedOn(new Date("2026-12-28T08:00:00Z"))).toBe(false); // Monday
  });
});
