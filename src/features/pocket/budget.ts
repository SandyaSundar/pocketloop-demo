import type { WeeklyBudget } from "./types";

export const MAX_WEEKLY_CAP = 5000;

export interface BudgetStatus {
  left: number;
  /** Whole percent of the cap already spent, rounded down. */
  percentSpent: number;
  /** Rupees per remaining day that keep the week inside the cap. */
  perDay: number;
}

export function budgetStatus(budget: WeeklyBudget): BudgetStatus {
  const left = Math.max(0, budget.cap - budget.spent);
  const percentSpent =
    budget.cap > 0 ? Math.min(100, Math.floor((budget.spent / budget.cap) * 100)) : 100;
  const perDay = budget.daysLeft > 0 ? Math.floor(left / budget.daysLeft) : left;
  return { left, percentSpent, perDay };
}

/** A new cap can't go below what is already spent or above the maximum. */
export function clampCap(input: number, spent: number, fallback: number): number {
  const value = Number.isFinite(input) ? Math.round(input) : fallback;
  return Math.max(spent, Math.min(MAX_WEEKLY_CAP, value));
}

/** Days left in the Monday-to-Sunday budget week, counting today (Sunday is 1). */
export function daysLeftInWeek(today: Date): number {
  const day = today.getDay();
  return day === 0 ? 1 : 8 - day;
}

export const COIN_TABS = ["all", "earned", "redeemed"] as const;
export type CoinTab = (typeof COIN_TABS)[number];

export interface PocketSearch {
  tab?: CoinTab;
}

export function parsePocketSearch(raw: Record<string, unknown>): PocketSearch {
  const tab = raw["tab"];
  return tab === "earned" || tab === "redeemed" ? { tab } : {};
}
