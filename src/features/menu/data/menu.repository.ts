import { queryOptions } from "@tanstack/react-query";

import friendOne from "@/assets/crew/crew-aarav.webp.asset.json";
import friendThree from "@/assets/crew/crew-friend.webp.asset.json";
import friendTwo from "@/assets/crew/crew-rohan.webp.asset.json";
import {
  CAMPUS,
  catalogRepository,
  type ComboRow,
  type CouponRow,
  type MenuItemRow,
  type VenueRow,
} from "@/features/catalog/data/catalog.repository";
import { catalogImage } from "@/features/catalog/images";

import type { MenuDish, RestaurantMenu, RestaurantMenuItem, RestaurantMenuSection } from "../types";

/** Data-access boundary for dishes and restaurant menus. */
export interface MenuRepository {
  /** Student picks across every restaurant: pocket picks, bestsellers and dineout favourites. */
  getMenu(): Promise<MenuDish[]>;
  /** null when the restaurant doesn't exist. */
  getRestaurantMenu(restaurantId: string): Promise<RestaurantMenu | null>;
}

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function comboContents(
  combo: ComboRow,
): { id: string; venueId: string; name: string; qty: number }[] {
  if (!Array.isArray(combo.items)) return [];
  return combo.items.flatMap((raw) => {
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return [];
    const { id, venueId, name, qty } = raw;
    return typeof id === "string" && typeof venueId === "string" && typeof name === "string"
      ? [{ id, venueId, name, qty: typeof qty === "number" ? qty : 1 }]
      : [];
  });
}

/** Combos whose dishes all come from the restaurant itself can be ordered there. */
export function isOrderableCombo(combo: ComboRow): boolean {
  const contents = comboContents(combo);
  return contents.length > 0 && contents.every((item) => item.venueId === combo.venue_id);
}

function toMenuItem(item: MenuItemRow): RestaurantMenuItem {
  return {
    id: item.id,
    name: item.name,
    price: item.price,
    ...(item.mrp > item.price ? { originalPrice: item.mrp } : {}),
    isVeg: item.is_veg,
    description: [item.description, item.portion].filter(Boolean).join(" • "),
    ...(item.is_bestseller ? { badge: "bestseller" as const } : {}),
    ...(item.is_pocket_pick ? { tag: "Pocket Pick" } : {}),
  };
}

function toComboItem(combo: ComboRow, venueId: string, items: MenuItemRow[]): RestaurantMenuItem {
  const contents = comboContents(combo);
  const dishes = contents.flatMap((part) => items.find((item) => item.id === part.id) ?? []);
  return {
    id: combo.id,
    name: combo.title,
    price: combo.price,
    originalPrice: combo.regular_total,
    isVeg: dishes.length > 0 && dishes.every((dish) => dish.is_veg),
    description: contents.map((part) => `${part.qty} x ${part.name}`).join(" + "),
    imageUrl: catalogImage(venueId),
    tag: combo.is_pool_only ? "Pool Deal" : `Serves ${combo.serves}`,
  };
}

function couponCard(coupon: CouponRow): RestaurantMenu["coupons"][number] {
  return {
    id: coupon.code,
    eyebrow:
      coupon.discount_type === "PERCENT"
        ? `${coupon.discount_value}% off`
        : `Flat ₹${coupon.discount_value} off`,
    title: `Use code ${coupon.code}`,
    note: `${coupon.is_pool_only ? "Pool orders • " : ""}Above ₹${coupon.min_order}`,
  };
}

