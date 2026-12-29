import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { MaterialIcon } from "@/components/common/MaterialIcon";
import { cn } from "@/lib/utils";

import { filterShelfItems, isLowStock, type StockSearch } from "../rules";
import type { ShelfItem, ShelfStock, StockFilter } from "../types";
import {
  MUTED_PILL,
  SHOP_ROW,
  ShopHeaderTitle,
  ShopkeeperShell,
  StoreIconBadge,
} from "./ShopkeeperShell";

interface ShopkeeperStockScreenProps {
  stock: ShelfStock;
  search: StockSearch;
  onSearchChange: (next: StockSearch) => void;
  /** Asks for a restock of one item. */
  onRequestRestock: (itemId: string) => Promise<void>;
}

const LOW_PILL =
  "rounded-full bg-coin-card-from px-2.5 py-0.5 text-[10.5px] leading-tight font-semibold text-coin";

export function ShopkeeperStockScreen({
  stock,
  search,
  onSearchChange,
  onRequestRestock,
}: ShopkeeperStockScreenProps) {
  const [requested, setRequested] = useState<string[]>([]);
  const filter: StockFilter = search.filter ?? "all";
  const query = search.q ?? "";

  const items = stock.items.map((item) =>
    requested.includes(item.id) ? { ...item, restockRequested: true } : item,
  );
  const visible = filterShelfItems(items, filter, query);

  const chips: { id: StockFilter; label: string }[] = [
    { id: "all", label: `All (${stock.totalSkus})` },
    { id: "low", label: `Low Stock (${stock.lowStockCount})` },
    { id: "restock", label: "Restock Requested" },
    { id: "fast", label: "Fast Moving" },
  ];

  const change = (next: { q?: string; filter?: StockFilter }) => {
    const q = next.q ?? query;
    const nextFilter = next.filter ?? filter;
    onSearchChange({
      ...(q.length > 0 ? { q } : {}),
      ...(nextFilter !== "all" ? { filter: nextFilter } : {}),
    });
  };

  const metrics = [
    { label: "Total SKUs:", value: String(stock.totalSkus) },
    { label: "Low Stock:", value: String(stock.lowStockCount) },
    { label: "Capacity:", value: `${stock.capacityPercent}%` },
  ];

  return (
    <ShopkeeperShell
      active="stock"
      header={
        <>
          <ShopHeaderTitle
            title="Swiggy Shelf Stock"
            subtitle={`${stock.shopName} • ${stock.racks}`}
            leading={<StoreIconBadge />}
          />
          <Link
            to="/shopkeeper/receive-stock"
            className="flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11.5px] font-semibold whitespace-nowrap text-primary-foreground shadow-sm transition-colors hover:bg-promo-foreground"
          >
            <MaterialIcon name="package_2" className="text-[15px]" />
            Receive Stock
          </Link>
        </>
      }
    >
      <section className="flex items-center gap-2.5 rounded-xl border border-pocket-border bg-promo px-3.5 py-2.5">
        <MaterialIcon name="info" className="shrink-0 text-[18px] text-coin" />
        <p className="text-[12px] leading-snug font-medium text-promo-foreground">
          Swiggy-owned stock • Scan to fulfill orders only
        </p>
      </section>

      <label className="relative block">
        <span className="sr-only">Search shelf items or SKU</span>
        <MaterialIcon
          name="search"
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[18px] text-outline"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => change({ q: event.target.value })}
          placeholder="Search shelf items or SKU..."
          className="w-full rounded-xl border border-border bg-background py-2.5 pr-3.5 pl-10 text-[13px] outline-hidden placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary"
        />
      </label>

      <section className="flex flex-wrap items-center gap-1.5" aria-label="Stock filters">
        {chips.map((chip) => {
          const selected = chip.id === filter;
          return (
            <button
              key={chip.id}
              type="button"
              aria-pressed={selected}
              onClick={() => change({ filter: chip.id })}
              className={cn(
                "shrink-0 rounded-full border px-2.5 py-1 text-[10.5px] whitespace-nowrap transition-colors",
                selected
                  ? "border-foreground bg-foreground font-semibold text-background"
                  : chip.id === "low"
                    ? "border-star/45 bg-coin-card-from font-semibold text-coin"
                    : "border-border bg-background font-medium",
              )}
            >
              {chip.label}
            </button>
          );
        })}
      </section>

      <section className="grid grid-cols-3 gap-2.5">
        {metrics.map((metric) => (
          <div key={metric.label} className={`${SHOP_ROW} px-3 py-2.5`}>
            <p className="text-[11px] leading-tight text-muted-foreground">{metric.label}</p>
            <p className="mt-1 font-display text-[20px] leading-tight font-bold tabular-nums">
              {metric.value}
            </p>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-2.5">
        <h2 className="font-display text-[14.5px] leading-tight font-bold">
          Swiggy Items on Shelf ({stock.totalSkus})
        </h2>
        {visible.length === 0 && (
          <p className={`${SHOP_ROW} p-4 text-center text-[12.5px] text-muted-foreground`}>
            No shelf items match.
          </p>
        )}
        {visible.map((item) => (
          <ShelfItemCard
            key={item.id}
            item={item}
            onRequestRestock={() => {
              onRequestRestock(item.id)
                .then(() => {
                  setRequested((current) => [...current, item.id]);
                  toast.success(`Restock requested for ${item.name}`);
                })
                .catch((error: unknown) =>
                  toast.error(
                    error instanceof Error ? error.message : "Couldn't request a restock.",
                  ),
                );
            }}
          />
        ))}
      </section>
    </ShopkeeperShell>
  );
}

function ShelfItemCard({
  item,
  onRequestRestock,
}: {
  item: ShelfItem;
  onRequestRestock: () => void;
}) {
  const low = isLowStock(item);
  const fill = Math.min(100, Math.round((item.units / item.capacity) * 100));

  return (
    <article className={`${SHOP_ROW} flex items-start gap-3 p-3`}>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-background p-1">
        <img
          src={item.imageUrl}
          alt=""
          width={44}
          height={44}
          loading="lazy"
          className="h-full w-full rounded object-contain"
        />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-display text-[13.5px] leading-snug font-bold">
              {item.name}
            </h3>
            <p className="mt-0.5 text-[11.5px] leading-tight text-muted-foreground">{item.place}</p>
          </div>
          <div className="flex shrink-0 flex-col items-end">
            <span
              className={cn(
                "font-display text-[13px] leading-snug font-bold tabular-nums",
                low && !item.restockRequested && "text-primary",
              )}
            >
              {item.units} / {item.capacity} units
            </span>
            {!item.restockRequested &&
              (low ? (
                <span className={`${LOW_PILL} mt-1`}>Low Stock</span>
              ) : (
                <span className="mt-1 rounded-full bg-delivery-card-to px-2.5 py-0.5 text-[10.5px] leading-tight font-semibold text-veg">
                  In Stock
                </span>
              ))}
          </div>
        </div>

        {item.restockRequested ? (
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className={`${MUTED_PILL} inline-flex items-center gap-1`}>
              <MaterialIcon name="check" className="text-[13px]" />
              Restock Requested
            </span>
            {low && <span className={LOW_PILL}>Low Stock</span>}
          </div>
        ) : (
          <>
            <div className="mt-2 h-1.5 w-[72%] overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full", low ? "bg-destructive" : "bg-veg")}
                style={{ width: `${fill}%` }}
              />
            </div>
            {low && (
              <div className="mt-2.5 flex justify-end">
                <button
                  type="button"
                  onClick={onRequestRestock}
                  aria-label={`Request restock for ${item.name}`}
                  className="rounded-lg border border-primary bg-background px-3 py-1 text-[11.5px] font-semibold text-primary transition-colors hover:bg-promo"
                >
                  Request Restock
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </article>
  );
}
