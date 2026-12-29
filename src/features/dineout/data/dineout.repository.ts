import { queryOptions } from "@tanstack/react-query";

import coinsBanner from "@/assets/dineout/coins-banner.webp.asset.json";
import routeMap from "@/assets/restaurant/route-map.webp.asset.json";
import {
  CAMPUS,
  catalogRepository,
  type DineoutVenueRow,
  type VenueRow,
} from "@/features/catalog/data/catalog.repository";
import { catalogImage } from "@/features/catalog/images";

import type { AmenityId, DineoutFeed, DineoutRestaurant, DineoutRestaurantDetail } from "../types";

/** Data-access boundary for the Dineout screens. */
export interface DineoutRepository {
  getDineoutFeed(): Promise<DineoutFeed>;
  /** null when the restaurant doesn't exist or doesn't take dineout guests. */
  getRestaurantDetail(restaurantId: string): Promise<DineoutRestaurantDetail | null>;
}

interface DineoutOffer {
  title: string;
  type: string;
  percent: number;
}

function offersOf(row: DineoutVenueRow): DineoutOffer[] {
  if (!Array.isArray(row.offers)) return [];
  return row.offers.flatMap((raw) => {
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return [];
    const { title, type, percent } = raw;
    return typeof title === "string" && typeof type === "string"
      ? [{ title, type, percent: typeof percent === "number" ? percent : 0 }]
      : [];
  });
}

function signatureIds(row: DineoutVenueRow): string[] {
  if (!Array.isArray(row.signature_dishes)) return [];
  return row.signature_dishes.flatMap((raw) =>
    typeof raw === "object" && raw !== null && !Array.isArray(raw) && typeof raw["id"] === "string"
      ? [raw["id"]]
      : [],
  );
}

function toRestaurant(venue: VenueRow, row: DineoutVenueRow): DineoutRestaurant {
  const offers = offersOf(row);
  const percent = Math.max(0, ...offers.map((offer) => offer.percent));
  return {
    id: venue.id,
    name: venue.name,
    area: venue.area,
    imageUrl: catalogImage(venue.id),
    rating: Number(venue.rating),
    etaMinutes: null,
    distanceKm: Number(venue.distance_km),
    priceForTwo: venue.cost_for_two,
    discountPercent: percent,
    offerLabel: offers[0]?.title ?? row.student_banner,
    coinNote:
      row.max_coins > 0
        ? `Redeem up to ${row.max_coins} Coins (Save ₹${row.max_coins}) • Sat & Sun`
        : null,
    studentDiscount: row.student_banner.length > 0,
    buffet: /buffet/i.test(row.dining_type),
    cafe: /cafe|bakery/i.test(`${row.dining_type} ${venue.category}`),
  };
}

function amenitiesOf(row: DineoutVenueRow): AmenityId[] {
  const tags = row.ambience_tags.join(" ").toLowerCase();
  const amenities: AmenityId[] = [];
  if (/wifi|study|work/.test(tags)) amenities.push("wifi", "charging");
  if (row.seating_capacity >= 30 || /group|family/.test(tags)) amenities.push("group");
  if (/\bac\b|air/.test(tags)) amenities.push("ac");
  if (row.max_coins > 0) amenities.push("coins");
  if (/outdoor|open|terrace|highway/.test(tags)) amenities.push("outdoor");
  if (/music|lively/.test(tags)) amenities.push("music");
  return amenities;
}

async function loadPairs(): Promise<{ venue: VenueRow; row: DineoutVenueRow }[]> {
  const [venues, rows] = await Promise.all([
    catalogRepository.getVenues(),
    catalogRepository.getDineoutVenues(),
  ]);
  return venues.flatMap((venue) => {
    const row = rows.find((candidate) => candidate.venue_id === venue.id);
    return row ? [{ venue, row }] : [];
  });
}

const NO_POCKET = { balance: 0, coins: 0, weeklyBudget: null };

export const dineoutRepository: DineoutRepository = {
  async getDineoutFeed() {
    const pairs = await loadPairs();
    return {
      location: { ...CAMPUS },
      pocket: NO_POCKET,
      bannerImageUrl: coinsBanner.url,
      restaurants: pairs.map(({ venue, row }) => toRestaurant(venue, row)),
    };
  },
  async getRestaurantDetail(restaurantId) {
    const pair = (await loadPairs()).find(({ venue }) => venue.id === restaurantId);
    if (!pair) return null;
    const { venue, row } = pair;
    const restaurant = toRestaurant(venue, row);
    return {
      restaurant,
      location: { ...CAMPUS },
      pocket: NO_POCKET,
      photos: [{ url: restaurant.imageUrl, alt: `${venue.name} photo` }],
      reviewsLabel: `${venue.rating_count} reviews`,
      cuisines: venue.cuisines,
      coinLimit: row.max_coins,
      highlightIds: signatureIds(row),
      amenities: amenitiesOf(row),
      address: venue.address,
      mapImageUrl: routeMap.url,
    };
  },
};

export const dineoutFeedQueryOptions = () =>
  queryOptions({
    queryKey: ["dineout", "feed"],
    queryFn: () => dineoutRepository.getDineoutFeed(),
    staleTime: 60_000,
  });

export const dineoutDetailQueryOptions = (restaurantId: string) =>
  queryOptions({
    queryKey: ["dineout", "restaurant", restaurantId],
    queryFn: () => dineoutRepository.getRestaurantDetail(restaurantId),
    staleTime: 60_000,
  });
