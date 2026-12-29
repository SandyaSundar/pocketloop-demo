import { Link } from "@tanstack/react-router";

import { MaterialIcon } from "@/components/common/MaterialIcon";

import type { CoinPerk } from "../types";

interface CoinBalanceCardProps {
  balance: number;
  perk: CoinPerk;
  onExplorePerks: () => void;
}

function GoldCoin() {
  return (
    <svg className="h-12 w-14" viewBox="0 0 64 56" fill="none" aria-hidden="true">
      <g className="fill-coin-card-from">
        <path d="M10 10l1.5 3.5L15 15l-3.5 1.5L10 20l-1.5-3.5L5 15l3.5-1.5L10 10z" />
        <path d="M55 6l1 2.5L58.5 9.5 56 10.5 55 13l-1-2.5L51.5 9.5 54 8.5 55 6z" />
        <path d="M56 38l1.2 2.8L60 42l-2.8 1.2L56 46l-1.2-2.8L52 42l2.8-1.2L56 38z" />
      </g>
      <circle cx="34" cy="28" r="18" className="fill-coin-rim" />
      <circle
        cx="32"
        cy="27"
        r="18"
        strokeWidth="2"
        className="fill-coin-face stroke-coin-card-to"
      />
      <circle cx="32" cy="27" r="13" opacity="0.35" className="fill-star" />
      <circle
        cx="32"
        cy="27"
        r="12.5"
        strokeWidth="1.4"
        strokeDasharray="3 2"
        className="stroke-coin-shine"
      />
      <path
        d="M27 21h10M27 25.5h8M31 25.5c3 0 4.5 1.5 4.5 3.5 0 2.2-1.8 3.5-5 3.5H27l5.5 5"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.85"
        className="stroke-coin-card-from"
      />
    </svg>
  );
}

export function CoinBalanceCard({ balance, perk, onExplorePerks }: CoinBalanceCardProps) {
  const toGo = Math.max(0, perk.targetCoins - balance);
  const percent =
    perk.targetCoins > 0 ? Math.min(100, Math.round((balance / perk.targetCoins) * 100)) : 100;

  return (
    <section className="relative flex flex-col gap-3 overflow-hidden rounded-xl border border-star/40 bg-linear-to-br from-coin-card-to via-coin-card-to to-star/70 p-4 shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <p className="font-display text-[12.5px] font-semibold text-primary-deep">
            PocketCoins &amp; Dineout Balance
          </p>
          <p className="font-display text-[26px] leading-tight font-extrabold text-primary-deep tabular-nums">
            {balance} Coins
          </p>
        </div>
        <div className="relative flex h-12 w-14 shrink-0 items-center justify-center">
          <GoldCoin />
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-coin-card-to bg-coin-card-from p-3">
        <p className="font-display text-[12.5px] font-bold text-foreground">
          {perk.name} ({perk.targetCoins} Coins)
        </p>
        <div
          role="progressbar"
          aria-label={`${perk.name} progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="h-2.5 w-full overflow-hidden rounded-full bg-coin-card-to/70"
        >
          <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
        </div>
        <p className="text-[11.5px] leading-snug text-primary-deep">
          {toGo > 0 ? (
            <>
              <strong className="font-bold">{toGo} to go</strong> to unlock {perk.reward}!
            </>
          ) : (
            <strong className="font-bold">Unlocked: {perk.reward}!</strong>
          )}
        </p>
      </div>

      <div className="flex items-center gap-3 pt-0.5 text-[12px] font-semibold text-primary-deep">
        <button
          type="button"
          onClick={onExplorePerks}
          className="inline-flex items-center gap-1 hover:underline"
        >
          Explore Perks
          <MaterialIcon name="arrow_forward" className="text-[14px]" />
        </button>
        <span className="text-coin/50" aria-hidden="true">
          |
        </span>
        <Link to="/" className="hover:underline">
          How to Earn
        </Link>
      </div>
    </section>
  );
}
