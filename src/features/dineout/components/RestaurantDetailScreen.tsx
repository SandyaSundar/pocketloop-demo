import { Link, useNavigate } from "@tanstack/react-router";
import { usePocketSummary } from "@/features/pocket/use-pocket-summary";
import { useState } from "react";
import { toast } from "sonner";

import { AskAiFab } from "@/components/common/AskAiFab";
import { BackButton } from "@/components/common/BackButton";
import { CoinIcon } from "@/components/common/CoinIcon";
import { MaterialIcon, type MaterialIconName } from "@/components/common/MaterialIcon";
import type { RestaurantMenu } from "@/features/menu/types";
import { coinsApplied } from "@/features/split-pay/rules";
import { notifyComingSoon } from "@/lib/coming-soon";
import { formatRupees } from "@/lib/format";
import { sharePage } from "@/lib/share";
import { cn } from "@/lib/utils";

import type { AmenityId, DineoutRestaurantDetail } from "../types";

const AMENITIES: Record<AmenityId, { label: string; icon: MaterialIconName | null; tone: string }> =
  {
    wifi: { label: "Free High-Speed Wi-Fi", icon: "wifi", tone: "text-teal" },
    charging: { label: "Charging Points", icon: "bolt", tone: "text-star" },
    group: { label: "Student Group Seating", icon: "groups", tone: "text-dineout" },
    ac: { label: "Air Conditioned", icon: "ac_unit", tone: "text-teal" },
    coins: { label: "Swiggy Coins Accepted", icon: null, tone: "" },
    outdoor: { label: "Outdoor Seating", icon: "deck", tone: "text-primary-deep" },
    music: { label: "Casual Music", icon: "music_note", tone: "text-dineout" },
  };

const ICON_BUTTON = "flex h-8 w-8 items-center justify-center rounded-full";

interface RestaurantDetailScreenProps {
  detail: DineoutRestaurantDetail;
  menu: RestaurantMenu;
}

