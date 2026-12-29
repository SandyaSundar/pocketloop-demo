import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

import campusLegend from "@/assets/pocket/sticker-campus-legend.webp.asset.json";
import nightOwl from "@/assets/pocket/sticker-night-owl.webp.asset.json";
import poolShark from "@/assets/pocket/sticker-pool-shark.webp.asset.json";
import tasteMaster from "@/assets/pocket/sticker-taste-master.webp.asset.json";
import { supabase } from "@/integrations/supabase/client";

import { daysLeftInWeek } from "../budget";
import type { CoinEntryIcon, PocketWallet } from "../types";

/** Data-access boundary for the Pocket Wallet screen. Both calls need a signed-in student. */
export interface PocketRepository {
  getWallet(): Promise<PocketWallet>;
  setWeeklyBudget(cap: number): Promise<void>;
}

const count = z
  .number()
  .nullable()
  .transform((value) => value ?? 0);
const walletSchema = z.object({
  coins: count,
  cap: count,
  full_name: z.string().nullable(),
  week: z.object({ spent: count, orders: count, pool_saved: count }),
  dineout_week: count,
  month: z.object({ pool_saved: count, gate_drops: count }),
  pooled_total: count,
  orders_total: count,
  late_total: count,
  venues_total: count,
  history: z.array(
    z.object({
      id: z.string(),
      amount: z.number(),
      icon: z.string(),
      title: z.string(),
      subtitle: z.string(),
    }),
  ),
});

const ICONS: CoinEntryIcon[] = ["pool-meal", "combo", "dineout"];
const DEFAULT_CAP = 1200;

/** What the Pocket page shows before a student signs in or places an order. */
export function emptyWallet(firstName = "there"): PocketWallet {
  return {
    firstName,
    accountLabel: "Student Account",
    budget: {
      spent: 0,
      cap: DEFAULT_CAP,
      daysLeft: daysLeftInWeek(new Date()),
      weekEndsOn: "Sunday",
    },
    weekSavings: { total: 0, orders: 0, fromPools: 0, fromCoupons: 0 },
    monthSavings: { total: 0, gateDrops: 0, badge: "New Saver" },
    coinBalance: 0,
    perk: { name: "Weekend Perk", targetCoins: 100, reward: "₹100 off a weekend Dineout bill" },
    stickers: stickers({ pooled: 0, late: 0, orders: 0, venues: 0 }),
    history: [],
  };
}

function stickers(totals: { pooled: number; late: number; orders: number; venues: number }) {
  return [
    {
      id: "pool-shark",
      name: "Pool Shark",
      tone: "orange" as const,
      unlocked: totals.pooled >= 3,
      detail: "3+ Pooled Drops",
      imageUrl: poolShark.url,
    },
    {
      id: "night-owl",
      name: "Night Owl",
      tone: "purple" as const,
      unlocked: totals.late >= 1,
      detail: "Late-Night Order",
      imageUrl: nightOwl.url,
    },
    {
      id: "campus-legend",
      name: "Campus Legend",
      tone: "teal" as const,
      unlocked: totals.orders >= 15,
      detail: "15+ Drops",
      imageUrl: campusLegend.url,
    },
    {
      id: "taste-master",
      name: "Taste Master",
      tone: "orange" as const,
      unlocked: totals.venues >= 5,
      detail: "5+ Restaurants",
      imageUrl: tasteMaster.url,
    },
  ];
}

export const pocketRepository: PocketRepository = {
  async getWallet() {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const weekStart = new Date(now.getTime() - (7 - daysLeftInWeek(now)) * 86_400_000);
    weekStart.setHours(0, 0, 0, 0);
    const [wallet, discounts] = await Promise.all([
      supabase.rpc("my_wallet"),
      supabase
        .from("orders")
        .select("discount, placed_at")
        .neq("state", "CANCELLED")
        .gt("discount", 0)
        .gte(
          "placed_at",
          new Date(Math.min(monthStart.getTime(), weekStart.getTime())).toISOString(),
        ),
    ]);
    if (wallet.error) throw new Error(wallet.error.message);
    if (discounts.error) throw new Error(discounts.error.message);
    if (wallet.data === null) throw new Error("Sign in to see your Pocket.");
    const w = walletSchema.parse(wallet.data);
    const couponSum = (from: Date) =>
      discounts.data
        .filter((row) => new Date(row.placed_at) >= from)
        .reduce((sum, row) => sum + row.discount, 0);
    const weekCoupons = couponSum(weekStart);
    const monthCoupons = couponSum(monthStart);
    const base = emptyWallet((w.full_name ?? "").split(" ")[0] || "there");
    const monthTotal = w.month.pool_saved + monthCoupons;
    return {
      ...base,
      budget: { ...base.budget, spent: w.week.spent + w.dineout_week, cap: w.cap || DEFAULT_CAP },
      weekSavings: {
        total: w.week.pool_saved + weekCoupons,
        orders: w.week.orders,
        fromPools: w.week.pool_saved,
        fromCoupons: weekCoupons,
      },
      monthSavings: {
        total: monthTotal,
        gateDrops: w.month.gate_drops,
        badge:
          monthTotal >= 500 ? "Campus Top Saver" : monthTotal > 0 ? "Smart Saver" : "New Saver",
      },
      coinBalance: w.coins,
      stickers: stickers({
        pooled: w.pooled_total,
        late: w.late_total,
        orders: w.orders_total,
        venues: w.venues_total,
      }),
      history: w.history.map((entry) => ({
        id: entry.id,
        type: entry.amount >= 0 ? "earned" : "redeemed",
        icon: ICONS.find((icon) => icon === entry.icon) ?? "pool-meal",
        title: entry.title,
        subtitle: entry.subtitle,
        coins: Math.abs(entry.amount),
      })),
    };
  },
  async setWeeklyBudget(cap) {
    const { error } = await supabase.rpc("set_weekly_budget", { p_cap: cap });
    if (error) throw new Error(error.message);
  },
};

export const pocketWalletQueryOptions = (userId: string) =>
  queryOptions({
    queryKey: ["pocket", "wallet", userId],
    queryFn: () => pocketRepository.getWallet(),
    staleTime: 15_000,
  });
