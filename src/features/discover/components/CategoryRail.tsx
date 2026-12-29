import { cn } from "@/lib/utils";

import type { FoodCategory } from "../types";

interface CategoryRailProps {
  categories: FoodCategory[];
  activeId: string | undefined;
  onSelect: (id: string) => void;
}

export function CategoryRail({ categories, activeId, onSelect }: CategoryRailProps) {
  return (
    <div className="no-scrollbar -mx-4 flex items-start gap-3 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:px-0 md:gap-6">
      {categories.map((category, index) => {
        const active = category.id === activeId;
        return (
          <button
            key={category.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(category.id)}
            className={cn(
              "flex shrink-0 flex-col items-center gap-1.5",
              index === 0 ? "w-16" : "min-w-[64px]",
            )}
          >
            <img
              src={category.imageUrl}
              alt=""
              loading="lazy"
              className={cn(
                "h-14 w-14 rounded-full border object-cover shadow-xs md:h-[72px] md:w-[72px]",
                active ? "border-primary ring-2 ring-primary" : "border-border",
              )}
            />
            <span
              className={cn(
                "text-center text-label-md leading-tight",
                active ? "font-semibold text-primary" : "text-foreground",
              )}
            >
              {category.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
