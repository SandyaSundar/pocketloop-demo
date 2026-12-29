import { queryOptions } from "@tanstack/react-query";

import beverages from "@/assets/discover/category-beverages.webp.asset.json";
import biryani from "@/assets/discover/category-biryani.webp.asset.json";
import burgers from "@/assets/discover/category-burgers.webp.asset.json";
import chaatSnacks from "@/assets/discover/category-chaat-snacks.webp.asset.json";
import desserts from "@/assets/discover/category-desserts.webp.asset.json";
import lateNight from "@/assets/discover/category-late-night.webp.asset.json";
import rollsWraps from "@/assets/discover/category-rolls-wraps.webp.asset.json";
import couponCoins from "@/assets/discover/coupon-coins.webp.asset.json";
import couponRider from "@/assets/discover/coupon-rider.webp.asset.json";
import planPocket from "@/assets/discover/plan-pocket.webp.asset.json";
import planWeekly from "@/assets/discover/plan-weekly.webp.asset.json";
import {
  CAMPUS,
  catalogRepository,
  type ComboRow,
  type MenuItemRow,
  type VenueRow,
} from "@/features/catalog/data/catalog.repository";
import { catalogImage } from "@/features/catalog/images";

import type { DiscoverFeed, FoodCategory, Offer, Restaurant } from "../types";

/** Data-access boundary for the Discover screen. */
export interface DiscoverRepository {
  getDiscoverFeed(): Promise<DiscoverFeed>;
}

const CATEGORIES: (FoodCategory & { pattern: RegExp })[] = [
  { id: "biryani", label: "Biryani", imageUrl: biryani.url, pattern: /biryani|mandi/i },
  { id: "burgers", label: "Burgers", imageUrl: burgers.url, pattern: /burger|pizza/i },
  {
    id: "rolls-wraps",
    label: "Rolls & Wraps",
    imageUrl: rollsWraps.url,
    pattern: /\broll|wrap|shawarma|frankie/i,
  },
  {
    id: "chaat-snacks",
    label: "Chaat & Snacks",
    imageUrl: chaatSnacks.url,
    pattern: /chaat|snack|savour|sandwich|quick bites|starter/i,
  },
  {
    id: "desserts",
    label: "Desserts",
    imageUrl: desserts.url,
    pattern: /dessert|cake|pastr|brownie|cookie|waffle|sweet/i,
  },
  { id: "late-night", label: "Late Night", imageUrl: lateNight.url, pattern: /$^/ },
  { id: "beverages", label: "Beverages", imageUrl: beverages.url, pattern: /beverage/i },
];

/** Open at 11 pm or later (or round the clock), going by the listed hours. */
export function isLateNight(hoursSummary: string): boolean {
  if (/24 hours/i.test(hoursSummary)) return true;
  const closing = [...hoursSummary.matchAll(/-(\d{2}):(\d{2})/g)].map((m) => Number(m[1]));
  return closing.length > 0 && closing.every((hour) => hour >= 23 || hour <= 4);
}

export function isVegVenue(dietaryType: string): boolean {
  return /PURE_VEG/.test(dietaryType);
}

function offerOf(venue: VenueRow, combo: ComboRow | undefined): Offer | null {
  if (combo) return { kind: "combo", label: `${combo.title} ₹${combo.price}` };
  if (venue.offer_banner) return { kind: "discount", label: venue.offer_banner };
  return null;
}

function toRestaurant(
  venue: VenueRow,
  items: MenuItemRow[],
  combo: ComboRow | undefined,
): Restaurant | null {
  const inStock = items.filter((item) => item.in_stock);
  const featured =
    inStock.find((item) => item.is_pocket_pick) ??
    inStock.find((item) => item.is_bestseller) ??
    inStock[0];
  if (!featured) return null;
  const text = items.map((item) => `${item.category} ${item.name}`).join(" ");
  const eta = venue.prep_mins + venue.delivery_mins;
  return {
    id: venue.id,
    name: venue.name,
    imageUrl: catalogImage(venue.id),
    imageAlt: `${venue.name} food`,
    isVeg: isVegVenue(venue.dietary_type),
    rating: Number(venue.rating),
    etaMinMinutes: eta - 5,
    etaMaxMinutes: eta,
    priceForOne: Math.round(venue.cost_for_two / 2),
    offer: offerOf(venue, combo),
    popularDish: items.find((item) => item.is_bestseller)?.name ?? null,
    featuredDish: {
      id: featured.id,
      name: featured.name,
      price: featured.price,
      available: featured.in_stock,
    },
    categoryIds: CATEGORIES.filter((category) =>
      category.id === "late-night" ? isLateNight(venue.hours_summary) : category.pattern.test(text),
    ).map((category) => category.id),
  };
}

export const discoverRepository: DiscoverRepository = {
  async getDiscoverFeed() {
    const [venues, items, combos] = await Promise.all([
      catalogRepository.getVenues(),
      catalogRepository.getAllMenuItems(),
      catalogRepository.getCombos(),
    ]);
    const byVenue = new Map<string, MenuItemRow[]>();
    for (const item of items) {
      const list = byVenue.get(item.venue_id);
      if (list) list.push(item);
      else byVenue.set(item.venue_id, [item]);
    }
    return {
      mode: "meals",
      location: { ...CAMPUS },
      pocket: { balance: 0, coins: 0, weeklyBudget: null },
      coupons: [
        {
          id: "earn-coins",
          tone: "coins",
          title: "EARN LOOP COINS",
          lines: [
            "5% back on food orders, 8% on pooled Gate Drops",
            "Spend coins on weekend Dineout bills",
          ],
          imageUrl: couponCoins.url,
          imageAlt: "Gold coins",
        },
        {
          id: "pool-delivery",
          tone: "delivery",
          title: "POOL & SAVE ON DELIVERY",
          lines: ["3 to 6 students share one Gate Drop and split the delivery fee"],
          imageUrl: couponRider.url,
          imageAlt: "Delivery rider on scooter",
        },
      ],
      categories: CATEGORIES.map(({ id, label, imageUrl }) => ({ id, label, imageUrl })),
      plans: [
        {
          id: "weekly-plan",
          title: "Weekly Plan",
          description: "Save on daily campus meals • View plans",
          imageUrl: planWeekly.url,
          imageAlt: "Weekly Plan calendar",
        },
        {
          id: "pocket",
          title: "My Pocket",
          description: "Track budget, savings & coins",
          imageUrl: planPocket.url,
          imageAlt: "My Pocket wallet",
        },
      ],
      restaurants: venues.flatMap(
        (venue) =>
          toRestaurant(
            venue,
            byVenue.get(venue.id) ?? [],
            combos.find((combo) => combo.venue_id === venue.id && !combo.is_pool_only),
          ) ?? [],
      ),
    };
  },
};

export const discoverFeedQueryOptions = () =>
  queryOptions({
    queryKey: ["discover", "feed"],
    queryFn: () => discoverRepository.getDiscoverFeed(),
    staleTime: 60_000,
  });
