import mascot from "@/assets/discover/ask-ai-mascot.webp.asset.json";
import { formatRupees } from "@/lib/format";

import { budgetStatus } from "../budget";
import type { WeeklyBudget } from "../types";

export function WeeklyBudgetCard({ budget }: { budget: WeeklyBudget }) {
  const { left, percentSpent, perDay } = budgetStatus(budget);
  const days = budget.daysLeft === 1 ? "1 day left" : `${budget.daysLeft} days left`;

  return (
    <section
      aria-label="Weekly student budget"
      className="flex flex-col gap-3 rounded-xl border border-pocket-border/70 bg-background p-4 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
          WEEKLY STUDENT BUDGET
        </span>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-foreground">
          {days}
        </span>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <div className="flex min-w-0 items-baseline gap-1">
          <span className="font-display text-[28px] leading-none font-extrabold text-foreground tabular-nums">
            {formatRupees(budget.spent)}
          </span>
          <span className="font-display text-[13.5px] font-bold text-foreground">spent</span>
          <span className="text-[13px] text-muted-foreground tabular-nums">
            / {formatRupees(budget.cap)} cap
          </span>
        </div>
        <span className="shrink-0 rounded-full bg-delivery-card-to px-2.5 py-0.5 text-[11.5px] font-bold whitespace-nowrap text-veg tabular-nums">
          {formatRupees(left)} left
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <div
          role="progressbar"
          aria-label="Budget spent"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percentSpent}
          className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-linear-to-r from-primary to-promo-foreground"
            style={{ width: `${percentSpent}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11.5px] text-muted-foreground tabular-nums">
          <span>
            {formatRupees(budget.spent)} / {formatRupees(budget.cap)}
          </span>
          <span className="font-semibold">{percentSpent}%</span>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-pocket-border bg-pocket px-3 py-2.5">
        <img src={mascot.url} alt="" className="mt-0.5 h-5 w-5 shrink-0 object-contain" />
        <p className="text-[11.5px] leading-snug text-foreground">
          <strong className="font-bold">PocketLoop Insight:</strong>{" "}
          {left > 0
            ? `On track! Keep orders under ${formatRupees(perDay)}/day through ${budget.weekEndsOn} to stay within cap.`
            : "You've reached this week's cap."}
        </p>
      </div>
    </section>
  );
}
