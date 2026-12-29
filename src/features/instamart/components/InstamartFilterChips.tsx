import { MaterialIcon } from "@/components/common/MaterialIcon";
import { cn } from "@/lib/utils";

import type { InstamartFilter, InstamartFilterId } from "../filters";

const TONES: Record<InstamartFilter["tone"], string> = {
  tint: "border border-pocket-border bg-promo text-primary-deep",
  solid: "border border-primary bg-primary text-primary-foreground",
  plain: "border border-border bg-background text-foreground hover:bg-secondary",
};

interface InstamartFilterChipsProps {
  filters: InstamartFilter[];
  activeIds: InstamartFilterId[];
  onToggle: (id: InstamartFilterId) => void;
}

export function InstamartFilterChips({ filters, activeIds, onToggle }: InstamartFilterChipsProps) {
  return (
    <div
      role="group"
      aria-label="Quick filters"
      className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:px-0"
    >
      {filters.map((filter) => {
        const active = activeIds.includes(filter.id);
        return (
          <button
            key={filter.id}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(filter.id)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 shadow-xs transition-colors duration-[120ms] ease-state-change",
              TONES[filter.tone],
              active && "ring-2 ring-pool ring-inset",
            )}
          >
            {filter.icon && (
              <MaterialIcon
                name={filter.icon.name}
                className={cn("text-[14px]", filter.icon.className)}
              />
            )}
            <span className="text-label-md tabular-nums">{filter.label}</span>
          </button>
        );
      })}
    </div>
  );
}
