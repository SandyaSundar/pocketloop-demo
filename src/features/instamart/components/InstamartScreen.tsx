import { useState } from "react";
import { toast } from "sonner";

import { AskAiFab } from "@/components/common/AskAiFab";
import { MaterialIcon } from "@/components/common/MaterialIcon";
import { PrimaryNav } from "@/components/common/PrimaryNav";
import { SearchBar } from "@/components/common/SearchBar";
import { SectionHeading } from "@/components/common/SectionHeading";
import { CartSheet } from "@/features/cart/CartSheet";
import { useCart } from "@/features/cart/cart-context";
import { usePocketSummary } from "@/features/pocket/use-pocket-summary";
import { notifyComingSoon } from "@/lib/coming-soon";

import {
  INSTAMART_FILTERS,
  filterProducts,
  hasActiveSearch,
  setQuery,
  toggleCategory,
  toggleFilter,
  type InstamartSearch,
} from "../filters";
import type { InstamartFeed, Product } from "../types";
import { ComboPackCard } from "./ComboPackCard";
import { EarnPromoCard } from "./EarnPromoCard";
import { EssentialsCategoryRail } from "./EssentialsCategoryRail";
import { InstamartBrandRow } from "./InstamartBrandRow";
import { InstamartFilterChips } from "./InstamartFilterChips";
import { InstamartHeader } from "./InstamartHeader";
import { ProductCard } from "./ProductCard";

interface InstamartScreenProps {
  feed: InstamartFeed;
  search: InstamartSearch;
  onSearchChange: (next: InstamartSearch) => void;
}

const CONTAINER = "mx-auto w-full max-w-3xl px-4 sm:px-6 lg:max-w-6xl lg:px-8";

export function InstamartScreen({ feed, search, onSearchChange }: InstamartScreenProps) {
  const cart = useCart();
  const pocket = usePocketSummary();
  const [cartOpen, setCartOpen] = useState(false);
  const products = filterProducts(feed.products, search);

  const addToCart = (product: Product) => {
    cart.add({
      id: product.id,
      kind: "essentials",
      name: product.name,
      restaurantName: "Instamart",
      price: product.price,
    });
    toast.success(`${product.name} added to cart`, {
      action: { label: "View cart", onClick: () => setCartOpen(true) },
    });
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      <InstamartHeader
        location={feed.location}
        pocket={pocket}
        cartCount={cart.count}
        onLocationClick={() => notifyComingSoon("Changing your campus location")}
        onCartClick={() => {
          toast.dismiss();
          setCartOpen(true);
        }}
        navigation={<PrimaryNav variant="inline" activeId="instamart" />}
      />

      <div className="bg-linear-to-b from-pocket to-background">
        <div className={`${CONTAINER} flex flex-col gap-3 pt-3 pb-2`}>
          <InstamartBrandRow deliveryEta={feed.deliveryEta} />
          <SearchBar
            query={search.q ?? ""}
            label="Search for chips, noodles, cold drinks, stationery"
            placeholder="Search for chips, noodles, cold drinks, stationery..."
            onQueryChange={(q) => onSearchChange(setQuery(search, q))}
            onVoiceSearch={() => notifyComingSoon("Voice search")}
          />
          <InstamartFilterChips
            filters={INSTAMART_FILTERS}
            activeIds={search.filters ?? []}
            onToggle={(id) => onSearchChange(toggleFilter(search, id))}
          />
        </div>
      </div>

      <main className={`${CONTAINER} flex flex-1 flex-col gap-4 pt-2 pb-28 md:gap-6 lg:pb-44`}>
        <section className="flex flex-col gap-2">
          <SectionHeading>Earn &amp; Win on Campus</SectionHeading>
          <div className="grid grid-cols-2 items-stretch gap-2 pb-2 md:gap-4">
            {feed.promos.map((promo) => (
              <EarnPromoCard key={promo.id} promo={promo} />
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-2 pt-1">
          <div className="flex items-center justify-between gap-2">
            <SectionHeading>Hostel Essentials by Category</SectionHeading>
            <button
              type="button"
              onClick={() => notifyComingSoon("The full category list")}
              className="inline-flex shrink-0 items-center gap-0.5 text-promo-foreground hover:underline"
            >
              <span className="text-label-md">See all</span>
              <MaterialIcon name="chevron_right" className="text-[15px]" />
            </button>
          </div>
          <EssentialsCategoryRail
            categories={feed.categories}
            activeId={search.category}
            onSelect={(id) => onSearchChange(toggleCategory(search, id))}
          />
        </section>

        <section className={feed.combos.length > 0 ? "flex flex-col gap-2" : "hidden"}>
          <SectionHeading>Student Dorm Combos &amp; PocketLoop Packs</SectionHeading>
          <div className="grid grid-cols-2 items-stretch gap-2 md:gap-4">
            {feed.combos.map((combo) => (
              <ComboPackCard
                key={combo.id}
                combo={combo}
                onSelect={(selected) => notifyComingSoon(selected.name)}
              />
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <SectionHeading>Top Student Favorites (Hostel Block 4 Picks)</SectionHeading>
          {products.length > 0 ? (
            <div className="flex flex-col gap-3 md:grid md:grid-cols-2 md:gap-4 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} onAdd={addToCart} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-start gap-2 rounded-xl border border-border bg-secondary p-4">
              <p className="font-display text-title-md text-foreground">No essentials match</p>
              <p className="text-body-sm text-muted-foreground">
                Try a different search, or remove a filter or category.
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

      <AskAiFab label="Ask AI" mascotClassName="h-24" />
      <PrimaryNav variant="bar" activeId="instamart" activeIndicator />
      <CartSheet open={cartOpen} onOpenChange={setCartOpen} />
    </div>
  );
}
