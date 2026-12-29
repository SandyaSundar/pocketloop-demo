import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { useAuth } from "@/features/account/auth-context";

import {
  myPodQueryOptions,
  shopBoardQueryOptions,
  type ShopBoard,
} from "./data/shopkeeper.repository";

export type ShopAccess =
  | { status: "loading" }
  | { status: "signed-out" }
  /** Signed in, but this account is not staff of a shop yet. */
  | { status: "not-linked" }
  | { status: "error"; retry: () => void }
  | { status: "ready"; board: ShopBoard; now: number; refresh: () => Promise<void> };

/**
 * The shop the signed-in account works at, with its live orders and shelves.
 * Access is decided by the backend: only accounts linked to a shop get a board.
 */
export function useShopAccess(): ShopAccess {
  const { user, ready } = useAuth();
  const queryClient = useQueryClient();
  const pod = useQuery({ ...myPodQueryOptions(user?.id ?? ""), enabled: user !== null });
  const board = useQuery({
    ...shopBoardQueryOptions(user?.id ?? ""),
    enabled: user !== null && typeof pod.data === "string",
  });
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 10_000);
    return () => window.clearInterval(timer);
  }, []);

  if (!ready) return { status: "loading" };
  if (!user) return { status: "signed-out" };
  if (pod.isError) return { status: "error", retry: () => void pod.refetch() };
  if (pod.isPending) return { status: "loading" };
  if (pod.data === null) return { status: "not-linked" };
  if (board.isError) return { status: "error", retry: () => void board.refetch() };
  if (!board.data) return { status: "loading" };
  return {
    status: "ready",
    board: board.data,
    now,
    refresh: () => queryClient.invalidateQueries({ queryKey: ["shopkeeper"] }),
  };
}
