/** Typed models for the Instamart (essentials) screen. Map backend responses to these. */
import type { CampusLocation, PocketSummary } from "@/features/discover/types";

export type PromoTone = "coins" | "pool";

export interface EarnPromo {
  id: string;
  tone: PromoTone;
  title: string;
  description: string;
  badge: string;
  imageUrl: string;
  imageAlt: string;
}

export interface EssentialsCategory {
  id: string;
  label: string;
  imageUrl: string;
}

export interface ComboPack {
  id: string;
  name: string;
  price: number;
  contents: string;
  tagline: string;
  imageUrl: string;
}

export type ProductPromoKind = "pool-deal" | "multi-buy" | "favorite";

export interface ProductPromo {
  kind: ProductPromoKind;
  label: string;
}

export interface Product {
  id: string;
  name: string;
  imageUrl: string;
  imageAlt: string;
  rating: number;
  deliveryMinutes: number;
  price: number;
  /** Printed MRP when higher than the price; null when there is no markdown. */
  mrp: number | null;
  /** Price when bought through a pooled order; null when there is no pool deal. */
  poolPrice: number | null;
  promo: ProductPromo | null;
  available: boolean;
  categoryIds: string[];
  lateNight: boolean;
}

export interface InstamartFeed {
  location: CampusLocation;
  pocket: PocketSummary;
  /** Headline delivery estimate, e.g. "10-15 MINS". */
  deliveryEta: string;
  promos: EarnPromo[];
  categories: EssentialsCategory[];
  combos: ComboPack[];
  products: Product[];
}

export interface PackSize {
  id: string;
  label: string;
  price: number;
  /** Printed MRP when higher than the price; null when there is no markdown. */
  mrp: number | null;
  /** Number of single units in the pack, for the per-unit price. */
  units: number;
}

export type ProductPerkKind = "offer" | "coins";

/** Everything the product page shows beyond the list card. */
export interface ProductDetails {
  brand: string;
  quantityLabel: string;
  ratingCount: number;
  rankLabel: string;
  badge: string | null;
  isVeg: boolean;
  /** Extra pictures after the main one. */
  gallery: string[];
  /** Pools open for this product right now; shown with the pool deal. */
  activePools: number;
  /** The first pack is the one the list card sells. */
  packSizes: PackSize[];
  description: string;
  facts: string[];
  perks: { kind: ProductPerkKind; text: string }[];
  relatedIds: string[];
}

export interface ProductPage {
  product: Product;
  details: ProductDetails;
  related: Product[];
  location: CampusLocation;
  deliveryEta: string;
}
