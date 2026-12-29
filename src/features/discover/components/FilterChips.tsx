import { MaterialIcon } from "@/components/common/MaterialIcon";
import { VegMark } from "@/components/common/VegMark";
import { cn } from "@/lib/utils";

import type { FilterChipIcon, FilterDefinition, FilterId } from "../filters";

function ChipIcon({ icon }: { icon: FilterChipIcon }) {
  if (icon.type === "veg") return <VegMark size="sm" />;
  if (icon.type === "rupee") return <span className="text-label-md text-muted-foreground">₹</span>;
  return <MaterialIcon name={icon.name} className={cn("text-[14px]", icon.className)} />;
}

interface FilterChipProps {
  label: string;
  icon: FilterChipIcon;
  active: boolean;
  onToggle: () => void;
}

export function FilterChip({ label, icon, active, onToggle }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onToggle}
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-3 py-1.5 text-foreground shadow-xs transition-colors duration-[120ms] ease-state-change",
        icon.type === "veg" ? "gap-1.5" : "gap-1",
        active ? "border-primary bg-pocket" : "border-border bg-background hover:bg-secondary",
      )}
    >
      <ChipIcon icon={icon} />
      <span className="text-label-md tabular-nums">{label}</span>
    </button>
  );
}

interface FilterChipsProps {
  filters: FilterDefinition[];
  activeIds: FilterId[];
  onToggle: (id: FilterId) => void;
}

export function FilterChips({ filters, activeIds, onToggle }: FilterChipsProps) {
  return (
    <div
      role="group"
      aria-label="Quick filters"
      className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:px-0"
    >
      {filters.map((filter) => (
        <FilterChip
          key={filter.id}
          label={filter.label}
          icon={filter.icon}
          active={activeIds.includes(filter.id)}
          onToggle={() => onToggle(filter.id)}
        />
      ))}
    </div>
  );
}
