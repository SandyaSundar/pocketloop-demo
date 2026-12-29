import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/features/account/auth-context";
import type { PocketSummary } from "@/features/discover/types";

import { pocketWalletQueryOptions } from "./data/pocket.repository";

/**
 * The signed-in student's Pocket for page headers: budget left this week and
 * Loop Coins. Zeros while signed out or loading.
 */
export function usePocketSummary(): PocketSummary {
  const { user } = useAuth();
  const { data } = useQuery({
    ...pocketWalletQueryOptions(user?.id ?? ""),
    enabled: user !== null,
  });
  if (!data) return { balance: 0, coins: 0, weeklyBudget: null };
  return {
    balance: Math.max(0, data.budget.cap - data.budget.spent),
    coins: data.coinBalance,
    weeklyBudget: data.budget.cap,
  };
}
