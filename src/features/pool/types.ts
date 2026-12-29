export interface PoolSeatOffer {
  seat: number;
  avatarUrl: string;
  pitch: string;
}

export interface PoolSeat {
  name: string;
  initials: string;
  dish: string;
  isYou: boolean;
}

/** The pool a student's order is waiting in. */
export interface PoolView {
  /** The student's own order in this pool; cancelling it leaves the pool. */
  orderId: string;
  code: string;
  dropPoint: string;
  state: "OPEN" | "LOCKED" | "CANCELLED";
  /** When the 15-minute window closes, in epoch milliseconds. */
  closesAt: number;
  members: PoolSeat[];
  openSeats: PoolSeatOffer[];
  myOrder: { dishName: string; restaurantName: string; quantity: number; total: number };
  /** Delivery fee per student right now, and what going solo would cost. */
  deliveryFee: number;
  soloFee: number;
}
