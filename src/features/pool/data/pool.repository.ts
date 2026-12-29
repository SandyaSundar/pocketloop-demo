import seat2 from "@/assets/pool/seat-2.webp.asset.json";
import seat3 from "@/assets/pool/seat-3.webp.asset.json";
import seat4 from "@/assets/pool/seat-4.webp.asset.json";
import seat5 from "@/assets/pool/seat-5.webp.asset.json";
import { initialsOf } from "@/features/account/profile";
import type { ActiveOrder } from "@/features/orders/types";

import { POOL_SEATS } from "../rules";
import type { PoolView } from "../types";

const SEAT_ART = [seat2.url, seat3.url, seat4.url, seat5.url];
const PITCHES = [
  "Invite a classmate & cut delivery fees!",
  "Invite a classmate & save big!",
  "Invite another classmate to save more!",
  "Invite a friend & share the delivery!",
];

/** The pool view of a student's live order; null when that order is not in a pool. */
export function toPoolView(order: ActiveOrder | null): PoolView | null {
  const pool = order?.pool;
  if (!order || !pool) return null;
  const first = order.items[0];
  const extra = order.items.length - 1;
  return {
    orderId: order.id,
    code: pool.code,
    dropPoint: pool.gate,
    state: pool.state,
    closesAt: new Date(pool.closesAt).getTime(),
    members: pool.members.map((member) => ({
      name: member.name,
      initials: initialsOf(member.name) || "S",
      dish: member.dish,
      isYou: member.you,
    })),
    openSeats: Array.from(
      { length: Math.max(0, POOL_SEATS - pool.members.length) },
      (_, index) => ({
        seat: pool.members.length + index + 1,
        avatarUrl: SEAT_ART[index % SEAT_ART.length] ?? seat2.url,
        pitch: PITCHES[index % PITCHES.length] ?? "",
      }),
    ),
    myOrder: {
      dishName: first ? `${first.name}${extra > 0 ? ` +${extra} more` : ""}` : "Your order",
      restaurantName: order.venue?.name ?? "",
      quantity: order.items.reduce((sum, item) => sum + item.qty, 0),
      total: order.total,
    },
    deliveryFee: order.deliveryFee,
    soloFee: order.soloFee,
  };
}
