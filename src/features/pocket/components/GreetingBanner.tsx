import { Link } from "@tanstack/react-router";

import mascot from "@/assets/discover/ask-ai-mascot.webp.asset.json";
import { MaterialIcon } from "@/components/common/MaterialIcon";
import { formatRupees } from "@/lib/format";

interface GreetingBannerProps {
  firstName: string;
  monthSaved: number;
}

export function GreetingBanner({ firstName, monthSaved }: GreetingBannerProps) {
  return (
    <section className="flex items-center gap-3 rounded-xl border border-pocket-border bg-pocket px-3.5 py-2.5 shadow-xs">
      <Link to="/assistant" aria-label="Ask AI" className="shrink-0 rounded-lg">
        <img src={mascot.url} alt="" className="h-12 w-12 object-contain" />
      </Link>
      <div className="min-w-0">
        <p className="font-display text-[14.5px] leading-snug font-bold text-foreground">
          Hi {firstName}!
        </p>
        <p className="flex items-center gap-1 text-[12.5px] leading-snug text-foreground">
          <span>
            You've saved{" "}
            <strong className="font-bold tabular-nums">{formatRupees(monthSaved)}</strong> this
            month
          </span>
          <MaterialIcon name="rocket_launch" className="text-[15px] text-primary" />
        </p>
      </div>
    </section>
  );
}
