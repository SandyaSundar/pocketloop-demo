import type { CampusLocation, PocketSummary } from "@/features/discover/types";

export interface DineoutRestaurant {
  id: string;
  name: string;
  area: string;
  imageUrl: string;
  rating: number;
  etaMinutes: number | null;
  distanceKm: number;
  priceForTwo: number;
  discountPercent: number;
  offerLabel: string;
  /** Coin redemption note; null when coins aren't accepted. */
  coinNote: string | null;
  studentDiscount: boolean;
  buffet: boolean;
  cafe: boolean;
}

export interface DineoutFeed {
  location: CampusLocation;
  pocket: PocketSummary;
  bannerImageUrl: string;
  restaurants: DineoutRestaurant[];
}

export type AmenityId = "wifi" | "charging" | "group" | "ac" | "coins" | "outdoor" | "music";

export interface DineoutRestaurantDetail {
  restaurant: DineoutRestaurant;
  location: CampusLocation;
  pocket: PocketSummary;
  photos: { url: string; alt: string }[];
  reviewsLabel: string;
  cuisines: string[];
  /** Most coins one bill can redeem here; 0 when coins aren't accepted. */
  coinLimit: number;
  /** Menu item ids shown under "Menu Highlights". */
  highlightIds: string[];
  amenities: AmenityId[];
  address: string;
  mapImageUrl: string;
}
