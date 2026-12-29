import { MaterialIcon } from "@/components/common/MaterialIcon";
import type { MenuDish } from "@/features/menu/types";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/utils";

interface MealCardProps {
  dish: MenuDish;
  onAddToCart: (dish: MenuDish) => void;
  onSendToPool: (dish: MenuDish) => void;
}

export function MealCard({ dish, onAddToCart, onSendToPool }: MealCardProps) {
  return (
    <article className="flex flex-col gap-2 rounded-xl border border-border bg-background p-3 shadow-xs">
      <img
        src={dish.imageUrl}
        alt={dish.name}
        loading="lazy"
        className="h-40 w-full rounded-lg object-cover"
      />
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-label-sm whitespace-nowrap",
            dish.badge.tone === "teal" ? "bg-delivery-card-to text-teal" : "bg-pool-soft text-pool",
          )}
        >
          {dish.badge.label} • ★ {dish.rating.toFixed(1)}
        </span>
        <span className="truncate text-label-sm text-muted-foreground tabular-nums">
          {dish.restaurantName} • {dish.etaMinutes} min
        </span>
      </div>
      <div className="flex-1">
        <h3 className="font-display text-title-md">{dish.name}</h3>
        <p className="mt-0.5 text-body-sm text-muted-foreground">
          {dish.description}{" "}
          <strong className="font-semibold text-foreground tabular-nums">
            {formatRupees(dish.price)}
          </strong>
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {dish.notes.map((note) => (
          <span
            key={note.label}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-label-sm",
              note.tone === "promo"
                ? "border border-pocket-border bg-promo text-promo-foreground"
                : "bg-delivery-card-to text-teal",
            )}
          >
            {note.pooling && <MaterialIcon name="groups" className="text-[14px]" />}
            {note.label}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          type="button"
          onClick={() => onAddToCart(dish)}
          aria-label={`Add to cart: ${dish.name}`}
          className="inline-flex items-center justify-center gap-1 rounded-sm bg-primary px-2 py-2 text-label-lg text-primary-foreground hover:opacity-95"
        >
          <MaterialIcon name="add" className="text-[15px]" />
          Add to Cart
        </button>
        <button
          type="button"
          onClick={() => onSendToPool(dish)}
          aria-label={`Send to pool: ${dish.name}`}
          className="inline-flex items-center justify-center gap-1 rounded-sm bg-pool px-2 py-2 text-label-lg text-primary-foreground hover:opacity-95"
        >
          <MaterialIcon name="groups" className="text-[15px]" />
          Send to Pool
        </button>
      </div>
    </article>
  );
}
