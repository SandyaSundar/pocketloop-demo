import { MaterialIcon } from "@/components/common/MaterialIcon";
import { cn } from "@/lib/utils";

import { COIN_TABS, type CoinTab } from "../budget";
import type { CoinEntryIcon, CoinHistoryEntry } from "../types";

const TAB_LABELS: Record<CoinTab, string> = { all: "All", earned: "Earned", redeemed: "Redeemed" };

function EntryIcon({ icon }: { icon: CoinEntryIcon }) {
  if (icon === "dineout") {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-pocket-border bg-promo">
        <MaterialIcon name="restaurant" className="text-[18px] text-promo-foreground" />
      </div>
    );
  }
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-delivery-card-to bg-delivery-card-from">
      {icon === "pool-meal" ? (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 12h16a8 8 0 0 1-16 0z"
            strokeWidth="1.3"
            className="fill-coin-shine stroke-muted-foreground"
          />
          <path
            d="M9 6l3 6M13 5l-1 7M7 10c2-2 8-2 10 0"
            strokeWidth="1.4"
            strokeLinecap="round"
            className="stroke-coin-rim"
          />
        </svg>
      ) : (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 10c0-3 3.5-5 7-5s7 2 7 5H5z"
            strokeWidth="1.2"
            className="fill-star stroke-coin-ink"
          />
          <rect x="4" y="12" width="16" height="3" rx="1.2" className="fill-coin-ink" />
          <path
            d="M5 15.5h14v1.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-1.5z"
            strokeWidth="1.2"
            className="fill-coin-face stroke-coin-ink"
          />
        </svg>
      )}
    </div>
  );
}

interface CoinHistoryProps {
  entries: CoinHistoryEntry[];
  tab: CoinTab;
  onTabChange: (tab: CoinTab) => void;
}

export function CoinHistory({ entries, tab, onTabChange }: CoinHistoryProps) {
  const visible = tab === "all" ? entries : entries.filter((entry) => entry.type === tab);

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-pocket-border/70 bg-background p-4 shadow-xs">
      <h2 className="font-display text-[16px] font-bold text-foreground">Coin History</h2>

      <div
        role="tablist"
        aria-label="Coin history"
        className="grid grid-cols-3 rounded-full bg-muted p-1"
      >
        {COIN_TABS.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => onTabChange(id)}
            className={cn(
              "rounded-full py-1.5 text-[12px] font-semibold transition-colors",
              tab === id
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-foreground hover:text-primary",
            )}
          >
            {TAB_LABELS[id]}
          </button>
        ))}
      </div>

      {visible.length > 0 ? (
        <ul className="flex flex-col divide-y divide-border/60">
          {visible.map((entry) => (
            <li key={entry.id} className="flex items-center justify-between gap-2.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <EntryIcon icon={entry.icon} />
                <div className="min-w-0">
                  <p className="truncate font-display text-[13px] leading-tight font-bold text-foreground">
                    {entry.title}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] leading-tight text-muted-foreground">
                    {entry.subtitle}
                  </p>
                </div>
              </div>
              <span
                className={cn(
                  "shrink-0 font-display text-[12.5px] font-bold whitespace-nowrap tabular-nums",
                  entry.type === "earned" ? "text-veg" : "text-promo-foreground",
                )}
              >
                {entry.type === "earned" ? "+" : "-"}
                {entry.coins} Coins
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-4 text-center text-[12px] text-muted-foreground">Nothing here yet.</p>
      )}
    </section>
  );
}
