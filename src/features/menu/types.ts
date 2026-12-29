/** A dish that can be added to the cart, sent to a pool or suggested by the assistant. */
export interface MenuDish {
  id: string;
  /** The restaurant this dish is ordered from. */
  venueId: string;
  name: string;
  restaurantName: string;
  price: number;
  isVeg: boolean;
  description: string;
  imageUrl: string;
  rating: number;
  etaMinutes: number;
  /** Short badge shown beside the rating, e.g. "Fits Cap". */
  badge: { label: string; tone: "teal" | "pool" };
  /** Extra pool and delivery notes under the description. */
  notes: { label: string; tone: "promo" | "teal"; pooling: boolean }[];
}

/** One orderable line on a restaurant's menu. */
export interface RestaurantMenuItem {
  id: string;
  name: string;
  price: number;
  /** Struck-through price before the student discount. */
  originalPrice?: number;
  isVeg: boolean;
  description?: string;
  badge?: "bestseller" | "popular";
  imageUrl?: string;
  rating?: number;
  /** Short highlight tag, e.g. "Student Deal". */
  tag?: string;
}

export interface RestaurantMenuSection {
  id: string;
  title: string;
  chipLabel: string;
  kind: "combo" | "regular";
  items: RestaurantMenuItem[];
}

export interface RestaurantMenu {
  restaurantId: string;
  name: string;
  locationLabel: string;
  cuisines: string[];
  rating: number;
  reviewsLabel: string;
  etaLabel: string;
  distanceLabel: string;
  priceForOne: number;
  area: string;
  offerLabel: string;
  /** Avatars of friends pooling from this restaurant right now. */
  poolingFriendImages: string[];
  coupons: { id: string; eyebrow: string; title: string; note: string }[];
  sections: RestaurantMenuSection[];
}
