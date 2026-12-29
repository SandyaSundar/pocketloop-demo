import { Link } from "@tanstack/react-router";

import { MaterialIcon, type MaterialIconName } from "@/components/common/MaterialIcon";
import { VegMark } from "@/components/common/VegMark";
import { formatRupees } from "@/lib/format";

import type { OfferKind, Restaurant } from "../types";

const OFFER_ICONS: Record<OfferKind, MaterialIconName> = {
  discount: "verified",
  combo: "featured_seasonal_and_gifts",
  bogo: "sell",
};

interface RestaurantCardProps {
  restaurant: Restaurant;
  onAddToCart: (restaurant: Restaurant) => void;
}

export function RestaurantCard({ restaurant, onAddToCart }: RestaurantCardProps) {
  const { offer, popularDish, featuredDish } = restaurant;
  return (
    <article className="relative flex items-start gap-3 rounded-xl border border-border bg-background p-3 shadow-xs transition-colors hover:border-primary">
      <img
        src={restaurant.imageUrl}
        alt={restaurant.imageAlt}
        loading="lazy"
        className="h-24 w-24 shrink-0 rounded-lg object-cover"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center justify-between gap-1">
          <h3 className="min-w-0 font-display text-title-md text-foreground">
            {/* The link stretches over the whole card; the cart button sits above it. */}
            <Link
              to="/restaurant/$restaurantId"
              params={{ restaurantId: restaurant.id }}
              className="block truncate after:absolute after:inset-0 after:rounded-xl"
            >
              {restaurant.name}
            </Link>
          </h3>
          {restaurant.isVeg && <VegMark title="Veg" />}
        </div>
        <p className="text-body-sm text-muted-foreground tabular-nums">
          <span className="font-semibold text-rating">{restaurant.rating.toFixed(1)} ★</span> •{" "}
          {restaurant.etaMinMinutes}-{restaurant.etaMaxMinutes} mins •{" "}
          {formatRupees(restaurant.priceForOne)} for one
        </p>
        {offer && (
          <div className="inline-flex w-fit max-w-full items-center gap-1 rounded-sm bg-promo px-2 py-0.5 text-promo-foreground">
            <MaterialIcon name={OFFER_ICONS[offer.kind]} className="shrink-0 text-[13px]" />
            <span className="text-label-sm">{offer.label}</span>
          </div>
        )}
        <div className="mt-1 flex items-center justify-between gap-1">
          {popularDish ? (
            <span className="flex min-w-0 items-center gap-1 text-label-sm text-muted-foreground">
              <MaterialIcon name="star" className="shrink-0 text-[13px] text-star" />
              <span className="truncate">Popular: {popularDish}</span>
            </span>
          ) : (
            <span />
          )}
          <button
            type="button"
            disabled={!featuredDish.available}
            onClick={() => onAddToCart(restaurant)}
            aria-label={`Add to cart: ${featuredDish.name} from ${restaurant.name}`}
            className="relative z-10 inline-flex shrink-0 items-center gap-1 rounded-base bg-primary px-3 py-1.5 text-primary-foreground transition-opacity duration-[120ms] ease-state-change hover:opacity-95 active:opacity-80 disabled:opacity-50"
          >
            <MaterialIcon name="shopping_cart" className="text-[14px]" />
            <span className="text-label-lg">
              {featuredDish.available ? "Add to cart" : "Unavailable"}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}
