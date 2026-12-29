import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { AskAiFab } from "@/components/common/AskAiFab";
import { BackButton } from "@/components/common/BackButton";
import { BrandPin } from "@/components/common/BrandPin";
import { CoinIcon } from "@/components/common/CoinIcon";
import { MaterialIcon, type MaterialIconName } from "@/components/common/MaterialIcon";
import { VegMark } from "@/components/common/VegMark";
import { CartSheet } from "@/features/cart/CartSheet";
import { useCart } from "@/features/cart/cart-context";
import { notifyComingSoon } from "@/lib/coming-soon";
import { formatRupees } from "@/lib/format";
import { sharePage } from "@/lib/share";
import { cn } from "@/lib/utils";

import { filterMenu, type MenuSearch } from "../filters";
import type { RestaurantMenu, RestaurantMenuItem, RestaurantMenuSection } from "../types";

interface RestaurantMenuScreenProps {
  menu: RestaurantMenu;
  search: MenuSearch;
  onSearchChange: (next: MenuSearch) => void;
}

const BADGES = {
  bestseller: { label: "Bestseller", icon: "verified" },
  popular: { label: "Popular", icon: "thumb_up" },
} as const;

export function RestaurantMenuScreen({ menu, search, onSearchChange }: RestaurantMenuScreenProps) {
  const cart = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const sections = filterMenu(menu.sections, search);

  const openCart = () => {
    toast.dismiss();
    setCartOpen(true);
  };

  const add = (item: RestaurantMenuItem) => {
    cart.add({
      id: item.id,
      venueId: menu.restaurantId,
      name: item.name,
      restaurantName: menu.name,
      price: item.price,
    });
    toast.success(`${item.name} added to cart`, {
      action: { label: "View cart", onClick: () => setCartOpen(true) },
    });
  };

  const toggle = (key: "veg" | "best" | "pocket") => {
    const { [key]: active, ...rest } = search;
    onSearchChange(active ? rest : { ...rest, [key]: true });
  };

  const toggleSection = (id: string) => {
    const { section, ...rest } = search;
    onSearchChange(section === id ? rest : { ...rest, section: id });
  };

  const [firstSection, ...otherSections] = menu.sections;
  const sectionChip = (section: RestaurantMenuSection) => (
    <Chip
      key={section.id}
      active={search.section === section.id}
      onClick={() => toggleSection(section.id)}
    >
      {section.chipLabel}
    </Chip>
  );

  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-2 px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <BackButton />
            <BrandPin />
            <button
              type="button"
              onClick={() => notifyComingSoon("Changing your campus location")}
              className="flex min-w-0 flex-col text-left"
            >
              <span className="flex items-center gap-0.5">
                <span className="truncate text-label-lg">{menu.locationLabel}</span>
                <MaterialIcon name="keyboard_arrow_down" className="shrink-0 text-[16px]" />
              </span>
              <span className="flex items-center gap-1 text-label-sm text-muted-foreground">
                <MaterialIcon name="verified" filled className="text-[12px] text-primary" />
                Campus Verified
              </span>
            </button>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              aria-label="Share restaurant menu"
              onClick={() => void sharePage(`${menu.name} menu`)}
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-muted"
            >
              <MaterialIcon name="share" className="text-[20px]" />
            </button>
            <button
              type="button"
              aria-label={`Shopping cart, ${cart.count} items`}
              onClick={openCart}
              className="relative flex h-8 w-8 items-center justify-center rounded-full hover:bg-muted"
            >
              <MaterialIcon name="shopping_cart" className="text-[22px]" />
              {cart.count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground tabular-nums">
                  {cart.count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-3 px-3 pt-3 pb-36">
        <section className="flex flex-col gap-2">
          <div>
            <h1 className="font-display text-headline-lg-mobile">{menu.name}</h1>
            <p className="text-body-sm text-muted-foreground">{menu.cuisines.join(" • ")}</p>
          </div>
          <div className="flex flex-wrap gap-1.5 tabular-nums">
            <Pill icon="star" className="border-delivery-card-to bg-delivery-card-from text-rating">
              {menu.rating.toFixed(1)} ({menu.reviewsLabel})
            </Pill>
            <Pill icon="schedule">{menu.etaLabel}</Pill>
            <Pill icon="location_on">{menu.distanceLabel}</Pill>
            <Pill>{formatRupees(menu.priceForOne)} for one</Pill>
            <Pill icon="location_on">{menu.area}</Pill>
          </div>
          <div>
            <Pill icon="verified" className="border-pocket-border bg-promo text-promo-foreground">
              {menu.offerLabel}
            </Pill>
          </div>
        </section>

        <section className="flex flex-col gap-2 rounded-xl border border-pocket-border bg-pocket p-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-1.5 font-display text-title-sm">
              <MaterialIcon name="groups" className="text-[18px] text-primary" />
              Pool this order at your gate
            </h2>
            <div className="flex items-center gap-1">
              <span className="inline-flex items-center gap-1 rounded-full border border-pocket-border bg-background px-2 py-0.5 text-label-sm whitespace-nowrap text-promo-foreground">
                <MaterialIcon name="favorite" filled className="text-[11px] text-primary" />3 to 6
                students
              </span>
              <span className="flex -space-x-1.5">
                {menu.poolingFriendImages.map((src, index) => (
                  <img
                    key={src}
                    src={src}
                    alt={`Friend ${index + 1}`}
                    className="h-5 w-5 rounded-full border border-background object-cover"
                  />
                ))}
              </span>
            </div>
          </div>
          <p className="text-body-sm text-muted-foreground">
            • Split the delivery fee with classmates • Gate Drop after a 15-minute pool window
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/pool"
              className="flex items-center justify-center gap-1 rounded-lg border border-primary bg-promo p-2 text-center text-label-sm leading-tight"
            >
              <MaterialIcon name="groups" className="shrink-0 text-[14px] text-primary" />
              Pool with Friends
            </Link>
            <button
              type="button"
              onClick={openCart}
              className="rounded-lg border border-border bg-background p-2 text-label-sm leading-tight hover:bg-secondary"
            >
              Order Solo
            </button>
          </div>
        </section>

        <section
          aria-label="Offers and coupons"
          className="no-scrollbar -mx-3 flex gap-2.5 overflow-x-auto px-3"
        >
          {menu.coupons.map((coupon) => (
            <div
              key={coupon.id}
              className="flex min-w-[205px] shrink-0 items-center gap-2.5 rounded-xl border border-border p-2.5 shadow-xs"
            >
              <CoinIcon className="h-9 w-9 border-4 text-[16px]" />
              <div className="flex min-w-0 flex-col">
                <span className="text-label-sm text-promo-foreground uppercase">
                  {coupon.eyebrow}
                </span>
                <span className="truncate font-display text-title-sm">{coupon.title}</span>
                <span className="text-body-sm text-muted-foreground">{coupon.note}</span>
              </div>
            </div>
          ))}
        </section>

        <label className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 focus-within:border-primary">
          <MaterialIcon name="search" className="shrink-0 text-[18px] text-muted-foreground" />
          <input
            type="search"
            aria-label={`Search within ${menu.name} menu`}
            placeholder={`Search within ${menu.name} menu...`}
            value={search.q ?? ""}
            onChange={(event) => {
              const { q: _previous, ...rest } = search;
              const q = event.target.value;
              onSearchChange(q ? { ...rest, q } : rest);
            }}
            className="min-w-0 flex-1 bg-transparent text-body-sm outline-hidden placeholder:text-muted-foreground"
          />
        </label>

        <div className="no-scrollbar -mx-3 flex gap-1.5 overflow-x-auto px-3">
          <Chip active={search.veg === true} onClick={() => toggle("veg")}>
            <VegMark size="sm" />
            Veg Only
          </Chip>
          <Chip active={search.best === true} onClick={() => toggle("best")}>
            Bestsellers
          </Chip>
          {firstSection && sectionChip(firstSection)}
          <Chip active={search.pocket === true} onClick={() => toggle("pocket")}>
            Pocket Deals (&lt;₹149)
          </Chip>
          {otherSections.map(sectionChip)}
        </div>

        {sections.map((section) => (
          <section key={section.id} className="flex flex-col gap-2.5">
            <h2 className="flex items-center gap-1.5 font-display text-title-md">
              <MaterialIcon
                name={section.kind === "combo" ? "star" : "lunch_dining"}
                filled={section.kind === "combo"}
                className={cn(
                  "shrink-0 text-[18px]",
                  section.kind === "combo" ? "text-star" : "text-primary",
                )}
              />
              {section.title}
            </h2>
            <ul className="divide-y divide-border rounded-xl border border-border shadow-xs">
              {section.items.map((item) => (
                <MenuRow
                  key={item.id}
                  item={item}
                  showImage={section.kind === "combo"}
                  onAdd={add}
                />
              ))}
            </ul>
          </section>
        ))}

        {sections.length === 0 && (
          <div className="flex flex-col items-start gap-2 rounded-xl border border-border bg-secondary p-4">
            <p className="font-display text-title-md">No dishes match</p>
            <button
              type="button"
              onClick={() => onSearchChange({})}
              className="rounded-base bg-primary px-3 py-1.5 text-label-lg text-primary-foreground"
            >
              Clear search and filters
            </button>
          </div>
        )}
      </main>

      <AskAiFab label={null} mascotClassName="h-16 w-16" className="bottom-16 lg:bottom-16" />
      <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background">
        <div className="mx-auto grid w-full max-w-2xl grid-cols-2 gap-2.5 px-3 py-2.5">
          <button
            type="button"
            onClick={openCart}
            className="rounded-lg border border-promo-foreground px-2 py-2.5 font-display text-title-sm text-promo-foreground hover:bg-promo"
          >
            View Cart
          </button>
          <Link
            to="/pool"
            className="flex items-center justify-center gap-1 rounded-lg bg-primary px-2 py-2.5 font-display text-title-sm text-primary-foreground"
          >
            My Pool
            <MaterialIcon name="arrow_forward" className="text-[16px]" />
          </Link>
        </div>
      </footer>
      <CartSheet open={cartOpen} onOpenChange={setCartOpen} />
    </div>
  );
}

function Pill({
  icon,
  className,
  children,
}: {
  icon?: MaterialIconName;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border border-border bg-secondary px-2 py-1 text-label-sm",
        className,
      )}
    >
      {icon && <MaterialIcon name={icon} className="text-[13px]" />}
      {children}
    </span>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-label-md whitespace-nowrap",
        active ? "border-primary bg-promo text-promo-foreground" : "border-border",
      )}
    >
      {children}
    </button>
  );
}

