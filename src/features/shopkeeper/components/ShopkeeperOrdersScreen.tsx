import { Link, useRouter } from "@tanstack/react-router";

import { MaterialIcon, type MaterialIconName } from "@/components/common/MaterialIcon";
import { notifyComingSoon } from "@/lib/coming-soon";
import { signOut } from "@/features/account/google-auth";
import { formatRupees } from "@/lib/format";

import type { NewShopOrder, ShopDashboard, WaitingOrder } from "../types";
import { StoreBadge } from "./ShopkeeperParts";
import {
  CountdownPill,
  GOOD_PILL,
  SHOP_CARD as CARD,
  SHOP_CTA,
  ShopkeeperShell,
} from "./ShopkeeperShell";

export function ShopkeeperOrdersScreen({ dashboard }: { dashboard: ShopDashboard }) {
  const router = useRouter();
  const metrics: { value: string; label: string; icon: MaterialIconName }[] = [
    { value: String(dashboard.toPack), label: "To Pack", icon: "package_2" },
    { value: String(dashboard.ridersArriving), label: "Riders Arriving", icon: "moped" },
    { value: `${dashboard.shelfFullPercent}%`, label: "Shelf Full", icon: "shelves" },
  ];

  return (
    <ShopkeeperShell
      active="orders"
      header={
        <>
          <StoreBadge />
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-[17.5px] leading-tight font-bold">
              {dashboard.shopName}
            </h1>
            <p className="mt-0.5 truncate text-[12px] leading-tight text-muted-foreground">
              {dashboard.gate} • #{dashboard.partnerId}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void signOut("/shopkeeper")}
            aria-label="Sign out of your store"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <MaterialIcon name="logout" className="text-[20px]" />
          </button>
        </>
      }
    >
      <section className="rounded-2xl border border-pocket-border/80 bg-pocket p-3.5 shadow-xs">
        <h2 className="font-display text-[12.5px] font-bold">Store Operations Summary</h2>
        <p className="mt-1 font-display text-[24px] leading-tight font-extrabold tracking-tight tabular-nums">
          {dashboard.avgPackMinutes} mins
        </p>
        <div className="mt-1 flex items-center gap-2">
          <span className="text-[12px] text-muted-foreground">Avg. Pack Time</span>
          {dashboard.onTrack && <span className={GOOD_PILL}>On Track</span>}
        </div>
        <div className="my-2.5 h-px bg-pocket-border/60" />
        <div className="flex items-center justify-between gap-1 text-[11px] text-muted-foreground tabular-nums">
          <span>
            <strong className="font-semibold text-foreground">{dashboard.ordersToday}</strong>{" "}
            Orders Today
          </span>
          <span aria-hidden="true">•</span>
          <span>
            <strong className="font-semibold text-foreground">
              {dashboard.storeHealthPercent}%
            </strong>{" "}
            Store Health
          </span>
          <span aria-hidden="true">•</span>
          <span className="inline-flex items-center gap-0.5">
            <strong className="font-semibold text-foreground">{dashboard.rating}</strong>
            <MaterialIcon name="star" filled className="text-[12px] text-star" />
            Rating
          </span>
        </div>
      </section>

      <section className="grid grid-cols-3 items-stretch gap-2.5">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="flex h-full flex-col justify-between rounded-xl border border-border/80 bg-background p-2.5 shadow-xs"
          >
            <div className="flex items-start justify-between gap-1">
              <span className="font-display text-[19px] leading-none font-extrabold tabular-nums">
                {metric.value}
              </span>
              <MaterialIcon
                name={metric.icon}
                className="shrink-0 text-[20px] text-muted-foreground"
              />
            </div>
            <span className="mt-1.5 text-[11px] leading-tight text-muted-foreground">
              {metric.label}
            </span>
          </div>
        ))}
      </section>

      {dashboard.newOrder && <NewOrderCard order={dashboard.newOrder} />}

      <section className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[16px] font-bold">
            Waiting for Rider ({dashboard.waiting.length})
          </h2>
          <button
            type="button"
            onClick={() => notifyComingSoon("The full order list")}
            className="text-[12.5px] text-muted-foreground transition-colors hover:text-foreground"
          >
            View All
          </button>
        </div>
        {dashboard.waiting.map((order) => (
          <WaitingOrderCard key={order.id} order={order} />
        ))}
      </section>
    </ShopkeeperShell>
  );
}

