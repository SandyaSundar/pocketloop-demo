import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { MaterialIcon } from "@/components/common/MaterialIcon";
import { ProfileButton } from "@/features/account/components/ProfileButton";
import type { CampusLocation, PocketSummary } from "@/features/discover/types";
import { formatRupees } from "@/lib/format";

interface InstamartHeaderProps {
  location: CampusLocation;
  pocket: PocketSummary;
  cartCount: number;
  onLocationClick: () => void;
  onCartClick: () => void;
  /** Rendered in the middle on wide screens. */
  navigation?: ReactNode;
}

export function InstamartHeader({
  location,
  pocket,
  cartCount,
  onLocationClick,
  onCartClick,
  navigation,
}: InstamartHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 px-3 py-2 sm:px-6 lg:max-w-6xl lg:gap-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-secondary">
            <MaterialIcon name="location_on" className="text-[15px] text-muted-foreground" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            <button
              type="button"
              onClick={onLocationClick}
              aria-label={`Change delivery location, currently ${location.label}`}
              className="flex w-full min-w-0 items-center gap-0.5 text-left"
            >
              <span className="truncate font-display text-label-lg text-foreground">
                {location.label}
              </span>
              <MaterialIcon
                name="keyboard_arrow_down"
                className="shrink-0 text-[14px] text-foreground"
              />
            </button>
            {location.verified && (
              <div className="flex min-w-0 items-center gap-1">
                <MaterialIcon name="verified" className="shrink-0 text-[12px] text-primary" />
                <span className="truncate text-label-sm text-muted-foreground">
                  Campus Verified
                </span>
              </div>
            )}
          </div>
        </div>

        {navigation && <div className="hidden lg:block">{navigation}</div>}

        <div className="flex shrink-0 items-center gap-1 lg:flex-1 lg:justify-end">
          <Link
            to="/pocket"
            aria-label={`Pocket: ${formatRupees(pocket.balance)} balance, ${pocket.coins} coins`}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-pocket-border bg-pocket px-1.5 py-1 text-left"
          >
            <MaterialIcon
              name="account_balance_wallet"
              className="shrink-0 text-[14px] text-primary"
            />
            <span className="flex flex-col leading-none">
              <span className="text-label-sm text-foreground">Pocket</span>
              <span className="flex items-center gap-0.5 text-label-sm text-muted-foreground tabular-nums">
                {formatRupees(pocket.balance)} • {pocket.coins}
                <span
                  className="inline-block h-2 w-2 shrink-0 rounded-full bg-star"
                  aria-hidden="true"
                />
              </span>
            </span>
          </Link>

          <Link
            to="/shopkeeper"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-background px-1.5 py-1 transition-colors duration-[120ms] ease-state-change hover:bg-secondary"
          >
            <MaterialIcon
              name="storefront"
              className="shrink-0 text-[14px] text-muted-foreground"
            />
            <span className="flex flex-col text-left leading-none">
              <span className="text-label-sm text-foreground">Login as</span>
              <span className="text-label-sm text-foreground">Shopkeeper</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={onCartClick}
            aria-label={cartCount > 0 ? `Open cart, ${cartCount} items` : "Open cart"}
            className="relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-foreground transition-colors duration-[120ms] ease-state-change hover:bg-muted"
          >
            <MaterialIcon name="shopping_cart" className="text-[20px]" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none font-bold text-primary-foreground tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
          <ProfileButton className="h-7 w-7" />
        </div>
      </div>
    </header>
  );
}
