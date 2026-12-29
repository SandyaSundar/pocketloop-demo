import { formatRupees } from "@/lib/format";

import type { ComboPack } from "../types";

interface ComboPackCardProps {
  combo: ComboPack;
  onSelect: (combo: ComboPack) => void;
}

export function ComboPackCard({ combo, onSelect }: ComboPackCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(combo)}
      className="flex h-full flex-col justify-between gap-1.5 rounded-xl border border-border bg-background p-2.5 text-left shadow-xs transition-colors duration-[120ms] ease-state-change hover:border-primary md:p-3"
    >
      <span className="flex items-start gap-2">
        <img
          src={combo.imageUrl}
          alt=""
          loading="lazy"
          className="h-11 w-11 shrink-0 rounded-lg bg-secondary object-cover"
        />
        <span className="flex min-w-0 flex-1 items-start justify-between gap-1">
          <span className="font-display text-label-lg leading-tight text-balance text-foreground">
            {combo.name}
          </span>
          <span className="shrink-0 font-display text-label-lg text-foreground tabular-nums">
            {formatRupees(combo.price)}
          </span>
        </span>
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="text-label-sm leading-snug text-pretty text-muted-foreground">
          {combo.contents}
        </span>
        <span className="text-label-sm leading-tight text-promo-foreground">{combo.tagline}</span>
      </span>
    </button>
  );
}
