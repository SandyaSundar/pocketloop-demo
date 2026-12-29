import type { CrewMember } from "./types";

/** Each person's part of an equally split bill, rounded up to a whole rupee. */
export function equalShare(total: number, people: number): number {
  return Math.ceil(total / people);
}

/** 1 coin = ₹1, limited by the coins held, the restaurant's limit and the share. */
export function coinsApplied(balance: number, limit: number, share: number): number {
  return Math.max(0, Math.min(balance, limit, share));
}

/** Coins need a bill of at least this much. */
export const MIN_BILL_FOR_COINS = 200;

/** Loop Coins can be spent on Dineout bills on Saturdays and Sundays (campus time) only. */
export function coinsAllowedOn(date: Date): boolean {
  const day = date.toLocaleDateString("en-US", { weekday: "short", timeZone: "Asia/Kolkata" });
  return day === "Sat" || day === "Sun";
}

export interface CrewSummary {
  paidCount: number;
  paidPercent: number;
  /** Coins used by those who paid, plus your own when you apply them. */
  coinsPooled: number;
}

export function summariseCrew(
  members: CrewMember[],
  share: number,
  coinLimit: number,
  useMyCoins: boolean,
): CrewSummary {
  const paid = members.filter((m) => m.paid);
  const coinsPooled = members
    .filter((m) => m.paid || (m.isYou && useMyCoins))
    .reduce((sum, m) => sum + coinsApplied(m.coins, coinLimit, share), 0);
  return {
    paidCount: paid.length,
    paidPercent: members.length ? Math.floor((paid.length / members.length) * 100) : 0,
    coinsPooled,
  };
}
