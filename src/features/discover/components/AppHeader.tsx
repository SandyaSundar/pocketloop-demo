import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { MaterialIcon } from "@/components/common/MaterialIcon";
import { ProfileButton } from "@/features/account/components/ProfileButton";
import { formatRupees } from "@/lib/format";

import type { CampusLocation, PocketSummary } from "../types";

interface AppHeaderProps {
  location: CampusLocation;
  pocket: PocketSummary;
  cartCount: number;
  onLocationClick: () => void;
  onCartClick: () => void;
  /** Rendered between the location and the Pocket pill on wide screens. */
  navigation?: ReactNode;
}

export function AppHeader({
  location,
  pocket,
  cartCount,
  onLocationClick,
  onCartClick,
  navigation,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-20 bg-background">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 px-4 pt-3 pb-2 sm:px-6 lg:max-w-6xl lg:gap-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-base bg-primary shadow-xs">
            <svg
              className="h-5 w-5 text-primary-foreground"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 2C7.58 2 4 5.58 4 10c0 5.25 8 12 8 12s8-6.75 8-12c0-4.42-3.58-8-8-8zm0 11.2c-1.77 0-3.2-1.43-3.2-3.2 0-1.77 1.43-3.2 3.2-3.2s3.2 1.43 3.2 3.2c0 1.77-1.43 3.2-3.2 3.2z" />
            </svg>
          </div>

          <div className="flex min-w-0 flex-col">
            <button
              type="button"
              onClick={onLocationClick}
              aria-label={`Change delivery location, currently ${location.label}`}
              className="flex min-w-0 items-center gap-0.5 text-left"
            >
              <span className="truncate font-display text-title-sm text-foreground">
                {location.label}
              </span>
              <MaterialIcon
                name="keyboard_arrow_down"
                className="shrink-0 text-[16px] text-foreground"
              />
            </button>
            {location.verified && (
              <div className="flex items-center gap-1">
                <MaterialIcon name="verified" className="text-[13px] text-primary" />
                <span className="text-label-sm text-muted-foreground">Campus Verified</span>
              </div>
            )}
          </div>
        </div>

        {navigation && <div className="hidden lg:block">{navigation}</div>}

        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/pocket"
            aria-label={`Pocket: ${formatRupees(pocket.balance)} balance, ${pocket.coins} coins`}
            className="inline-flex items-center gap-1.5 rounded-full border border-pocket-border bg-pocket px-2.5 py-1 text-left"
          >
            <MaterialIcon name="account_balance_wallet" className="text-[18px] text-coin" />
            <span className="flex flex-col leading-none">
              <span className="text-label-sm font-semibold text-foreground">Pocket</span>
              <span className="flex items-center gap-0.5 text-label-sm text-muted-foreground tabular-nums">
                {formatRupees(pocket.balance)} • {pocket.coins}
                <span
                  className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-star"
                  aria-hidden="true"
                />
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={onCartClick}
            aria-label={cartCount > 0 ? `Open cart, ${cartCount} items` : "Open cart"}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground transition-colors duration-[120ms] ease-state-change hover:bg-muted"
          >
            <MaterialIcon name="shopping_cart" className="text-[22px]" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none font-bold text-primary-foreground tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
          <ProfileButton />
        </div>
      </div>
    </header>
  );
}
