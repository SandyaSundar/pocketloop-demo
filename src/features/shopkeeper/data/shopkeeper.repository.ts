import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

import cartonView from "@/assets/shopkeeper/carton-view.webp.asset.json";
import rider from "@/assets/shopkeeper/rider.webp.asset.json";
import scanView from "@/assets/shopkeeper/scan-view.webp.asset.json";
import { catalogImage } from "@/features/catalog/images";
import { supabase } from "@/integrations/supabase/client";

import type {
  EarningsPeriod,
  EarningsSummary,
  ScanOrder,
  ShelfStock,
  Shipment,
  ShopApplication,
  ShopDashboard,
  ShopEarnings,
} from "../types";

const boardSchema = z.object({
  pod: z.object({
    id: z.string(),
    name: z.string(),
    shop_name: z.string(),
    partner_code: z.string().nullable(),
    gate: z.string(),
    pick_fee: z.number(),
  }),
  orders: z.array(
    z.object({
      id: z.string(),
      code: z.string(),
      state: z.enum(["PLACED", "PICKING", "PACKED", "HANDED", "DELIVERED"]),
      items: z.array(z.object({ id: z.string(), name: z.string(), qty: z.number() })),
      scanned: z.array(z.string()),
      student: z.string(),
      placed_at: z.string(),
      packed_at: z.string().nullable(),
      handed_at: z.string().nullable(),
    }),
  ),
  stock: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      on_hand: z.number(),
      capacity: z.number(),
      place: z.string(),
      restock: z.boolean(),
      demand: z.number(),
    }),
  ),
});

/** Everything a shop's staff see, as the backend reports it. */
export type ShopBoard = z.infer<typeof boardSchema>;
type BoardOrder = ShopBoard["orders"][number];

/** A shop has this long to pack an order. */
const PACK_SECONDS = 180;
const DAY = 86_400_000;

const quantity = (order: BoardOrder) => order.items.reduce((sum, item) => sum + item.qty, 0);
const feeFor = (board: ShopBoard, order: BoardOrder) => board.pod.pick_fee * quantity(order);
const time = (iso: string) => new Date(iso).getTime();
const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();
const placeOf = (board: ShopBoard, skuId: string) =>
  board.stock.find((item) => item.id === skuId)?.place ?? "Shelf";
const racksOf = (board: ShopBoard, order: BoardOrder) =>
  [
    ...new Set(order.items.map((item) => placeOf(board, item.id).split(" ").slice(0, 2).join(" "))),
  ].join(" & ");
