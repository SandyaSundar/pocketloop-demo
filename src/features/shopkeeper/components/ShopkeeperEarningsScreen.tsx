import { useState } from "react";

import { MaterialIcon } from "@/components/common/MaterialIcon";
import { notifyComingSoon } from "@/lib/coming-soon";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { EarningsPeriod, ShopEarnings } from "../types";
import { SHOP_ROW, ShopHeaderTitle, ShopkeeperShell, StoreIconBadge } from "./ShopkeeperShell";

const PERIODS: { id: EarningsPeriod; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "This Week" },
  { id: "month", label: "This Month" },
];

const CHIP =
  "shrink-0 rounded-full border px-3 py-1.5 text-[11px] whitespace-nowrap transition-colors";
const CHIP_IDLE = "border-border bg-background font-medium";

export function ShopkeeperEarningsScreen({ earnings }: { earnings: ShopEarnings }) {
  const [period, setPeriod] = useState<EarningsPeriod>("week");
  const summary = earnings.summaries[period];
  const activity =
    period === "today" ? earnings.activity.filter((entry) => entry.today) : earnings.activity;

  const stats = [
    { label: "Orders Packed:", value: String(summary.ordersPacked) },
    { label: "Avg / Order:", value: formatRupees(summary.avgPerOrder) },
    { label: "Bonus Earned:", value: formatRupees(summary.bonus) },
  ];

  return (
    <ShopkeeperShell
      active="earnings"
      header={
        <ShopHeaderTitle
          title="Earnings & Payouts"
          subtitle={earnings.shopLine}
          leading={<StoreIconBadge />}
        />
      }
    >
      <section className="rounded-2xl border border-pocket-border bg-linear-to-br from-background via-pocket to-promo p-4 shadow-sm">
        <p className="font-display text-[13.5px] font-semibold">{summary.title}</p>
        <div className="mt-2 flex items-center gap-2.5">
          <span className="font-display text-[30px] leading-none font-extrabold tabular-nums">
            {formatRupees(summary.fees)}
          </span>
          {summary.trend && (
            <span className="rounded-full bg-delivery-card-to px-2.5 py-1 text-[11px] leading-none font-semibold whitespace-nowrap text-veg">
              {summary.trend}
            </span>
          )}
        </div>
        <div className="my-3.5 border-t border-pocket-border/60" />
        <div className="grid grid-cols-3 gap-2">
          {stats.map((stat) => (
            <div key={stat.label}>
              <p className="text-[11px] leading-tight text-muted-foreground">{stat.label}</p>
              <p className="mt-1 font-display text-[16px] leading-tight font-bold tabular-nums">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-wrap items-center gap-1.5" aria-label="Timeframe filters">
        {PERIODS.map((option) => {
          const selected = option.id === period;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setPeriod(option.id)}
              className={cn(
                CHIP,
                selected
                  ? "inline-flex items-center gap-1.5 border-foreground bg-foreground font-semibold text-background"
                  : CHIP_IDLE,
              )}
            >
              {selected && (
                <span className="inline-block h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
              )}
              {option.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => notifyComingSoon("Custom date range")}
          className={cn(CHIP, CHIP_IDLE)}
        >
          Custom Range
        </button>
      </section>

      <section className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-[15px] leading-tight font-bold">Recent Fee Activity</h2>
          <button
            type="button"
            onClick={() => notifyComingSoon("The full fee history")}
            className="text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            View All
          </button>
        </div>
        {activity.map((entry) => {
          const bonus = entry.kind === "bonus";
          const tone = bonus ? "text-primary" : "text-veg";
          return (
            <div
              key={entry.id}
              className={`${SHOP_ROW} flex items-center justify-between gap-2.5 p-3`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                    bonus ? "bg-coin-card-from" : "bg-promo",
                  )}
                >
                  <MaterialIcon
                    name={bonus ? "bolt" : "local_mall"}
                    className={cn("text-[20px]", bonus ? "text-coin" : "text-primary")}
                  />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-[13.5px] leading-snug font-bold">
                    {entry.title}
                  </p>
                  <p className="mt-0.5 truncate text-[11.5px] leading-tight text-muted-foreground">
                    {entry.detail}
                  </p>
                </div>
              </div>
              <div className={cn("flex shrink-0 flex-col items-end", tone)}>
                <span className="font-display text-[14px] leading-snug font-bold tabular-nums">
                  +{formatRupees(entry.amount)}
                </span>
                <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium">
                  <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                  {bonus ? "Bonus" : "Credited"}
                </span>
              </div>
            </div>
          );
        })}
      </section>
    </ShopkeeperShell>
  );
}
