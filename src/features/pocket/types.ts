/** Typed models for the Pocket Wallet screen. Map backend responses to these. */

export interface WeeklyBudget {
  spent: number;
  cap: number;
  daysLeft: number;
  /** Last day of the budget week, as shown in the insight ("Sunday"). */
  weekEndsOn: string;
}

export interface WeekSavings {
  total: number;
  orders: number;
  fromPools: number;
  fromCoupons: number;
}

export interface MonthSavings {
  total: number;
  gateDrops: number;
  badge: string;
}

export interface CoinPerk {
  name: string;
  targetCoins: number;
  reward: string;
}

export type StickerTone = "orange" | "purple" | "teal";

export interface FoodieSticker {
  id: string;
  name: string;
  tone: StickerTone;
  unlocked: boolean;
  /** Shown under "Unlocked"; unused while locked. */
  detail: string;
  imageUrl: string;
}

export type CoinEntryType = "earned" | "redeemed";
export type CoinEntryIcon = "pool-meal" | "combo" | "dineout";

export interface CoinHistoryEntry {
  id: string;
  type: CoinEntryType;
  icon: CoinEntryIcon;
  title: string;
  subtitle: string;
  /** Always positive; the type decides the sign shown. */
  coins: number;
}

export interface PocketWallet {
  firstName: string;
  accountLabel: string;
  budget: WeeklyBudget;
  weekSavings: WeekSavings;
  monthSavings: MonthSavings;
  coinBalance: number;
  perk: CoinPerk;
  stickers: FoodieSticker[];
  history: CoinHistoryEntry[];
}
