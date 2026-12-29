import { Link } from "@tanstack/react-router";

import { usePocketSummary } from "@/features/pocket/use-pocket-summary";
import { AskAiFab } from "@/components/common/AskAiFab";
import { MaterialIcon, type MaterialIconName } from "@/components/common/MaterialIcon";
import { PrimaryNav } from "@/components/common/PrimaryNav";
import { SearchBar } from "@/components/common/SearchBar";
import { SectionHeading } from "@/components/common/SectionHeading";
import { notifyComingSoon } from "@/lib/coming-soon";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/utils";

import {
  DINEOUT_FILTERS,
  filterDineout,
  setDineoutQuery,
  toggleDineoutFilter,
  type DineoutFilterId,
  type DineoutSearch,
} from "../filters";
import type { DineoutFeed, DineoutRestaurant } from "../types";
import { DineoutHeader } from "./DineoutHeader";

interface DineoutScreenProps {
  feed: DineoutFeed;
  search: DineoutSearch;
  onSearchChange: (next: DineoutSearch) => void;
}

const FILTER_ICONS: Partial<Record<DineoutFilterId, MaterialIconName>> = {
  near: "location_on",
  coins: "monetization_on",
  "up-to-50": "verified",
};

export function DineoutScreen({ feed, search, onSearchChange }: DineoutScreenProps) {
  const restaurants = filterDineout(feed.restaurants, search);
  const pocket = usePocketSummary();
  const { coins } = pocket;

  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      <DineoutHeader
        location={feed.location}
        pocket={pocket}
        onLocationClick={() => notifyComingSoon("Changing your campus location")}
        navigation={<PrimaryNav variant="inline" activeId="dineout" />}
      />

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 pt-4 pb-32 sm:px-6 md:gap-6 lg:max-w-6xl lg:px-8 lg:pb-44">
        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-headline-lg-mobile text-balance md:text-headline-lg">
              Discover Campus Dineout Deals
            </h1>
            <p className="text-body-sm text-muted-foreground">
              Eat out &amp; save • Redeem Swiggy Coins on dining bills{" "}
              <span className="whitespace-nowrap">• Powered by PocketLoop</span>
            </p>
          </div>

          <SearchBar
            query={search.q ?? ""}
            label="Search restaurants and cafes near campus"
            placeholder="Search restaurants, cuisines, cafes near IIT Delhi..."
            onQueryChange={(q) => onSearchChange(setDineoutQuery(search, q))}
            onVoiceSearch={() => notifyComingSoon("Voice search")}
          />

          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:flex-wrap sm:px-0">
            {DINEOUT_FILTERS.map((filter) => {
              const active = search.filters?.includes(filter.id) ?? false;
              const icon = FILTER_ICONS[filter.id];
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSearchChange(toggleDineoutFilter(search, filter.id))}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-label-sm whitespace-nowrap shadow-xs transition-colors",
                    active
                      ? "border-dineout bg-pool-soft text-dineout"
                      : "border-border bg-background hover:border-dineout",
                  )}
                >
                  {icon && (
                    <MaterialIcon
                      name={icon}
                      filled
                      className={cn(
                        "text-[14px]",
                        filter.id === "coins" ? "text-star" : "text-dineout",
                      )}
                    />
                  )}
                  {filter.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="relative overflow-hidden rounded-xl bg-linear-to-r from-dineout to-dineout-bright p-4 text-primary-foreground shadow-md">
          <img
            src={feed.bannerImageUrl}
            alt=""
            className="absolute top-0 right-0 h-full w-44 object-cover opacity-90 md:w-72"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-r from-dineout from-45% via-dineout/80 via-70% to-dineout/20"
          />
          <div className="relative z-10 flex justify-end">
            <span className="rounded-md bg-dineout/85 px-1.5 py-0.5 text-right font-display text-[11px] leading-tight font-bold">
              Swiggy
              <br />
              Dineout
            </span>
          </div>
          <div className="relative z-10 flex max-w-[248px] flex-col gap-1.5 md:max-w-md">
            <h2 className="font-display text-headline-sm leading-tight">
              Redeem Swiggy Coins on Dining Bills!
            </h2>
            <p className="font-display text-[11px] font-semibold text-coin-card-to tabular-nums">
              YOUR BALANCE: {coins} Swiggy Coins • Worth {formatRupees(coins)}
            </p>
            <p className="text-[11px] leading-snug opacity-90">
              Pay restaurant bills via Swiggy Dineout &amp; apply your coins to save up to 50%
              extra!
            </p>
          </div>
          <p className="relative z-10 mt-3 inline-flex items-center gap-1.5 rounded-lg border border-coin-card-to/60 bg-dineout/90 px-2.5 py-1.5 font-display text-[11px] font-semibold">
            <MaterialIcon name="verified" filled className="text-[14px] text-coin-card-to" />
            PocketLoop Student Special • Valid near campus
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <SectionHeading>Student Dineout Perks</SectionHeading>
          <div className="grid grid-cols-2 items-stretch gap-2 md:gap-4">
            <PerkCard
              icon="stars"
              iconClassName="border border-coin-card-to bg-coin-card-from text-star"
              title="Coin Redemption"
              text="1 Coin = ₹1 | Redeem up to ₹150 on bill payments at partner outlets!"
            />
            <PerkCard
              icon="groups"
              iconClassName="bg-pool-soft text-dineout"
              title="Group Dining"
              text="Dine out with campus friends & pool your coins for maximum discount!"
            />
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <SectionHeading>Popular Dineout Restaurants</SectionHeading>
          {restaurants.length > 0 ? (
            <div className="flex flex-col gap-3 md:grid md:grid-cols-2 md:gap-4">
              {restaurants.map((restaurant) => (
                <RestaurantTile key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-start gap-2 rounded-xl border border-border bg-secondary p-4">
              <p className="font-display text-title-md">No dineout spots match</p>
              <p className="text-body-sm text-muted-foreground">
                Try a different search, or remove a filter.
              </p>
              <button
                type="button"
                onClick={() => onSearchChange({})}
                className="rounded-base bg-dineout px-3 py-1.5 text-label-lg text-primary-foreground"
              >
                Clear search and filters
              </button>
            </div>
          )}
        </section>
      </main>

      <AskAiFab label="Ask AI - Dineout Deals" tone="dineout" mascotClassName="h-24" />
      <PrimaryNav variant="bar" activeId="dineout" activeIndicator />
    </div>
  );
}

function PerkCard({
  icon,
  iconClassName,
  title,
  text,
}: {
  icon: MaterialIconName;
  iconClassName: string;
  title: string;
  text: string;
}) {
  return (
    <div className="flex h-full flex-col gap-1.5 rounded-xl border border-border bg-background p-3 shadow-md">
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
            iconClassName,
          )}
        >
          <MaterialIcon name={icon} filled className="text-[18px]" />
        </span>
        <h3 className="font-display text-[11px] leading-tight font-bold uppercase">{title}</h3>
      </div>
      <p className="text-[11px] leading-snug text-pretty text-muted-foreground">{text}</p>
    </div>
  );
}

function RestaurantTile({ restaurant }: { restaurant: DineoutRestaurant }) {
  return (
    <Link
      to="/dineout/$restaurantId"
      params={{ restaurantId: restaurant.id }}
      className="flex items-start gap-3 rounded-xl border border-border bg-background p-3 text-left shadow-xs transition-colors hover:border-dineout"
    >
      <img
        src={restaurant.imageUrl}
        alt={restaurant.name}
        loading="lazy"
        className="h-24 w-24 shrink-0 rounded-lg object-cover"
      />
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="truncate font-display text-title-sm">
          {restaurant.name} • {restaurant.area}
        </span>
        <span className="text-[11px] leading-snug text-muted-foreground tabular-nums">
          <span className="font-semibold text-teal">{restaurant.rating.toFixed(1)} ★</span> •{" "}
          {restaurant.etaMinutes === null
            ? `${restaurant.distanceKm} km`
            : `${restaurant.etaMinutes} mins (${restaurant.distanceKm} km)`}{" "}
          • {formatRupees(restaurant.priceForTwo)} for two
        </span>
        <span className="inline-flex w-fit items-center gap-1 rounded-md bg-pool-soft px-2 py-0.5 text-dineout">
          <MaterialIcon name="verified" filled className="text-[12px]" />
          <span className="font-display text-[10.5px] font-bold">{restaurant.offerLabel}</span>
        </span>
        {restaurant.coinNote && (
          <span className="flex items-start gap-1 text-[11px] leading-snug text-muted-foreground">
            <MaterialIcon
              name="monetization_on"
              filled
              className="shrink-0 text-[14px] text-star"
            />
            {restaurant.coinNote}
          </span>
        )}
      </span>
    </Link>
  );
}
