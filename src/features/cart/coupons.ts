/** Coupon rules for food checkout. The backend applies the same rules when the order is placed. */
export interface CouponRule {
  code: string;
  title: string;
  discountType: string;
  discountValue: number;
  minOrder: number;
  maxDiscount: number;
  /** Empty means every restaurant. */
  venueIds: string[];
  /** Three-letter days ("MON"); empty means every day. */
  validDays: string[];
  isPoolOnly: boolean;
}

export interface CouponContext {
  subtotal: number;
  /** null when the cart's restaurant is unknown; the backend still checks it. */
  venueId: string | null;
  pooled: boolean;
  /** Three-letter day in campus time, e.g. "SAT". */
  day: string;
}

export type CouponResult = { ok: true; discount: number } | { ok: false; problem: string };

/** The discount a coupon gives on this cart, or why it can't be used. */
export function couponDiscount(coupon: CouponRule, cart: CouponContext): CouponResult {
  if (
    coupon.venueIds.length > 0 &&
    cart.venueId !== null &&
    !coupon.venueIds.includes(cart.venueId)
  ) {
    return { ok: false, problem: "This coupon is not valid at this restaurant." };
  }
  if (coupon.validDays.length > 0 && !coupon.validDays.includes(cart.day)) {
    return { ok: false, problem: "This coupon is not valid today." };
  }
  if (coupon.isPoolOnly && !cart.pooled) {
    return { ok: false, problem: "This coupon only works on pooled orders." };
  }
  if (cart.subtotal < coupon.minOrder) {
    return {
      ok: false,
      problem: `Add items worth ₹${coupon.minOrder} or more to use this coupon.`,
    };
  }
  const raw =
    coupon.discountType === "PERCENT"
      ? Math.floor((cart.subtotal * coupon.discountValue) / 100)
      : coupon.discountValue;
  return { ok: true, discount: Math.min(raw, coupon.maxDiscount, cart.subtotal) };
}

/** "SAT" style day for a moment, in campus (India) time. */
export function campusDay(date: Date): string {
  return date
    .toLocaleDateString("en-US", { weekday: "short", timeZone: "Asia/Kolkata" })
    .toUpperCase();
}