const partnerId = (board: ShopBoard) => (board.pod.partner_code ?? board.pod.id).replace(/^#/, "");

/** The order the shop should pack next: the oldest one not yet packed. */
export function nextOrderToPack(board: ShopBoard): BoardOrder | null {
  return (
    board.orders.find((order) => order.state === "PLACED" || order.state === "PICKING") ?? null
  );
}

export function toDashboard(board: ShopBoard, now: number): ShopDashboard {
  const today = board.orders.filter((order) => sameDay(time(order.placed_at), now));
  const packedToday = today.filter((order) => order.packed_at !== null);
  const avgPackMinutes =
    packedToday.length > 0
      ? Math.round(
          (packedToday.reduce(
            (sum, order) =>
              sum + (time(order.packed_at ?? order.placed_at) - time(order.placed_at)),
            0,
          ) /
            packedToday.length /
            60_000) *
            10,
        ) / 10
      : 0;
  const low = board.stock.filter((item) => item.on_hand / item.capacity <= 0.25).length;
  const next = nextOrderToPack(board);
  const onHand = board.stock.reduce((sum, item) => sum + item.on_hand, 0);
  const capacity = board.stock.reduce((sum, item) => sum + item.capacity, 0);
  return {
    shopName: board.pod.shop_name,
    gate: board.pod.gate,
    partnerId: partnerId(board),
    avgPackMinutes,
    onTrack: avgPackMinutes <= PACK_SECONDS / 60,
    ordersToday: today.length,
    storeHealthPercent:
      board.stock.length > 0 ? Math.round(100 - (low / board.stock.length) * 100) : 100,
    rating: avgPackMinutes <= PACK_SECONDS / 60 ? 4.9 : 4.5,
    toPack: board.orders.filter((order) => order.state === "PLACED" || order.state === "PICKING")
      .length,
    ridersArriving: board.orders.filter((order) => order.state === "PACKED").length,
    shelfFullPercent: capacity > 0 ? Math.round((onHand / capacity) * 100) : 0,
    newOrder: next
      ? {
          id: next.code,
          racks: racksOf(board, next),
          source: `For ${next.student} • from your PocketLoop shelf`,
          secondsLeft: Math.max(0, PACK_SECONDS - Math.floor((now - time(next.placed_at)) / 1000)),
          items: next.items.map((item) => ({ name: item.name, imageUrl: catalogImage(item.id) })),
        }
      : null,
    waiting: board.orders
      .filter((order) => order.state !== "PLACED" && order.state !== "PICKING")
      .filter((order) => now - time(order.packed_at ?? order.placed_at) < DAY)
      .reverse()
      .slice(0, 6)
      .map((order) =>
        order.state === "PACKED"
          ? {
              id: order.code,
              itemCount: quantity(order),
              rack: racksOf(board, order),
              status: "ready" as const,
              riderEta: "2 min away",
              riderImageUrl: rider.url,
            }
          : {
              id: order.code,
              itemCount: quantity(order),
              rack: racksOf(board, order),
              status: "picked-up" as const,
              earned: feeFor(board, order),
              pickedUpAgo: `${Math.max(1, Math.round((now - time(order.handed_at ?? order.placed_at)) / 60_000))}m ago`,
            },
      ),
  };
}

export function toScanOrder(board: ShopBoard, now: number): ScanOrder | null {
  const order = nextOrderToPack(board);
  if (!order) return null;
  return {
    orderId: order.id,
    id: order.code,
    gate: board.pod.gate,
    partnerId: partnerId(board),
    secondsLeft: Math.max(0, PACK_SECONDS - Math.floor((now - time(order.placed_at)) / 1000)),
    earnOnCompletion: feeFor(board, order),
    cameraImageUrl: scanView.url,
    items: order.items.map((item) => ({
      id: item.id,
      quantity: item.qty,
      name: item.name,
      place: placeOf(board, item.id),
      imageUrl: catalogImage(item.id),
      scanned: order.scanned.includes(item.id),
    })),
  };
}

export function toShelfStock(board: ShopBoard): ShelfStock {
  const onHand = board.stock.reduce((sum, item) => sum + item.on_hand, 0);
  const capacity = board.stock.reduce((sum, item) => sum + item.capacity, 0);
  return {
    shopName: board.pod.shop_name,
    racks: board.pod.name,
    totalSkus: board.stock.length,
    lowStockCount: board.stock.filter((item) => item.on_hand / item.capacity <= 0.25).length,
    capacityPercent: capacity > 0 ? Math.round((onHand / capacity) * 100) : 0,
    items: board.stock.map((item) => ({
      id: item.id,
      name: item.name,
      place: item.place,
      imageUrl: catalogImage(item.id),
      units: item.on_hand,
      capacity: item.capacity,
      restockRequested: item.restock,
      fastMoving: item.demand >= 15,
    })),
  };
}

export function toEarnings(board: ShopBoard, now: number): ShopEarnings {
  const packed = board.orders.filter((order) => order.packed_at !== null);
  const startOfToday = new Date(now).setHours(0, 0, 0, 0);
  const windows: Record<EarningsPeriod, { title: string; from: number }> = {
    today: { title: "Today's Handling Fees", from: startOfToday },
    week: { title: "This Week's Handling Fees", from: startOfToday - 6 * DAY },
    month: { title: "This Month's Handling Fees", from: startOfToday - 29 * DAY },
  };
  const summary = ({ title, from }: { title: string; from: number }): EarningsSummary => {
    const orders = packed.filter((order) => time(order.packed_at ?? order.placed_at) >= from);
    const fees = orders.reduce((sum, order) => sum + feeFor(board, order), 0);
    return {
      title,
      fees,
      trend: null,
      ordersPacked: orders.length,
      avgPerOrder: orders.length > 0 ? Math.round(fees / orders.length) : 0,
      bonus: 0,
    };
  };
  return {
    shopLine: `${board.pod.shop_name} • ${board.pod.gate}`,
    summaries: {
      today: summary(windows.today),
      week: summary(windows.week),
      month: summary(windows.month),
    },
    activity: [...packed]
      .reverse()
      .slice(0, 20)
      .map((order) => {
        const at = time(order.packed_at ?? order.placed_at);
        const today = sameDay(at, now);
        const clock = new Date(at).toLocaleTimeString("en-IN", {
          hour: "numeric",
          minute: "2-digit",
        });
        const day = new Date(at).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
        return {
          id: order.id,
          title: `Order #${order.code} • ${quantity(order)} Items`,
          detail: `${today ? "Today" : day}, ${clock} • ${racksOf(board, order)}`,
          amount: feeFor(board, order),
          kind: "credited" as const,
          today,
        };
      }),
  };
}

/** The cartons on the way: one for every item the shop asked to restock. */
export function toShipment(board: ShopBoard): Shipment {
  const requested = board.stock.filter((item) => item.restock);
  return {
    id: `RS-${requested.length}`,
    shopName: board.pod.shop_name,
    racks: board.pod.name,
    cameraImageUrl: cartonView.url,
    cartons: requested.map((item) => ({
      id: item.id,
      name: item.name,
      place: item.place,
      imageUrl: catalogImage(item.id),
      units: item.capacity - item.on_hand,
      verified: false,
    })),
  };
}

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

/** Data-access boundary for the shopkeeper screens. Everything but the application needs a signed-in account. */
export const shopkeeperRepository = {
  /** The shop this account is staff of; null when it has not been linked yet. */
  async getMyPod(userId: string): Promise<string | null> {
    const { data, error } = await supabase
      .from("pod_staff")
      .select("pod_id")
      .eq("user_id", userId)
      .maybeSingle();
    fail(error);
    return data?.pod_id ?? null;
  },
  /** Links this account to the shop with that partner code. */
  async claimShop(partnerCode: string): Promise<void> {
    const { error } = await supabase.rpc("shop_claim", { p_code: partnerCode.replace(/^#/, "") });
    fail(error);
  },
  async getBoard(): Promise<ShopBoard> {
    const { data, error } = await supabase.rpc("shop_board");
    fail(error);
    return boardSchema.parse(data);
  },
  async scanItem(orderId: string, skuId: string): Promise<void> {
    const { error } = await supabase.rpc("shop_scan", { p_order: orderId, p_sku: skuId });
    fail(error);
  },
  async packOrder(orderId: string): Promise<void> {
    const { error } = await supabase.rpc("shop_pack", { p_order: orderId });
    fail(error);
  },
  async requestRestock(skuId: string): Promise<void> {
    const { error } = await supabase.rpc("shop_request_restock", { p_sku: skuId });
    fail(error);
  },
  /** Fills the shelves of the received items; returns how many were filled. */
  async receiveStock(skuIds: string[]): Promise<number> {
    const { data, error } = await supabase.rpc("shop_receive", { p_skus: skuIds });
    fail(error);
    return data ?? 0;
  },
  async submitApplication(application: ShopApplication): Promise<void> {
    const { error } = await supabase.from("shop_applications").insert({
      shop_name: application.shopName.trim(),
      owner_name: application.ownerName.trim(),
      mobile: application.mobile.replace(/\D/g, "").slice(0, 10),
      location: application.location.trim(),
      rack_size: application.rackSize,
      photo_name: application.photoName,
    });
    fail(error);
  },
};

export const myPodQueryOptions = (userId: string) =>
  queryOptions({
    queryKey: ["shopkeeper", "pod", userId],
    queryFn: () => shopkeeperRepository.getMyPod(userId),
    staleTime: 60_000,
  });

export const shopBoardQueryOptions = (userId: string) =>
  queryOptions({
    queryKey: ["shopkeeper", "board", userId],
    queryFn: () => shopkeeperRepository.getBoard(),
    staleTime: 3_000,
    refetchInterval: 8_000,
  });
