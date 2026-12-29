import partner from "@/assets/tracking/delivery-partner.webp.asset.json";
import aarav from "@/assets/tracking/pool-aarav.webp.asset.json";
import divya from "@/assets/tracking/pool-divya.webp.asset.json";
import rohan from "@/assets/tracking/pool-rohan.webp.asset.json";
import sneha from "@/assets/tracking/pool-sneha.webp.asset.json";
import varun from "@/assets/tracking/pool-varun.webp.asset.json";
import routeMap from "@/assets/tracking/route-map.webp.asset.json";
import type { ActiveOrder } from "@/features/orders/types";

import type { TimelineState, TimelineStep, TrackedOrder, TrackedStatus } from "../types";

const AVATARS = [aarav.url, divya.url, rohan.url, sneha.url, varun.url];
const MINUTE = 60_000;
/** Food orders can be cancelled for this long after cooking starts. */
const CANCEL_WINDOW_MS = 2 * MINUTE;
export const POOL_MAX_SEATS = 6;
const POOL_COIN_PERCENT = 8;
const SOLO_COIN_PERCENT = 5;

const clock = (time: number) =>
  new Date(time).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });

function steps(titles: { id: string; title: string; detail: string | null }[], current: number) {
  return titles.map<TimelineStep>((step, index) => {
    const state: TimelineState =
      index < current ? "done" : index === current ? "current" : "upcoming";
    return { ...step, state };
  });
}

/** Turns the backend's order into what the Gate Drop tracking screen shows at `now`. */
export function toTrackedOrder(order: ActiveOrder, now: number): TrackedOrder {
  const pool = order.pool;
  const pooled = pool !== null && (pool.finalSize ?? pool.members.length) >= 3;
  const members = pool
    ? pool.members
    : [{ name: "You", dish: order.items[0]?.name ?? "", you: false }];
  const placed = new Date(order.placedAt).getTime();
  const start = order.startAt ? new Date(order.startAt).getTime() : null;
  const prepMs = (order.venue?.prepMins ?? 4) * MINUTE;
  const travelMs = (order.venue?.deliveryMins ?? 5) * MINUTE;
  const delivered = order.state === "DELIVERED";

  let status: TrackedStatus;
  let arrival: number;
  if (delivered) {
    status = "delivered";
    arrival = order.deliveredAt ? new Date(order.deliveredAt).getTime() : now;
  } else if (order.kind === "food") {
    if (start === null) {
      status = "waiting-pool";
      arrival = (pool ? new Date(pool.closesAt).getTime() : now) + prepMs + travelMs;
    } else {
      status = now < start + prepMs ? "preparing" : "on-the-way";
      arrival = start + prepMs + travelMs;
    }
  } else {
    status = order.state === "HANDED" ? "on-the-way" : "preparing";
    const packed = order.packedAt ? new Date(order.packedAt).getTime() : null;
    arrival = packed !== null ? packed + 5 * MINUTE : Math.max(now, placed) + 10 * MINUTE;
  }

  const place = order.venue?.name ?? order.pod?.shopName ?? "Campus shop";
  const first = order.items[0];
  const extra = order.items.length - 1;
  const timeline =
    order.kind === "food"
      ? steps(
          [
            {
              id: "placed",
              title: `Order placed • ${clock(placed)}`,
              detail: `Order #${order.code}`,
            },
            ...(pool
              ? [
                  {
                    id: "pool",
                    title:
                      pool.state === "OPEN"
                        ? `Pool ${pool.code} filling • closes ${clock(new Date(pool.closesAt).getTime())}`
                        : pooled
                          ? `Pool confirmed with ${pool.finalSize ?? members.length} students`
                          : "Pool didn't reach 3 students • delivering solo",
                    detail:
                      pool.state === "OPEN"
                        ? `${members.length} of ${POOL_MAX_SEATS} seats filled`
                        : null,
                  },
                ]
              : []),
            { id: "preparing", title: `${place} is preparing your order`, detail: null },
            { id: "on-the-way", title: `On the way to ${order.gate}`, detail: null },
            { id: "delivered", title: `Delivered at ${order.gate}`, detail: null },
          ],
          delivered
            ? 99
            : (pool ? 1 : 0) + (status === "waiting-pool" ? 0 : status === "preparing" ? 1 : 2),
        )
      : steps(
          [
            {
              id: "placed",
              title: `Order placed • ${clock(placed)}`,
              detail: `Order #${order.code}`,
            },
            { id: "picking", title: `${place} is picking your items`, detail: null },
            { id: "packed", title: "Packed and ready", detail: null },
            { id: "on-the-way", title: `On the way to ${order.gate}`, detail: null },
            { id: "delivered", title: `Delivered at ${order.gate}`, detail: null },
          ],
          delivered
            ? 99
            : { PLACED: 1, PICKING: 1, PACKED: 2, HANDED: 3, DELIVERED: 99, CANCELLED: 0 }[
                order.state
              ],
        );

  const partnerStatus = {
    "waiting-pool": "Will be assigned when the pool closes",
    preparing: order.kind === "food" ? `Waiting at ${place}` : "Waiting at the gate shop",
    "on-the-way": `Heading to ${order.gate}`,
    delivered: `Dropped at ${order.gate}`,
  }[status];

  return {
    id: order.id,
    orderId: order.code,
    poolId: pool?.code ?? null,
    status,
    headline: {
      "waiting-pool": "Order placed. Waiting for your pool!",
      preparing: "Order Placed Successfully!",
      "on-the-way": "Your order is on the way!",
      delivered: "Delivered. Enjoy your order!",
    }[status],
    canCancel:
      order.state === "PLACED" &&
      (order.kind === "essentials" || start === null || now <= start + CANCEL_WINDOW_MS),
    restaurantName: place,
    dishName: first ? `${first.name}${extra > 0 ? ` +${extra} more` : ""}` : "Your order",
    seatsFilled: members.length,
    seatsTotal: pool ? POOL_MAX_SEATS : 1,
    etaMinutes: Math.max(0, Math.ceil((arrival - now) / MINUTE)),
    etaClock: clock(arrival),
    dropPoint: order.gate,
    dropBox: `Order #${order.code}`,
    mapUrl: routeMap.url,
    partner: {
      name: "Campus Runner",
      firstName: "your runner",
      avatarUrl: partner.url,
      status: partnerStatus,
    },
    timelineNote:
      order.kind === "food"
        ? "Updates follow the restaurant's usual cooking and delivery time."
        : "Updates as your campus shop scans and packs each item.",
    steps: timeline,
    members: members.map((member, index) => ({
      seat: index + 1,
      name: member.name,
      dish: member.dish,
      avatarUrl: AVATARS[index % AVATARS.length] ?? aarav.url,
      isYou: member.you,
    })),
    poolSavings: pooled ? Math.max(0, order.soloFee - order.deliveryFee) * members.length : 0,
    quantity: order.items.reduce((sum, item) => sum + item.qty, 0),
    paid: order.total,
    coinsEarned: delivered
      ? order.coinsEarned
      : Math.floor((order.coinsBasis * (pooled ? POOL_COIN_PERCENT : SOLO_COIN_PERCENT)) / 100),
  };
}