function NewOrderCard({ order }: { order: NewShopOrder }) {
  return (
    <section className={`${CARD} flex flex-col gap-3 p-3.5 shadow-md`}>
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-promo px-2.5 py-1 whitespace-nowrap">
          <MaterialIcon name="sensors" className="text-[13px] text-primary" />
          <span className="text-[10.5px] font-bold tracking-tight uppercase">
            New order • #{order.id}
          </span>
        </span>
        <CountdownPill seconds={order.secondsLeft} />
      </div>

      <div>
        <h3 className="font-display text-[15.5px] leading-tight font-bold">
          {order.items.length} Items • {order.racks}
        </h3>
        <p className="mt-0.5 text-[12px] text-muted-foreground">{order.source}</p>
      </div>

      <div className="h-px bg-border/50" />

      <div className="flex items-center gap-2.5">
        <div className="flex shrink-0 items-center gap-1.5">
          {order.items.map((item) => (
            <div
              key={item.name}
              className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border border-border/70 bg-background p-0.5"
            >
              <img
                src={item.imageUrl}
                alt={item.name}
                width={36}
                height={36}
                className="h-full w-full object-contain"
              />
            </div>
          ))}
        </div>
        <p className="min-w-0 text-[11px] leading-snug">
          {order.items.length} items total ({order.items.map((item) => item.name).join(", ")})
        </p>
      </div>

      <Link to="/shopkeeper/scan" className={SHOP_CTA}>
        Start Scan &amp; Pack
        <MaterialIcon name="arrow_forward" className="text-[18px]" />
      </Link>
    </section>
  );
}

function WaitingOrderCard({ order }: { order: WaitingOrder }) {
  return (
    <div className={`${CARD} flex items-center justify-between gap-2 p-3.5 shadow-xs`}>
      <div className="flex min-w-0 flex-col gap-1">
        <p className="font-display text-[14px] leading-tight font-bold">
          Order #{order.id} • {order.itemCount} items
        </p>
        <p className="text-[12px] leading-tight text-muted-foreground">{order.rack}</p>
        {order.status === "ready" ? (
          <span className={`${GOOD_PILL} mt-0.5`}>Ready • Handover QR</span>
        ) : (
          <span className={`${GOOD_PILL} mt-0.5`}>
            <MaterialIcon name="check_circle" filled className="text-[12px]" />
            Picked Up • +{formatRupees(order.earned)}
          </span>
        )}
      </div>

      {order.status === "ready" ? (
        <div className="flex shrink-0 items-center gap-2">
          <div className="text-right">
            <p className="text-[11.5px] leading-tight text-muted-foreground">Rider</p>
            <p className="mt-0.5 font-display text-[12px] leading-tight font-bold whitespace-nowrap">
              {order.riderEta}
            </p>
          </div>
          <img
            src={order.riderImageUrl}
            alt="Swiggy rider"
            width={36}
            height={36}
            loading="lazy"
            className="h-9 w-9 shrink-0 rounded-full border border-border object-cover"
          />
        </div>
      ) : (
        <div className="shrink-0 text-right">
          <p className="text-[11.5px] leading-tight text-muted-foreground">Picked up</p>
          <p className="mt-0.5 text-[11.5px] leading-tight text-muted-foreground tabular-nums">
            {order.pickedUpAgo}
          </p>
        </div>
      )}
    </div>
  );
}
