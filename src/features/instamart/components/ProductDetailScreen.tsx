import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { AskAiFab } from "@/components/common/AskAiFab";
import { CoinIcon } from "@/components/common/CoinIcon";
import { MaterialIcon } from "@/components/common/MaterialIcon";
import { CartSheet } from "@/features/cart/CartSheet";
import { useCart } from "@/features/cart/cart-context";
import { formatRupees } from "@/lib/format";
import { sharePage } from "@/lib/share";
import { cn } from "@/lib/utils";

import { discountPercent, poolPackPrice, poolSaving, unitPrice } from "../pricing";
import type { PackSize, Product, ProductPage } from "../types";

const ICON_BUTTON =
  "relative inline-flex h-8 w-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted";
const OFF_BADGE =
  "rounded-sm bg-delivery-card-from px-2 py-1 text-label-sm text-rating tabular-nums";
const CONTAINER = "mx-auto w-full max-w-3xl";

export function ProductDetailScreen({ page }: { page: ProductPage }) {
  const { product, details, related, location, deliveryEta } = page;
  const cart = useCart();
  const navigate = useNavigate();
  const [cartOpen, setCartOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [packId, setPackId] = useState(details.packSizes[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);

  const images = [product.imageUrl, ...details.gallery];
  const pack: PackSize = details.packSizes.find((size) => size.id === packId) ??
    details.packSizes[0] ?? {
      id: "default",
      label: "1 Pack",
      price: product.price,
      mrp: product.mrp,
      units: 1,
    };
  const off = discountPercent(product.price, product.mrp);
  const saving = poolSaving(product, pack);
  const block = location.label.split(" - ").at(-1) ?? location.label;
  const eta = deliveryEta.toLowerCase();

  const addToCart = (item: Product | null, pooled: boolean) => {
    const target = item ?? product;
    const price = item ? item.price : pooled ? poolPackPrice(product, pack) : pack.price;
    const count = item ? 1 : quantity;
    for (let i = 0; i < count; i += 1) {
      cart.add({
        id: target.id,
        kind: "essentials",
        name: target.name,
        restaurantName: "Instamart",
        price,
      });
    }
    if (pooled) {
      toast.success(`${target.name} added to your pool cart`);
      void navigate({ to: "/pool" });
      return;
    }
    toast.success(`${target.name} added to cart`, {
      action: { label: "View cart", onClick: () => setCartOpen(true) },
    });
  };

  const step = (delta: number) =>
    setImageIndex((imageIndex + delta + images.length) % images.length);

  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <div className={cn(CONTAINER, "flex items-center justify-between gap-2 px-3 py-2.5")}>
          <Link to="/instamart" aria-label="Back to Instamart" className={ICON_BUTTON}>
            <MaterialIcon name="arrow_back_ios_new" className="text-[20px]" />
          </Link>
          <div className="flex items-center gap-1.5">
            <Link to="/instamart" aria-label="Search products" className={ICON_BUTTON}>
              <MaterialIcon name="search" className="text-[20px]" />
            </Link>
            <button
              type="button"
              aria-label="Share product"
              onClick={() => void sharePage(product.name)}
              className={ICON_BUTTON}
            >
              <MaterialIcon name="ios_share" className="text-[20px]" />
            </button>
            <button
              type="button"
              aria-label="Save to favorites"
              aria-pressed={saved}
              onClick={() => setSaved(!saved)}
              className={ICON_BUTTON}
            >
              <MaterialIcon
                name="favorite"
                filled={saved}
                className={cn("text-[20px]", saved && "text-primary")}
              />
            </button>
            <button
              type="button"
              aria-label={cart.count > 0 ? `Open cart, ${cart.count} items` : "Open cart"}
              onClick={() => {
                toast.dismiss();
                setCartOpen(true);
              }}
              className={ICON_BUTTON}
            >
              <MaterialIcon name="shopping_cart" className="text-[20px]" />
              {cart.count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none font-bold text-primary-foreground tabular-nums">
                  {cart.count}
                </span>
              )}
            </button>
          </div>
        </div>
        <div className="border-t border-border">
          <div className={cn(CONTAINER, "flex items-center gap-1.5 px-4 py-1.5")}>
            <MaterialIcon
              name="location_on"
              className="shrink-0 text-[14px] text-muted-foreground"
            />
            <p className="truncate text-body-sm text-muted-foreground">
              Delivering to <span className="font-semibold text-foreground">{location.label}</span>{" "}
              • {eta}
            </p>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col pb-36">
        <section className="border-b border-border bg-secondary">
          <div className={cn(CONTAINER, "flex flex-col")}>
            <div className="relative h-56 w-full overflow-hidden sm:h-80">
              <img
                src={images[imageIndex] ?? product.imageUrl}
                alt={product.imageAlt}
                fetchPriority="high"
                className="h-full w-full object-cover"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous product image"
                    onClick={() => step(-1)}
                    className="absolute top-1/2 left-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/85 shadow-xs hover:bg-background"
                  >
                    <MaterialIcon name="chevron_left" className="text-[18px]" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next product image"
                    onClick={() => step(1)}
                    className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/85 shadow-xs hover:bg-background"
                  >
                    <MaterialIcon name="chevron_right" className="text-[18px]" />
                  </button>
                </>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 px-4 py-2.5">
              <div className="flex items-center gap-2">
                {details.badge && (
                  <span className="rounded-sm bg-primary px-2 py-1 text-label-sm text-primary-foreground">
                    {details.badge}
                  </span>
                )}
                {details.isVeg && (
                  <span className="inline-flex items-center gap-1 rounded-sm border border-border bg-background px-2 py-1">
                    <span
                      aria-hidden="true"
                      className="flex h-3 w-3 shrink-0 items-center justify-center rounded-xs border border-veg"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-veg" />
                    </span>
                    <span className="text-label-sm">100% Veg</span>
                  </span>
                )}
              </div>
              {images.length > 1 && (
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {images.map((image, index) => (
                    <span
                      key={image}
                      className={cn(
                        "h-1.5 rounded-full",
                        index === imageIndex ? "w-2 bg-primary" : "w-1.5 bg-border",
                      )}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        <div className={cn(CONTAINER, "flex flex-col gap-4 px-4 pt-4")}>
          <section className="flex flex-col gap-1">
            <span className="text-label-sm tracking-wide text-muted-foreground uppercase">
              {details.brand}
            </span>
            <h1 className="font-display text-headline-lg-mobile text-balance">{product.name}</h1>
            <p className="text-body-sm text-muted-foreground tabular-nums">
              {details.quantityLabel}
            </p>
            <div className="mt-0.5 flex flex-wrap items-center gap-1">
              <MaterialIcon name="star" filled className="text-[15px] text-star" />
              <span className="font-display text-title-sm tabular-nums">
                {product.rating.toFixed(1)}
              </span>
              <span className="text-body-sm text-muted-foreground tabular-nums">
                ({details.ratingCount.toLocaleString("en-IN")} ratings) • {details.rankLabel}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span className="font-display text-headline-sm tabular-nums">
                {formatRupees(product.price)}
              </span>
              {product.mrp !== null && (
                <span className="text-body-md text-muted-foreground line-through tabular-nums">
                  {formatRupees(product.mrp)} MRP
                </span>
              )}
              {off > 0 && <span className={OFF_BADGE}>{off}% OFF</span>}
            </div>
          </section>

          {product.poolPrice !== null && (
            <section className="overflow-hidden rounded-xl border border-pocket-border bg-pocket shadow-xs">
              <div className="flex items-center justify-between gap-2 bg-linear-to-r from-pocket-border/75 to-coin-card-to/75 px-3 py-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="h-4 w-4 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                  <span className="truncate font-display text-title-sm text-primary-deep">
                    PocketLoop Pool Deal • {block}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1 text-coin">
                  <CoinIcon />
                  <MaterialIcon name="groups" className="text-[18px]" />
                </div>
              </div>
              <div className="flex flex-col gap-1.5 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-title-md tabular-nums">
                    {formatRupees(product.poolPrice)} with Campus Pool Order
                  </span>
                  <span className={OFF_BADGE}>
                    Save {formatRupees(product.price - product.poolPrice)} extra
                  </span>
                </div>
                <p className="text-body-sm text-pretty text-muted-foreground">
                  Pool with neighbors in {block.replace("Hostel ", "")} to unlock free delivery
                  &amp; {formatRupees(product.poolPrice)} price
                </p>
                <div className="inline-flex w-fit items-center gap-1 rounded-md border border-pocket-border bg-promo px-2.5 py-1 text-primary-deep">
                  <MaterialIcon
                    name="local_fire_department"
                    filled
                    className="text-[14px] text-primary"
                  />
                  <span className="text-label-sm tabular-nums">
                    {details.activePools} active pools in your hostel right now
                  </span>
                </div>
              </div>
            </section>
          )}

          <section className="flex items-center justify-between gap-2 rounded-xl border border-border bg-secondary px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <MaterialIcon name="two_wheeler" className="shrink-0 text-[18px] text-primary" />
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="font-display text-label-lg tabular-nums">{deliveryEta}</span>
                <span className="text-body-sm text-muted-foreground">Fast Delivery to {block}</span>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <MaterialIcon name="verified_user" filled className="text-[14px] text-teal" />
              <span className="text-label-sm text-muted-foreground">Campus Verified</span>
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="font-display text-title-md">Select Pack Size</h2>
            <div className="grid grid-cols-3 items-stretch gap-2">
              {details.packSizes.map((size) => {
                const active = size.id === pack.id;
                const sizeOff = discountPercent(size.price, size.mrp);
                return (
                  <button
                    key={size.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPackId(size.id)}
                    className={cn(
                      "flex h-full flex-col justify-between gap-1.5 rounded-xl bg-background p-2.5 text-left transition-colors",
                      active
                        ? "border-2 border-primary shadow-xs"
                        : "border border-border hover:border-primary",
                    )}
                  >
                    <span className="font-display text-title-sm leading-tight">{size.label}</span>
                    <span className="flex flex-col items-start gap-1">
                      <span className="text-label-sm leading-tight tabular-nums">
                        <span className="font-bold">{formatRupees(size.price)}</span>
                        {size.units > 1 && (
                          <span className="text-muted-foreground">
                            {" "}
                            ({formatRupees(unitPrice(size))}/unit)
                          </span>
                        )}
                      </span>
                      {sizeOff > 0 && (
                        <span className="rounded-sm bg-delivery-card-from px-1.5 py-1 text-label-sm text-rating tabular-nums">
                          {sizeOff}% OFF
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="flex flex-col gap-1.5">
            <h2 className="font-display text-title-md">Product Information</h2>
            <p className="text-body-sm leading-relaxed text-pretty text-muted-foreground">
              {details.description}
            </p>
            <ul className="flex list-disc flex-col gap-0.5 pl-4 text-body-sm">
              {details.facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-1.5">
            <h2 className="font-display text-title-md">Student Perks &amp; Offers</h2>
            <ul className="flex flex-col gap-1.5">
              {details.perks.map((perk) => (
                <li key={perk.text} className="flex items-center gap-2">
                  <MaterialIcon
                    name={perk.kind === "coins" ? "monetization_on" : "card_giftcard"}
                    filled
                    className={cn(
                      "shrink-0 text-[16px]",
                      perk.kind === "coins" ? "text-star" : "text-promo-foreground",
                    )}
                  />
                  <span className="text-body-sm">{perk.text}</span>
                </li>
              ))}
            </ul>
          </section>

          {related.length > 0 && (
            <section className="flex flex-col gap-2">
              <h2 className="font-display text-title-md">Frequently Bought Together in {block}</h2>
              <div className="no-scrollbar flex items-stretch gap-2.5 overflow-x-auto pb-1">
                {related.map((item) => (
                  <div
                    key={item.id}
                    className="flex w-52 shrink-0 items-center gap-2 rounded-xl border border-border bg-background p-2 shadow-xs"
                  >
                    <Link
                      to="/instamart/$productId"
                      params={{ productId: item.id }}
                      aria-label={`View ${item.name}`}
                      className="shrink-0"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.imageAlt}
                        loading="lazy"
                        className="h-12 w-12 rounded-lg bg-secondary object-cover"
                      />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <h3 className="line-clamp-2 text-label-sm leading-tight">
                        <Link
                          to="/instamart/$productId"
                          params={{ productId: item.id }}
                          className="hover:underline"
                        >
                          {item.name}
                        </Link>
                      </h3>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display text-title-sm tabular-nums">
                          {formatRupees(item.price)}
                        </span>
                        <button
                          type="button"
                          aria-label={`Add ${item.name} to cart`}
                          onClick={() => addToCart(item, false)}
                          className="rounded-md border border-primary px-2 py-1 text-label-sm text-promo-foreground transition-colors hover:bg-promo"
                        >
                          + ADD
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <AskAiFab
        label={null}
        mascotClassName="h-20 w-16"
        className="bottom-[108px] lg:bottom-[108px]"
      />

      <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background">
        <div className={cn(CONTAINER, "flex flex-col gap-2 px-3 py-2.5")}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate font-display text-label-lg tabular-nums">
                {formatRupees(pack.price * quantity)} • {quantity}{" "}
                {quantity === 1 ? "Pack" : "Packs"} ({pack.label})
              </span>
              <span className="text-[11px] leading-tight text-teal tabular-nums">
                {saving > 0
                  ? `Save ${formatRupees(saving * quantity)} with Pool Order`
                  : "Free delivery with Pool Order"}
              </span>
            </div>
            <div className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-border bg-background px-2 py-1">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={() => setQuantity(quantity - 1)}
                className="flex items-center text-muted-foreground hover:text-foreground disabled:opacity-40"
              >
                <MaterialIcon name="remove" className="text-[15px]" />
              </button>
              <span className="min-w-3 text-center font-display text-label-lg tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= 10}
                onClick={() => setQuantity(quantity + 1)}
                className="flex items-center text-muted-foreground hover:text-foreground disabled:opacity-40"
              >
                <MaterialIcon name="add" className="text-[15px]" />
              </button>
            </div>
          </div>
          <div className={product.poolPrice !== null ? "grid grid-cols-2 gap-2" : "grid gap-2"}>
            <button
              type="button"
              disabled={!product.available}
              onClick={() => addToCart(null, false)}
              className="inline-flex items-center justify-center rounded-lg border border-primary bg-background px-2 py-2 font-display text-label-lg font-bold whitespace-nowrap text-promo-foreground transition-colors hover:bg-promo disabled:opacity-50"
            >
              {product.poolPrice !== null ? "Add to Individual Cart" : "Add to Cart"}
            </button>
            <button
              hidden={product.poolPrice === null}
              type="button"
              disabled={!product.available}
              onClick={() => addToCart(null, true)}
              className="inline-flex items-center justify-center rounded-lg bg-primary px-2 py-2 font-display text-label-lg font-bold whitespace-nowrap text-primary-foreground shadow-xs transition-opacity hover:opacity-95 disabled:opacity-50"
            >
              Add to Pool Cart
            </button>
          </div>
        </div>
      </footer>

      <CartSheet open={cartOpen} onOpenChange={setCartOpen} />
    </div>
  );
}
