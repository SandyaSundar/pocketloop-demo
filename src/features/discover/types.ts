/** Typed models for the Discover screen. Shapes are UI-facing DTOs: map backend responses to these. */

export type ServiceMode = "meals" | "essentials";

export interface CampusLocation {
  id: string;
  label: string;
  verified: boolean;
}

export interface PocketSummary {
  /** Wallet balance in rupees. */
  balance: number;
  coins: number;
  /** Weekly budget in rupees; null until the student sets one. */
  weeklyBudget: number | null;
}

export type CouponTone = "coins" | "delivery";

export interface Coupon {
  id: string;
  tone: CouponTone;
  title: string;
  lines: string[];
  imageUrl: string;
  imageAlt: string;
}

export interface FoodCategory {
  id: string;
  label: string;
  imageUrl: string;
}

export type PlanTarget = "weekly-plan" | "pocket";

export interface PlanCard {
  id: PlanTarget;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
}

export type OfferKind = "discount" | "combo" | "bogo";

export interface Offer {
  kind: OfferKind;
  label: string;
}

export interface Dish {
  id: string;
  name: string;
  price: number;
  available: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  imageUrl: string;
  imageAlt: string;
  isVeg: boolean;
  rating: number;
  etaMinMinutes: number;
  etaMaxMinutes: number;
  priceForOne: number;
  offer: Offer | null;
  /** Shown as "Popular: …" when present. */
  popularDish: string | null;
  /** The dish the card's "Add to cart" button adds. */
  featuredDish: Dish;
  categoryIds: string[];
}

export interface DiscoverFeed {
  mode: ServiceMode;
  location: CampusLocation;
  pocket: PocketSummary;
  coupons: Coupon[];
  categories: FoodCategory[];
  plans: PlanCard[];
  restaurants: Restaurant[];
}
