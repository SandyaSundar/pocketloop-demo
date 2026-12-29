import { Link } from "@tanstack/react-router";

import { MaterialIcon, type MaterialIconName } from "@/components/common/MaterialIcon";
import { formatRupees } from "@/lib/format";

import type { Product, ProductPromoKind } from "../types";

const PROMO_ICONS: Record<ProductPromoKind, MaterialIconName> = {
  "pool-deal": "schedule",
  "multi-buy": "card_giftcard",
  favorite: "star",
};

interface ProductCardProps {
  product: Product;
  onAdd: (product: Product) => void;
}

export function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
    <article className="flex items-start gap-3 rounded-xl border border-border bg-background p-3 shadow-xs">
      <Link
        to="/instamart/$productId"
        params={{ productId: product.id }}
        aria-label={`View ${product.name}`}
        className="shrink-0"
      >
        <img
          src={product.imageUrl}
          alt={product.imageAlt}
          loading="lazy"
          className="h-24 w-24 rounded-lg bg-secondary object-cover"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="font-display text-title-sm leading-snug text-balance text-foreground">
          <Link
            to="/instamart/$productId"
            params={{ productId: product.id }}
            className="hover:underline"
          >
            {product.name}
          </Link>
        </h3>
        <p className="text-body-sm text-balance text-muted-foreground tabular-nums">
          <span className="font-semibold text-teal">{product.rating.toFixed(1)} ★</span> •{" "}
          {product.deliveryMinutes} mins delivery •{" "}
          <span className="font-semibold text-foreground">{formatRupees(product.price)}</span>
          {product.mrp !== null && (
            <>
              {" "}
              <span className="line-through">({formatRupees(product.mrp)} MRP)</span>
            </>
          )}
        </p>
        {product.promo && (
          <div className="inline-flex w-fit max-w-full items-center gap-1 rounded-sm bg-promo px-2 py-0.5 text-promo-foreground">
            <MaterialIcon name={PROMO_ICONS[product.promo.kind]} className="shrink-0 text-[13px]" />
            <span className="text-label-sm tabular-nums">{product.promo.label}</span>
          </div>
        )}
        <div className="mt-1 flex items-center justify-end">
          <button
            type="button"
            disabled={!product.available}
            onClick={() => onAdd(product)}
            aria-label={`Add ${product.name} to cart`}
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-primary px-4 py-1.5 text-primary-foreground transition-opacity duration-[120ms] ease-state-change hover:opacity-95 active:opacity-80 disabled:opacity-50"
          >
            <span className="text-label-lg">{product.available ? "+ ADD" : "Unavailable"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
