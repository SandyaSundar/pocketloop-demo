/** A student's order as the backend reports it. */
export type OrderState = "PLACED" | "PICKING" | "PACKED" | "HANDED" | "DELIVERED" | "CANCELLED";

export interface OrderLine {
  id: string;
  name: string;
  qty: number;
  price: number;
}

export interface PoolMemberInfo {
  name: string;
  dish: string;
  you: boolean;
}

export interface OrderPool {
  id: string;
  code: string;
  state: "OPEN" | "LOCKED" | "CANCELLED";
  closesAt: string;
  lockedAt: string | null;
  finalSize: number | null;
  gate: string;
  members: PoolMemberInfo[];
}

export interface ActiveOrder {
  id: string;
  code: string;
  kind: "food" | "essentials";
  state: OrderState;
  venueId: string | null;
  items: OrderLine[];
  subtotal: number;
  deliveryFee: number;
  soloFee: number;
  platformFee: number;
  discount: number;
  couponCode: string | null;
  total: number;
  coinsEarned: number;
  coinsBasis: number;
  placedAt: string;
  /** When cooking or picking started; null while a pool is still filling. */
  startAt: string | null;
  packedAt: string | null;
  handedAt: string | null;
  deliveredAt: string | null;
  gate: string;
  venue: { name: string; prepMins: number; deliveryMins: number } | null;
  pod: { name: string; shopName: string } | null;
  pool: OrderPool | null;
}

export interface PlaceOrderInput {
  items: { id: string; qty: number }[];
  pool: boolean;
  coupon: string | null;
}
