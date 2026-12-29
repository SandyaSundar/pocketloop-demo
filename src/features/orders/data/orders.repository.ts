import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

import { supabase } from "@/integrations/supabase/client";

import type { ActiveOrder, PlaceOrderInput } from "../types";

const poolSchema = z.object({
  id: z.string(),
  code: z.string(),
  state: z.enum(["OPEN", "LOCKED", "CANCELLED"]),
  closes_at: z.string(),
  locked_at: z.string().nullable(),
  final_size: z.number().nullable(),
  gate: z.string(),
  members: z.array(
    z.object({ name: z.string(), dish: z.string().nullable(), you: z.boolean().nullable() }),
  ),
});

const orderSchema = z.object({
  id: z.string(),
  code: z.string(),
  kind: z.enum(["food", "essentials"]),
  state: z.enum(["PLACED", "PICKING", "PACKED", "HANDED", "DELIVERED", "CANCELLED"]),
  venue_id: z.string().nullable(),
  items: z.array(
    z.object({ id: z.string(), name: z.string(), qty: z.number(), price: z.number() }),
  ),
  subtotal: z.number(),
  delivery_fee: z.number(),
  solo_fee: z.number(),
  platform_fee: z.number(),
  discount: z.number(),
  coupon_code: z.string().nullable(),
  total: z.number(),
  coins_earned: z.number(),
  coins_basis: z.number(),
  placed_at: z.string(),
  start_at: z.string().nullable(),
  packed_at: z.string().nullable(),
  handed_at: z.string().nullable(),
  delivered_at: z.string().nullable(),
  gate: z.string().nullable(),
  venue: z
    .object({ name: z.string(), prep_mins: z.number(), delivery_mins: z.number() })
    .nullable(),
  pod: z.object({ name: z.string(), shop_name: z.string() }).nullable(),
  pool: poolSchema.nullable(),
});

function toActiveOrder(raw: unknown): ActiveOrder | null {
  if (raw === null || raw === undefined) return null;
  const o = orderSchema.parse(raw);
  return {
    id: o.id,
    code: o.code,
    kind: o.kind,
    state: o.state,
    venueId: o.venue_id,
    items: o.items,
    subtotal: o.subtotal,
    deliveryFee: o.delivery_fee,
    soloFee: o.solo_fee,
    platformFee: o.platform_fee,
    discount: o.discount,
    couponCode: o.coupon_code,
    total: o.total,
    coinsEarned: o.coins_earned,
    coinsBasis: o.coins_basis,
    placedAt: o.placed_at,
    startAt: o.start_at,
    packedAt: o.packed_at,
    handedAt: o.handed_at,
    deliveredAt: o.delivered_at,
    gate: o.gate ?? "Main Gate Drop Bay",
    venue: o.venue
      ? { name: o.venue.name, prepMins: o.venue.prep_mins, deliveryMins: o.venue.delivery_mins }
      : null,
    pod: o.pod ? { name: o.pod.name, shopName: o.pod.shop_name } : null,
    pool: o.pool
      ? {
          id: o.pool.id,
          code: o.pool.code,
          state: o.pool.state,
          closesAt: o.pool.closes_at,
          lockedAt: o.pool.locked_at,
          finalSize: o.pool.final_size,
          gate: o.pool.gate,
          members: o.pool.members.map((m) => ({
            name: m.name,
            dish: m.dish ?? "",
            you: m.you === true,
          })),
        }
      : null,
  };
}

/** Data-access boundary for a student's orders. Every call needs a signed-in student. */
export const ordersRepository = {
  /** The student's latest live (or just delivered) order; null when there is none. */
  async getActiveOrder(): Promise<ActiveOrder | null> {
    const { data, error } = await supabase.rpc("my_active_order");
    if (error) throw new Error(error.message);
    return toActiveOrder(data);
  },
  async placeOrder(input: PlaceOrderInput): Promise<{ id: string; code: string }> {
    const { data, error } = await supabase.rpc("place_order", {
      p_items: input.items,
      p_pool: input.pool,
      ...(input.coupon ? { p_coupon: input.coupon } : {}),
    });
    if (error) throw new Error(error.message);
    return z.object({ id: z.string(), code: z.string() }).parse(data);
  },
  async cancelOrder(orderId: string): Promise<void> {
    const { error } = await supabase.rpc("cancel_order", { p_id: orderId });
    if (error) throw new Error(error.message);
  },
};

/** Live order for a signed-in student; refreshed every few seconds while it is open. */
export const activeOrderQueryOptions = (userId: string) =>
  queryOptions({
    queryKey: ["orders", "active", userId],
    queryFn: () => ordersRepository.getActiveOrder(),
    staleTime: 2_000,
    refetchInterval: 5_000,
  });
