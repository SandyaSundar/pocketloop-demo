import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import { MaterialIcon, type MaterialIconName } from "@/components/common/MaterialIcon";
import { cn } from "@/lib/utils";

import { formatCountdown } from "../rules";
import { SHOP_PAGE } from "./ShopkeeperParts";

export type ShopTab = "orders" | "scan" | "stock" | "earnings";

const TABS = [
  { id: "orders", to: "/shopkeeper/orders", icon: "shopping_bag", label: "Orders" },
  { id: "scan", to: "/shopkeeper/scan", icon: "qr_code_scanner", label: "Scan" },
  { id: "stock", to: "/shopkeeper/stock", icon: "shelves", label: "Shelf Stock" },
  { id: "earnings", to: "/shopkeeper/earnings", icon: "currency_rupee_circle", label: "Earnings" },
] as const satisfies readonly { id: ShopTab; to: string; icon: MaterialIconName; label: string }[];

export const SHOP_CARD = "rounded-2xl border border-border/80 bg-background";
export const SHOP_ROW = "rounded-xl border border-border/80 bg-background shadow-xs";
export const GOOD_PILL =
  "inline-flex w-fit items-center gap-1 rounded-md bg-delivery-card-to px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap text-veg";
export const MUTED_PILL =
  "rounded-full bg-secondary px-2.5 py-1 text-[10.5px] font-medium whitespace-nowrap text-muted-foreground";
export const SHOP_CTA =
  "flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-3 font-display text-[14.5px] font-bold text-primary-foreground shadow-sm transition-colors hover:bg-promo-foreground";

interface ShopkeeperShellProps {
  active: ShopTab;
  /** Content of the sticky top bar. */
  header: ReactNode;
  children: ReactNode;
}

/** Frame shared by the shopkeeper pages: top bar and bottom tabs. Routes check access first. */
export function ShopkeeperShell({ active, header, children }: ShopkeeperShellProps) {
  return (
    <div className={SHOP_PAGE}>
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-border/70 bg-background px-4 py-3">
        {header}
      </header>

      <main className="flex flex-1 flex-col gap-3.5 px-4 py-3.5 pb-20">{children}</main>

      <nav
        aria-label="Shopkeeper navigation"
        className="fixed bottom-0 left-1/2 z-30 grid w-full max-w-md -translate-x-1/2 grid-cols-4 border-t border-border/80 bg-background px-2 py-1.5"
      >
        {TABS.map((tab) => {
          const current = tab.id === active;
          return (
            <Link
              key={tab.id}
              to={tab.to}
              aria-current={current ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 py-0.5 transition-colors",
                current ? "text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <MaterialIcon name={tab.icon} filled={current} className="text-[22px]" />
              <span
                className={cn(
                  "text-[10.5px] leading-tight",
                  current ? "font-semibold" : "font-medium",
                )}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

/** Title block for the top bar, with an optional back arrow. */
export function ShopHeaderTitle({
  title,
  subtitle,
  back,
  leading,
}: {
  title: string;
  subtitle: string;
  back?: { to: "/shopkeeper/orders" | "/shopkeeper/stock"; label: string };
  leading?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2.5">
      {back && (
        <Link
          to={back.to}
          aria-label={back.label}
          className="-ml-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-secondary"
        >
          <MaterialIcon name="arrow_back_ios_new" className="text-[18px]" />
        </Link>
      )}
      {leading}
      <div className="min-w-0">
        <h1 className="truncate font-display text-[16.5px] leading-tight font-bold">{title}</h1>
        <p className="mt-0.5 truncate text-[11.5px] leading-tight text-muted-foreground">
          {subtitle}
        </p>
      </div>
    </div>
  );
}

export function StoreIconBadge() {
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-promo">
      <MaterialIcon name="storefront" className="text-[20px] text-primary" />
    </span>
  );
}

/** Red "02:45 left" pill that counts down once a second. */
export function CountdownPill({ seconds }: { seconds: number }) {
  const [secondsLeft, setSecondsLeft] = useState(seconds);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-1 whitespace-nowrap text-destructive">
      <MaterialIcon name="timer" className="text-[13px]" />
      <span className="text-[10.5px] font-bold tabular-nums">
        {formatCountdown(secondsLeft)} left
      </span>
    </span>
  );
}

export function ProgressHeader({ label, percent }: { label: string; percent: number }) {
  return (
    <section className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-display text-[13.5px] font-bold">{label}</span>
        <span className="text-[11.5px] text-muted-foreground tabular-nums">
          {percent}% complete
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-linear-to-r from-primary to-veg transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </section>
  );
}

/** Picture with scanner corners and a scan line; a stand-in for the live camera. */
export function ScannerView({
  imageUrl,
  alt,
  hint,
  caption,
}: {
  imageUrl: string;
  alt: string;
  hint: string;
  caption: ReactNode;
}) {
  const corner = "absolute h-4 w-4 border-background";
  return (
    <section className={`${SHOP_CARD} flex flex-col gap-2 p-2.5 shadow-md`}>
      <div className="relative h-[140px] overflow-hidden rounded-xl bg-muted">
        <img src={imageUrl} alt={alt} fetchPriority="high" className="h-full w-full object-cover" />
        <div className="absolute top-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-background/95 px-3 py-1 whitespace-nowrap shadow-sm">
          <MaterialIcon name="qr_code_scanner" className="text-[14px] text-primary" />
          <span className="text-[11px] font-medium">{hint}</span>
        </div>
        <div className="pointer-events-none absolute inset-x-14 top-10 bottom-3 flex items-center justify-center">
          <span className={`${corner} top-0 left-0 rounded-tl-md border-t-2 border-l-2`} />
          <span className={`${corner} top-0 right-0 rounded-tr-md border-t-2 border-r-2`} />
          <span className={`${corner} bottom-0 left-0 rounded-bl-md border-b-2 border-l-2`} />
          <span className={`${corner} right-0 bottom-0 rounded-br-md border-r-2 border-b-2`} />
          <div className="h-[2px] w-full bg-linear-to-r from-transparent via-primary to-transparent" />
        </div>
      </div>
      <p className="flex items-center justify-center gap-1 py-0.5 text-[11.5px]">{caption}</p>
    </section>
  );
}

export function ItemThumb({ src, alt }: { src: string; alt: string }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-background p-0.5">
      <img
        src={src}
        alt={alt}
        width={40}
        height={40}
        loading="lazy"
        className="h-full w-full object-contain"
      />
    </span>
  );
}
