import { queryOptions } from "@tanstack/react-query";

import chipsSnacks from "@/assets/instamart/category-chips-snacks.webp.asset.json";
import dormHygiene from "@/assets/instamart/category-dorm-hygiene.webp.asset.json";
import drinksSoda from "@/assets/instamart/category-drinks-soda.webp.asset.json";
import lateNightBites from "@/assets/instamart/category-late-night-bites.webp.asset.json";
import noodlesSoup from "@/assets/instamart/category-noodles-soup.webp.asset.json";
import stationeryLab from "@/assets/instamart/category-stationery-lab.webp.asset.json";
import teaCoffee from "@/assets/instamart/category-tea-coffee.webp.asset.json";
import promoCoins from "@/assets/instamart/promo-coins.webp.asset.json";
import promoRider from "@/assets/instamart/promo-rider.webp.asset.json";
import {
  CAMPUS,
  catalogRepository,
  type ShopItemRow,
} from "@/features/catalog/data/catalog.repository";
import { catalogImage } from "@/features/catalog/images";

import type {
  EssentialsCategory,
  InstamartFeed,
  Product,
  ProductDetails,
  ProductPage,
} from "../types";

/** Data-access boundary for the Instamart (campus essentials shop) screens. */
export interface InstamartRepository {
  getInstamartFeed(): Promise<InstamartFeed>;
  /** null when no product has this id. */
  getProductPage(productId: string): Promise<ProductPage | null>;
}

const DELIVERY_ETA = "10-15 MINS";
/** Essentials orders earn this share of their value back as Loop Coins. */
export const ESSENTIALS_COIN_PERCENT = 5;

const CATEGORIES: EssentialsCategory[] = [
  { id: "noodles-soup", label: "Noodles & Soup", imageUrl: noodlesSoup.url },
  { id: "chips-snacks", label: "Chips & Snacks", imageUrl: chipsSnacks.url },
  { id: "drinks-soda", label: "Drinks & Soda", imageUrl: drinksSoda.url },
  { id: "late-night-bites", label: "Late Night Bites", imageUrl: lateNightBites.url },
  { id: "stationery-lab", label: "Stationery & Lab", imageUrl: stationeryLab.url },
  { id: "dorm-hygiene", label: "Dorm & Hygiene", imageUrl: dormHygiene.url },
  { id: "tea-coffee", label: "Tea & Coffee", imageUrl: teaCoffee.url },
];

const LATE_NIGHT = new Set(["noodles-soup", "chips-snacks", "late-night-bites", "tea-coffee"]);
const EDIBLE = new Set([
  "noodles-soup",
  "chips-snacks",
  "late-night-bites",
  "tea-coffee",
  "drinks-soda",
]);

function toProduct(item: ShopItemRow): Product {
  const lateNight = LATE_NIGHT.has(item.category);
  return {
    id: item.id,
    name: item.name,
    imageUrl: catalogImage(item.id),
    imageAlt: item.name,
    rating: item.demand >= 15 ? 4.6 : 4.4,
    deliveryMinutes: 12,
    price: item.price,
    mrp: null,
    poolPrice: null,
    promo: item.studentTag ? { kind: "favorite", label: item.studentTag } : null,
    available: item.onHand > 0,
    categoryIds:
      lateNight && item.category !== "late-night-bites"
        ? [item.category, "late-night-bites"]
        : [item.category],
    lateNight,
  };
}

function toDetails(item: ShopItemRow, all: ShopItemRow[]): ProductDetails {
  const category = CATEGORIES.find((entry) => entry.id === item.category)?.label ?? "Essentials";
  const sameShelf = all.filter((other) => other.category === item.category);
  const rank = [...sameShelf]
    .sort((a, b) => b.demand - a.demand)
    .findIndex((o) => o.id === item.id);
  const coins = Math.floor((item.price * ESSENTIALS_COIN_PERCENT) / 100);
  return {
    brand: "PocketLoop Essentials",
    quantityLabel: item.onHand > 0 ? `${item.onHand} left at the gate shop` : "Out of stock",
    ratingCount: item.demand * 12,
    rankLabel: `#${rank + 1} in ${category}`,
    badge: item.demand >= 20 ? "Best Seller" : null,
    isVeg: EDIBLE.has(item.category),
    gallery: [],
    activePools: 0,
    packSizes: [{ id: "single", label: "1 unit", price: item.price, mrp: null, units: 1 }],
    description: `${item.name}, packed at the campus gate shop and handed over at your gate drop point.`,
    facts: [`Category: ${category}`, "Sold by: your campus gate shop", "Pickup: gate drop point"],
    perks:
      item.earnCoins && coins > 0
        ? [{ kind: "coins", text: `Earn ${coins} Loop Coins on this purchase` }]
        : [],
    relatedIds: all
      .filter((other) => other.id !== item.id)
      .sort((a, b) => Number(b.category === item.category) - Number(a.category === item.category))
      .slice(0, 3)
      .map((other) => other.id),
  };
}

export const instamartRepository: InstamartRepository = {
  async getInstamartFeed() {
    const items = await catalogRepository.getShopItems();
    return {
      location: { ...CAMPUS },
      pocket: { balance: 0, coins: 0, weeklyBudget: null },
      deliveryEta: DELIVERY_ETA,
      promos: [
        {
          id: "earn-coins",
          tone: "coins",
          title: "EARN LOOP COINS",
          description: `Get ${ESSENTIALS_COIN_PERCENT}% back in coins on essentials • Use coins on weekend Dineout bills`,
          badge: "PocketLoop Exclusive",
          imageUrl: promoCoins.url,
          imageAlt: "Gold coins",
        },
        {
          id: "gate-pickup",
          tone: "pool",
          title: "PACKED AT YOUR GATE",
          description: "Your campus shop packs the order in minutes • No delivery fee",
          badge: "Gate Shop",
          imageUrl: promoRider.url,
          imageAlt: "Delivery rider on scooter",
        },
      ],
      categories: CATEGORIES,
      combos: [],
      products: items.map(toProduct),
    };
  },
  async getProductPage(productId) {
    const items = await catalogRepository.getShopItems();
    const item = items.find((entry) => entry.id === productId);
    if (!item) return null;
    const details = toDetails(item, items);
    return {
      product: toProduct(item),
      details,
      related: details.relatedIds.flatMap((id) => {
        const related = items.find((entry) => entry.id === id);
        return related ? [toProduct(related)] : [];
      }),
      location: { ...CAMPUS },
      deliveryEta: DELIVERY_ETA,
    };
  },
};

export const instamartFeedQueryOptions = () =>
  queryOptions({
    queryKey: ["instamart", "feed"],
    queryFn: () => instamartRepository.getInstamartFeed(),
    staleTime: 30_000,
  });

export const productPageQueryOptions = (productId: string) =>
  queryOptions({
    queryKey: ["instamart", "product", productId],
    queryFn: () => instamartRepository.getProductPage(productId),
    staleTime: 30_000,
  });