function toRestaurantMenu(
  venue: VenueRow,
  items: MenuItemRow[],
  combos: ComboRow[],
  coupons: CouponRow[],
): RestaurantMenu {
  const sections: RestaurantMenuSection[] = [];
  const venueCombos = combos.filter(
    (combo) => combo.venue_id === venue.id && isOrderableCombo(combo),
  );
  if (venueCombos.length > 0) {
    sections.push({
      id: "combos",
      title: "PocketLoop Student Combos",
      chipLabel: "Student Combos",
      kind: "combo",
      items: venueCombos.map((combo) => toComboItem(combo, venue.id, items)),
    });
  }
  for (const item of items) {
    const id = slug(item.category);
    const section = sections.find((existing) => existing.id === id);
    if (section) section.items.push(toMenuItem(item));
    else
      sections.push({
        id,
        title: item.category,
        chipLabel: item.category,
        kind: "regular",
        items: [toMenuItem(item)],
      });
  }
  const eta = venue.prep_mins + venue.delivery_mins;
  return {
    restaurantId: venue.id,
    name: venue.name,
    locationLabel: CAMPUS.label,
    cuisines: venue.cuisines,
    rating: Number(venue.rating),
    reviewsLabel: `${venue.rating_count} reviews`,
    etaLabel: `${eta - 5}-${eta} mins`,
    distanceLabel: `${Number(venue.distance_km)} km`,
    priceForOne: Math.round(venue.cost_for_two / 2),
    area: venue.area,
    offerLabel: venue.offer_banner ?? "Pool with 3+ students to cut the delivery fee",
    poolingFriendImages: venue.is_pool_eligible
      ? [friendOne.url, friendTwo.url, friendThree.url]
      : [],
    coupons: coupons
      .filter((coupon) => coupon.venue_ids.length === 0 || coupon.venue_ids.includes(venue.id))
      .map(couponCard),
    sections,
  };
}

export function toMenuDish(item: MenuItemRow, venue: VenueRow): MenuDish {
  const eta = venue.prep_mins + venue.delivery_mins;
  return {
    id: item.id,
    venueId: venue.id,
    name: item.name,
    restaurantName: venue.name,
    price: item.price,
    isVeg: item.is_veg,
    description: item.description,
    imageUrl: catalogImage(venue.id),
    rating: Number(venue.rating),
    etaMinutes: eta,
    badge: item.is_pocket_pick
      ? { label: "Pocket Pick", tone: "teal" }
      : { label: "Campus Pool", tone: "pool" },
    notes: venue.is_pool_eligible
      ? [{ label: "15-Min Pool • Split the delivery fee", tone: "promo", pooling: true }]
      : [],
  };
}

export const menuRepository: MenuRepository = {
  async getMenu() {
    const [venues, items, dineout] = await Promise.all([
      catalogRepository.getVenues(),
      catalogRepository.getAllMenuItems(),
      catalogRepository.getDineoutVenues(),
    ]);
    const signature = new Set(
      dineout.flatMap((row) =>
        Array.isArray(row.signature_dishes)
          ? row.signature_dishes.flatMap((dish) =>
              typeof dish === "object" &&
              dish !== null &&
              !Array.isArray(dish) &&
              typeof dish["id"] === "string"
                ? [dish["id"]]
                : [],
            )
          : [],
      ),
    );
    // Restaurants first, in their listed order, then each one's picks in menu order.
    return venues.flatMap((venue) =>
      items
        .filter((item) => item.venue_id === venue.id && item.in_stock)
        .filter((item) => item.is_pocket_pick || item.is_bestseller || signature.has(item.id))
        .map((item) => toMenuDish(item, venue)),
    );
  },
  async getRestaurantMenu(restaurantId) {
    const venue = await catalogRepository.getVenue(restaurantId);
    if (!venue) return null;
    const [items, combos, coupons] = await Promise.all([
      catalogRepository.getMenuItems(restaurantId),
      catalogRepository.getCombos(),
      catalogRepository.getCoupons(),
    ]);
    return toRestaurantMenu(venue, items, combos, coupons);
  },
};

export const menuQueryOptions = () =>
  queryOptions({
    queryKey: ["menu"],
    queryFn: () => menuRepository.getMenu(),
    staleTime: 60_000,
  });

export const restaurantMenuQueryOptions = (restaurantId: string) =>
  queryOptions({
    queryKey: ["menu", "restaurant", restaurantId],
    queryFn: () => menuRepository.getRestaurantMenu(restaurantId),
    staleTime: 60_000,
  });