function MenuRow({
  item,
  showImage,
  onAdd,
}: {
  item: RestaurantMenuItem;
  showImage: boolean;
  onAdd: (item: RestaurantMenuItem) => void;
}) {
  const badge = item.badge ? BADGES[item.badge] : null;
  const image = showImage ? item.imageUrl : undefined;
  const addButton = (
    <button
      type="button"
      aria-label={`Add ${item.name}`}
      onClick={() => onAdd(item)}
      className={cn(
        "rounded-md border border-promo-foreground bg-background px-3.5 py-1.5 text-label-lg whitespace-nowrap text-promo-foreground shadow-xs hover:bg-promo",
        image ? "absolute bottom-0 left-1/2 -translate-x-1/2" : "shrink-0 self-center",
      )}
    >
      ADD +
    </button>
  );
  return (
    <li className="flex items-start justify-between gap-3 p-3">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <VegMark veg={item.isVeg} title={item.isVeg ? "Vegetarian" : "Non-vegetarian"} />
        <h3 className="font-display text-title-md">{item.name}</h3>
        {badge && (
          <span className="flex items-center gap-1 text-label-sm text-promo-foreground">
            <MaterialIcon name={badge.icon} filled className="text-[13px]" />
            {badge.label}
          </span>
        )}
        {item.description && (
          <p className="text-body-sm text-muted-foreground">{item.description}</p>
        )}
        <p className="flex items-center gap-1.5 tabular-nums">
          {item.originalPrice !== undefined && (
            <s className="text-body-sm text-muted-foreground">{formatRupees(item.originalPrice)}</s>
          )}
          <span className="font-display text-title-md">{formatRupees(item.price)}</span>
        </p>
      </div>
      {image ? (
        <div className="relative w-24 shrink-0 pb-3">
          <img src={image} alt={item.name} className="h-20 w-24 rounded-lg object-cover" />
          {addButton}
        </div>
      ) : (
        addButton
      )}
    </li>
  );
}
