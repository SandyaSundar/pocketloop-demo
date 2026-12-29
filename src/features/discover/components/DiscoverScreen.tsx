import { useState } from "react";
import { toast } from "sonner";

import { AskAiFab } from "@/components/common/AskAiFab";
import { PrimaryNav } from "@/components/common/PrimaryNav";
import { SearchBar } from "@/components/common/SearchBar";
import { SectionHeading } from "@/components/common/SectionHeading";
import { CartSheet } from "@/features/cart/CartSheet";
import { useCart } from "@/features/cart/cart-context";
import { usePocketSummary } from "@/features/pocket/use-pocket-summary";
import { notifyComingSoon } from "@/lib/coming-soon";

import {
  FILTERS,
  filterRestaurants,
  hasActiveSearch,
  setQuery,
  toggleCategory,
  toggleFilter,
  type DiscoverSearch,
} from "../filters";
import type { DiscoverFeed, Restaurant } from "../types";
import { AppHeader } from "./AppHeader";
import { CategoryRail } from "./CategoryRail";
import { CouponCard } from "./CouponCard";
import { FilterChips } from "./FilterChips";
import { PlanCardLink } from "./PlanCardLink";
import { RestaurantCard } from "./RestaurantCard";

interface DiscoverScreenProps {
  feed: DiscoverFeed;
  search: DiscoverSearch;
  onSearchChange: (next: DiscoverSearch) => void;
}

export function DiscoverScreen({ feed, search, onSearchChange }: DiscoverScreenProps) {
  const cart = useCart();
  const pocket = usePocketSummary();
  const [cartOpen, setCartOpen] = useState(false);
  const restaurants = filterRestaurants(feed.restaurants, search);

  const addToCart = (restaurant: Restaurant) => {
    const dish = restaurant.featuredDish;
    cart.add({
      id: dish.id,
      venueId: restaurant.id,
      name: dish.name,
      restaurantName: restaurant.name,
      price: dish.price,
    });
    toast.success(`${dish.name} added to cart`, {
      action: { label: "View cart", onClick: () => setCartOpen(true) },
    });
  };

  const nav = (variant: "bar" | "inline") => <PrimaryNav variant={variant} activeId="food" />;

  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      <AppHeader
        location={feed.location}
        pocket={pocket}
        cartCount={cart.count}
        onLocationClick={() => notifyComingSoon("Changing your campus location")}
        onCartClick={() => {
          toast.dismiss();
          setCartOpen(true);
        }}
        navigation={nav("inline")}
      />

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 pt-2 pb-28 sm:px-6 md:gap-6 lg:max-w-6xl lg:px-8 lg:pb-44">
        <section className="flex flex-col gap-3">
          <div>
            <h1 className="font-display text-headline-lg-mobile tracking-[-0.04em] text-foreground min-[390px]:whitespace-nowrap md:text-headline-lg md:tracking-[-0.04em]">
              Discover Campus Swiggy Deals <span aria-hidden="true">🎓</span>
            </h1>
            <p className="mt-0.5 text-body-md text-muted-foreground">
              Curated student offers, combos &amp; late-night bites
            </p>
          </div>

          <SearchBar
            query={search.q ?? ""}
            label="Search for dishes, campus cafes, snacks"
            placeholder="Search for dishes, campus cafes, snacks..."
            onQueryChange={(q) => onSearchChange(setQuery(search, q))}
            onVoiceSearch={() => notifyComingSoon("Voice search")}
          />

          <FilterChips
            filters={FILTERS}
            activeIds={search.filters ?? []}
            onToggle={(id) => onSearchChange(toggleFilter(search, id))}
          />
        </section>

        <section className="flex flex-col gap-2">
          <SectionHeading>Student Combo Coupons</SectionHeading>
          <div className="grid grid-cols-2 items-stretch gap-2 md:gap-4">
            {feed.coupons.map((coupon) => (
              <CouponCard key={coupon.id} coupon={coupon} />
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <SectionHeading>Craving on Campus?</SectionHeading>
          <CategoryRail
            categories={feed.categories}
            activeId={search.category}
            onSelect={(id) => onSearchChange(toggleCategory(search, id))}
          />
        </section>

        <section className="flex flex-col gap-2">
          <SectionHeading>Student Plans &amp; Pocket</SectionHeading>
          <div className="grid grid-cols-2 items-stretch gap-2 md:gap-4">
            {feed.plans.map((plan) => (
              <PlanCardLink
                key={plan.id}
                plan={plan}
                onSelect={(selected) => notifyComingSoon(selected.title)}
              />
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <SectionHeading>Top Student Favorites</SectionHeading>
          {restaurants.length > 0 ? (
            <div className="flex flex-col gap-3 md:grid md:grid-cols-2 md:gap-4 xl:grid-cols-3">
              {restaurants.map((restaurant) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  onAddToCart={addToCart}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-start gap-2 rounded-xl border border-border bg-secondary p-4">
              <p className="font-display text-title-md text-foreground">No campus spots match</p>
              <p className="text-body-sm text-muted-foreground">
                Try a different search, or remove a filter or craving.
              </p>
              {hasActiveSearch(search) && (
                <button
                  type="button"
                  onClick={() => onSearchChange({})}
                  className="rounded-base bg-primary px-3 py-1.5 text-label-lg text-primary-foreground"
                >
                  Clear search and filters
                </button>
              )}
            </div>
          )}
        </section>
      </main>

      <AskAiFab />
      {nav("bar")}
      <CartSheet open={cartOpen} onOpenChange={setCartOpen} />
    </div>
  );
}
