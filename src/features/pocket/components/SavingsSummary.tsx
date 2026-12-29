import { MaterialIcon } from "@/components/common/MaterialIcon";
import { formatRupees } from "@/lib/format";

import type { MonthSavings, WeekSavings } from "../types";

interface SavingsSummaryProps {
  week: WeekSavings;
  month: MonthSavings;
}

export function SavingsSummary({ week, month }: SavingsSummaryProps) {
  return (
    <section className="grid grid-cols-2 items-stretch gap-2.5">
      <div className="flex h-full flex-col justify-between gap-2 rounded-xl border border-delivery-card-to bg-delivery-card-from p-3 shadow-xs">
        <div className="flex flex-col gap-0.5">
          <p className="font-display text-[12px] font-semibold text-teal">Saved This Week</p>
          <p className="font-display text-[23px] leading-tight font-extrabold text-veg tabular-nums">
            {formatRupees(week.total)}
          </p>
          <p className="text-[11px] leading-snug text-teal">
            Pools &amp; Coupons • {week.orders} orders
          </p>
        </div>
        <div className="inline-flex w-fit max-w-full items-center gap-1 rounded-full bg-delivery-card-to px-2 py-1 text-[9.5px] font-semibold text-teal">
          <MaterialIcon name="bolt" className="shrink-0 text-[11px]" />
          <span className="whitespace-nowrap tabular-nums">
            {formatRupees(week.fromPools)} Pool • {formatRupees(week.fromCoupons)} Coupon
          </span>
        </div>
      </div>

      <div className="flex h-full flex-col justify-between gap-2 rounded-xl border border-coin-card-to bg-coin-card-from p-3 shadow-xs">
        <div className="flex flex-col gap-0.5">
          <p className="font-display text-[12px] font-semibold text-coin">Month Saved</p>
          <p className="font-display text-[23px] leading-tight font-extrabold text-primary-deep tabular-nums">
            {formatRupees(month.total)}
          </p>
          <p className="text-[11px] leading-snug text-coin">{month.gateDrops} Gate Drops</p>
        </div>
        <div className="inline-flex w-fit max-w-full items-center gap-1 rounded-full bg-coin-card-to/60 px-2 py-1 text-[10px] font-semibold text-primary-deep">
          <MaterialIcon
            name="local_fire_department"
            className="shrink-0 text-[12px] text-primary"
          />
          <span className="whitespace-nowrap">{month.badge}</span>
        </div>
      </div>
    </section>
  );
}
