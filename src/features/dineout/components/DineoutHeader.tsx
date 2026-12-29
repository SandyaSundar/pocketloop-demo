import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { BrandPin } from "@/components/common/BrandPin";
import { MaterialIcon } from "@/components/common/MaterialIcon";
import { ProfileButton } from "@/features/account/components/ProfileButton";
import type { CampusLocation, PocketSummary } from "@/features/discover/types";
import { formatRupees } from "@/lib/format";

interface DineoutHeaderProps {
  location: CampusLocation;
  pocket: PocketSummary;
  onLocationClick: () => void;
  /** Shown in the middle on wide screens. */
  navigation?: ReactNode;
}

export function DineoutHeader({
  location,
  pocket,
  onLocationClick,
  navigation,
}: DineoutHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-linear-to-r from-dineout to-dineout-bright text-primary-foreground">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 lg:max-w-6xl lg:gap-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <BrandPin />
          <div className="flex min-w-0 flex-1 flex-col">
            <button
              type="button"
              onClick={onLocationClick}
              aria-label={`Change campus location, currently ${location.label}`}
              className="flex w-full min-w-0 items-center gap-0.5 text-left"
            >
              <span className="truncate font-display text-label-lg">{location.label}</span>
              <MaterialIcon name="keyboard_arrow_down" className="shrink-0 text-[15px]" />
            </button>
            {location.verified && (
              <div className="flex min-w-0 items-center gap-1">
                <MaterialIcon name="verified" filled className="shrink-0 text-[12px] text-star" />
                <span className="truncate text-label-sm opacity-90">Campus Verified</span>
              </div>
            )}
          </div>
        </div>

        {navigation && (
          <div className="hidden rounded-full bg-background px-6 py-1.5 lg:block">{navigation}</div>
        )}

        <Link
          to="/pocket"
          aria-label={`Pocket: ${formatRupees(pocket.balance)} balance, ${pocket.coins} coins`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-pocket-border/50 bg-foreground/20 px-2.5 py-1"
        >
          <MaterialIcon name="account_balance_wallet" filled className="text-[15px] text-star" />
          <span className="flex flex-col leading-none">
            <span className="text-label-sm">Pocket</span>
            <span className="flex items-center gap-0.5 text-[10px] leading-tight whitespace-nowrap tabular-nums opacity-90">
              {formatRupees(pocket.balance)} + {pocket.coins}
              <span className="inline-block h-2 w-2 rounded-full bg-star" aria-hidden="true" />
            </span>
          </span>
        </Link>
        <ProfileButton className="bg-background text-dineout" />
      </div>
    </header>
  );
}
