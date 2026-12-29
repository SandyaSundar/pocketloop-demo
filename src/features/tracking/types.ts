/** Typed models for the live Gate Drop tracking screen. */

export type TimelineState = "done" | "current" | "upcoming";

export interface TimelineStep {
  id: string;
  title: string;
  /** Extra line under the title; null when there is none. */
  detail: string | null;
  state: TimelineState;
}

export interface PoolMember {
  seat: number;
  name: string;
  dish: string;
  avatarUrl: string;
  isYou: boolean;
}

export type TrackedStatus = "waiting-pool" | "preparing" | "on-the-way" | "delivered";

export interface TrackedOrder {
  /** Backend id, used to cancel the order. */
  id: string;
  orderId: string;
  /** Pool code; null for an order that is not pooled. */
  poolId: string | null;
  status: TrackedStatus;
  headline: string;
  /** True while the student can still cancel. */
  canCancel: boolean;
  restaurantName: string;
  dishName: string;
  seatsFilled: number;
  seatsTotal: number;
  etaMinutes: number;
  /** Clock time of arrival, e.g. "12:42 PM". */
  etaClock: string;
  dropPoint: string;
  dropBox: string;
  mapUrl: string;
  partner: { name: string; firstName: string; avatarUrl: string; status: string };
  timelineNote: string;
  steps: TimelineStep[];
  members: PoolMember[];
  /** Rupees saved by the whole pool. */
  poolSavings: number;
  quantity: number;
  paid: number;
  coinsEarned: number;
}