export function RestaurantDetailScreen({ detail, menu }: RestaurantDetailScreenProps) {
  const { restaurant, location, photos, coinLimit } = detail;
  const pocket = usePocketSummary();
  const navigate = useNavigate();
  const [photoIndex, setPhotoIndex] = useState(0);
  const photo = photos[photoIndex] ?? photos[0];
  const step = (by: number) => setPhotoIndex((i) => (i + by + photos.length) % photos.length);

  // How many of the student's coins one bill here can take.
  const coins = coinsApplied(pocket.coins, coinLimit, Number.POSITIVE_INFINITY);
  const dishes = menu.sections.flatMap((section) => section.items);
  const highlights = detail.highlightIds.flatMap((id) => dishes.filter((dish) => dish.id === id));

  const share = () => void sharePage(restaurant.name);
  const bookTable = () => notifyComingSoon("Table booking");
  const splitLink = {
    to: "/dineout/$restaurantId/split",
    params: { restaurantId: restaurant.id },
  } as const;

  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      <div className="bg-linear-to-r from-dineout to-dineout-bright text-primary-foreground">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-2 px-3 py-1.5">
          <span className="flex min-w-0 items-center gap-1 text-[11px] font-medium">
            <MaterialIcon name="location_on" filled className="shrink-0 text-[14px]" />
            <span className="truncate">
              {location.label.replace(" Campus - ", " • ")} • Verified
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary-foreground/25 px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap tabular-nums">
            Pocket: {formatRupees(pocket.balance)} • {pocket.coins}
            <CoinIcon className="h-3 w-3 border text-[7px]" />
          </span>
        </div>
      </div>

      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-2 px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <BackButton onFallback={() => void navigate({ to: "/dineout" })} />
            <div className="min-w-0">
              <h1 className="truncate font-display text-headline-sm">{restaurant.name}</h1>
              <span className="text-label-sm text-teal">Open Now</span>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Link
              to="/restaurant/$restaurantId"
              params={{ restaurantId: restaurant.id }}
              aria-label="Search menu"
              className={cn(ICON_BUTTON, "hover:bg-muted")}
            >
              <MaterialIcon name="search" className="text-[20px]" />
            </Link>
            <button
              type="button"
              aria-label="Share restaurant"
              onClick={share}
              className={cn(ICON_BUTTON, "hover:bg-muted")}
            >
              <MaterialIcon name="share" className="text-[20px]" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-4 pt-3 pb-36">
        <section className="overflow-hidden rounded-xl border border-border shadow-xs">
          <div className="relative h-52 bg-muted sm:h-72">
            {photo && (
              <img src={photo.url} alt={photo.alt} className="h-full w-full object-cover" />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-foreground/85 to-transparent"
            />
            <button
              type="button"
              aria-label="Share photo"
              onClick={share}
              className={cn(ICON_BUTTON, "absolute top-2.5 right-2.5 bg-background/95 shadow-md")}
            >
              <MaterialIcon name="share" className="text-[17px]" />
            </button>
            {(
              [
                ["Previous restaurant photo", "chevron_left", "left-2", -1],
                ["Next restaurant photo", "chevron_right", "right-2", 1],
              ] as const
            ).map(([label, icon, side, by]) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                onClick={() => step(by)}
                className={cn(
                  ICON_BUTTON,
                  "absolute top-1/2 -translate-y-1/2 bg-background/90 shadow-md",
                  side,
                )}
              >
                <MaterialIcon name={icon} className="text-[18px]" />
              </button>
            ))}
            <div className="absolute inset-x-3 bottom-2.5 flex flex-col gap-1">
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <span className="inline-flex items-center gap-1 rounded-md bg-background/95 px-2 py-0.5 font-semibold tabular-nums">
                  <MaterialIcon name="star" filled className="text-[12px] text-teal" />
                  {restaurant.rating.toFixed(1)} ★ ({detail.reviewsLabel})
                </span>
                <span className="rounded-md bg-background/95 px-2 py-0.5 font-medium">
                  {detail.cuisines.join(" • ")}
                </span>
              </div>
              <p className="flex items-center gap-1 font-display text-[11.5px] font-semibold text-primary-foreground">
                <MaterialIcon name="school" filled className="text-[14px] text-coin-card-to" />
                Student Favorite • 100% Campus Verified
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 p-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={bookTable}
                className="flex flex-col items-center justify-center rounded-lg border border-dineout/50 p-2 hover:bg-pool-soft/40"
              >
                <span className="inline-flex items-center gap-1 font-display text-title-sm text-dineout">
                  <MaterialIcon name="calendar_today" className="text-[15px]" />
                  Book a Table
                </span>
                <span className="text-[10px] text-muted-foreground">Group / friends • Free</span>
              </button>
              <Link
                {...splitLink}
                className="flex flex-col items-center justify-center rounded-lg bg-linear-to-r from-dineout to-dineout-bright p-2 text-primary-foreground shadow-xs"
              >
                <span className="inline-flex items-center gap-1 font-display text-title-sm">
                  <MaterialIcon name="credit_card" filled className="text-[15px]" />
                  Pay Bill Now
                </span>
                <span className="text-[10px] tabular-nums">
                  Save {restaurant.discountPercent}%{coins > 0 && ` + ${coins} Coins`}
                </span>
              </Link>
            </div>
            {coins > 0 && (
              <p className="flex items-center justify-center gap-1 text-center text-[11px] text-muted-foreground">
                <CoinIcon />
                {coins} Swiggy Coins ready to redeem • 1 Coin = ₹1 extra savings
              </p>
            )}
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-display text-headline-sm">Exclusive Offers for Campus Students</h2>
          <div className="flex items-center gap-3 rounded-xl border border-dineout/25 bg-linear-to-r from-pool-soft to-background p-3 shadow-xs">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-dineout/15 text-dineout">
              <MaterialIcon name="percent" className="text-[22px]" />
            </span>
            <div className="min-w-0">
              <p className="font-display text-title-sm">
                FLAT {restaurant.discountPercent}% OFF • via Dineout Pay
              </p>
              <p className="text-body-sm text-muted-foreground">
                Applicable on total bill when you pay on app
              </p>
            </div>
          </div>
          {coins > 0 && (
            <div className="flex items-center gap-3 rounded-xl border border-coin-card-to bg-linear-to-r from-coin-card-from to-coin-card-to/70 p-3 shadow-xs">
              <CoinIcon className="h-10 w-10 border-4 text-[18px]" />
              <div className="min-w-0">
                <p className="font-display text-title-sm">
                  Redeem {coins} Swiggy Coins (Save {formatRupees(coins)})
                </p>
                <p className="text-body-sm text-primary-deep">
                  Worth {formatRupees(coins)} • PocketLoop Campus Partner • Zero fee
                </p>
              </div>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-headline-sm">Menu Highlights</h2>
            <Link
              to="/restaurant/$restaurantId"
              params={{ restaurantId: restaurant.id }}
              className="inline-flex shrink-0 items-center gap-1 text-label-lg text-dineout hover:underline"
            >
              <MaterialIcon name="menu_book" className="text-[15px]" />
              View Full Menu ({dishes.length})
            </Link>
          </div>
          <ul className="flex flex-col gap-2.5">
            {highlights.map((dish) => (
              <li
                key={dish.id}
                className="flex items-center gap-3 rounded-xl border border-border p-2.5 shadow-xs"
              >
                {dish.imageUrl && (
                  <img
                    src={dish.imageUrl}
                    alt={dish.name}
                    loading="lazy"
                    className="h-16 w-16 shrink-0 rounded-lg object-cover"
                  />
                )}
                <div className="flex min-w-0 flex-col gap-1">
                  <h3 className="font-display text-title-sm">{dish.name}</h3>
                  <p className="flex flex-wrap items-center gap-2 text-label-sm tabular-nums">
                    <span className="font-display text-label-lg">{formatRupees(dish.price)}</span>
                    {dish.rating !== undefined && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-delivery-card-to px-1.5 py-0.5 text-teal">
                        {dish.rating.toFixed(1)}
                        <MaterialIcon name="star" filled className="text-[11px]" />
                      </span>
                    )}
                    {dish.tag && (
                      <span className="rounded bg-pool-soft px-1.5 py-0.5 text-dineout">
                        {dish.tag}
                      </span>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-2 rounded-xl border border-border p-3 shadow-xs">
          <h2 className="font-display text-headline-sm">Amenities &amp; Atmosphere</h2>
          <ul className="flex flex-wrap gap-2">
            {detail.amenities.map((id) => {
              const amenity = AMENITIES[id];
              return (
                <li
                  key={id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary px-2.5 py-1.5 text-label-sm"
                >
                  {amenity.icon ? (
                    <MaterialIcon name={amenity.icon} className={cn("text-[15px]", amenity.tone)} />
                  ) : (
                    <CoinIcon />
                  )}
                  {amenity.label}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="flex flex-col gap-2 rounded-xl border border-border p-3 shadow-xs">
          <h2 className="font-display text-headline-sm">Location &amp; Distance</h2>
          <div className="relative h-32 overflow-hidden rounded-lg border border-border">
            <img
              src={detail.mapImageUrl}
              alt={`Map from your hostel to ${restaurant.name}`}
              loading="lazy"
              className="h-full w-full object-cover opacity-85"
            />
            {/* Route from the hostel to the restaurant, as drawn in the design. */}
            <svg
              aria-hidden="true"
              viewBox="0 0 340 128"
              preserveAspectRatio="none"
              fill="none"
              className="pointer-events-none absolute inset-0 h-full w-full text-dineout"
            >
              <path
                d="M98 78 C 145 78, 175 102, 235 84 L 246 72"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <circle cx="96" cy="78" r="6" fill="currentColor" />
              <circle cx="248" cy="66" r="7" fill="currentColor" />
            </svg>
            <span className="absolute top-3 left-2.5 rounded-md bg-background/95 px-2 py-0.5 font-display text-[10.5px] leading-tight font-bold shadow-xs">
              IIT Delhi
              <br />
              Hostel Block 4
            </span>
            <span className="absolute right-2.5 bottom-3 rounded-md bg-background/95 px-2 py-0.5 text-right font-display text-[10.5px] leading-tight font-bold shadow-xs">
              {restaurant.name},
              <br />
              {restaurant.area}
            </span>
          </div>
          <p className="text-body-sm">{detail.address}</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => notifyComingSoon("Directions")}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-border px-2 py-1.5 text-[11px] font-semibold whitespace-nowrap hover:bg-secondary"
            >
              <MaterialIcon name="directions" className="text-[14px] text-dineout" />
              Get Directions ({restaurant.distanceKm} km)
            </button>
            <button
              type="button"
              onClick={() => toast("No phone number for this restaurant yet")}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-border px-2 py-1.5 text-[11px] font-semibold whitespace-nowrap hover:bg-secondary"
            >
              <MaterialIcon name="call" className="text-[14px] text-dineout" />
              Call Restaurant
            </button>
          </div>
        </section>
      </main>

      <AskAiFab
        label={null}
        mascotClassName="h-16 w-14"
        className="bottom-[84px] lg:bottom-[84px]"
      />
      <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-1 px-3 py-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={bookTable}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-dineout/50 p-2 font-display text-label-lg whitespace-nowrap text-dineout"
            >
              <MaterialIcon name="calendar_today" className="text-[15px]" />
              Book a Table
            </button>
            <Link
              {...splitLink}
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-linear-to-r from-dineout to-dineout-bright p-2 font-display text-label-lg whitespace-nowrap text-primary-foreground"
            >
              <MaterialIcon name="credit_card" filled className="text-[15px]" />
              Pay Bill ({restaurant.discountPercent}%{coins > 0 ? " + Coins" : " off"})
            </Link>
          </div>
          <p className="text-center text-[10.5px] text-muted-foreground">
            {coins > 0
              ? `Redeem ${coins} Swiggy Coins on Dineout Pay`
              : "Coins aren't accepted at this restaurant"}
          </p>
        </div>
      </footer>
    </div>
  );
}
