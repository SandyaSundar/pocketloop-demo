import { describe, expect, it } from "vitest";

import { budgetStatus, clampCap, parsePocketSearch } from "@/features/pocket/budget";

const week = { daysLeft: 2, weekEndsOn: "Sunday" };

describe("Pocket weekly budget", () => {
  it("₹1,180 spent of a ₹1,500 cap leaves ₹320, 78% and ₹160 a day for 2 days", () => {
    expect(budgetStatus({ spent: 1180, cap: 1500, ...week })).toEqual({
      left: 320,
      percentSpent: 78,
      perDay: 160,
    });
  });

  it("never shows a negative amount left or more than 100%", () => {
    expect(budgetStatus({ spent: 1180, cap: 1000, ...week })).toEqual({
      left: 0,
      percentSpent: 100,
      perDay: 0,
    });
  });

  it("keeps a new cap between the amount spent and ₹5,000", () => {
    expect(clampCap(2000, 1180, 1500)).toBe(2000);
    expect(clampCap(500, 1180, 1500)).toBe(1180);
    expect(clampCap(9000, 1180, 1500)).toBe(5000);
    expect(clampCap(Number.NaN, 1180, 1500)).toBe(1500);
  });

  it("only accepts known coin history tabs from the URL", () => {
    expect(parsePocketSearch({ tab: "earned" })).toEqual({ tab: "earned" });
    expect(parsePocketSearch({ tab: "nope" })).toEqual({});
  });
});
