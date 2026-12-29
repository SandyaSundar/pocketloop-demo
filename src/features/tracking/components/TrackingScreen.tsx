import { Link } from "@tanstack/react-router";
import { useState } from "react";

import mascot from "@/assets/discover/ask-ai-mascot.webp.asset.json";
import { BrandPin } from "@/components/common/BrandPin";
import { MaterialIcon } from "@/components/common/MaterialIcon";
import { PrimaryNav } from "@/components/common/PrimaryNav";
import { ProfileButton } from "@/features/account/components/ProfileButton";
import { CartSheet } from "@/features/cart/CartSheet";
import { useCart } from "@/features/cart/cart-context";
import { notifyComingSoon } from "@/lib/coming-soon";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { TrackedOrder } from "../types";

const CARD = "rounded-xl border border-border bg-background shadow-xs";
const GHOST_BUTTON =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-2 py-2 text-label-sm whitespace-nowrap transition-colors hover:bg-secondary";

interface TrackingScreenProps {
  order: TrackedOrder;
  /** Cancels the order; shown only while it can still be cancelled. */
  onCancel: () => void;
  cancelling: boolean;
}

export function TrackingScreen({ order, onCancel, cancelling }: TrackingScreenProps) {
  const cart = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const seats = `${order.seatsFilled}/${order.seatsTotal} Seats Filled`;

  return (
    <div className="relative flex min-h-screen flex-col bg-linear-to-b from-pocket to-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-pocket-border bg-background">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 px-3 py-2 sm:px-6 lg:max-w-6xl lg:px-8">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <Link to="/" className="flex shrink-0 items-center gap-1.5">
              <BrandPin className="h-7 w-7 rounded-sm" />
              <span className="font-display text-label-lg whitespace-nowrap">
                Swiggy × PocketLoop
              </span>
            </Link>
            <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-pocket-border bg-pocket px-2 py-0.5 text-label-sm whitespace-nowrap text-promo-foreground">
              <MaterialIcon name="location_on" className="text-[12px]" />
              {order.dropPoint}
            </span>
          </div>
          <div className="hidden lg:block">
            <PrimaryNav variant="inline" activeId="gate-drop" />
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-delivery-card-from px-2 py-1 text-label-sm whitespace-nowrap text-rating">
              {order.status === "delivered" ? "Delivered" : "Order Active"}
              <span className="h-1.5 w-1.5 rounded-full bg-veg" aria-hidden="true" />
            </span>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={cart.count > 0 ? `Open cart, ${cart.count} items` : "Open cart"}
              className="relative inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background"
            >
              <MaterialIcon name="shopping_cart" className="text-[16px]" />
              {cart.count > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none font-bold text-primary-foreground tabular-nums">
                  {cart.count}
                </span>
              )}
            </button>
            <ProfileButton />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-3 px-3 pt-3 pb-36 sm:px-6 lg:pb-24">
        <section className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h1 className="font-display text-headline-lg-mobile text-balance">
              <MaterialIcon
                name="celebration"
                className="mr-1 align-middle text-[22px] text-primary"
              />
              {order.headline}
            </h1>
            <span className="inline-flex items-center gap-1 rounded-md border border-delivery-card-to bg-delivery-card-from px-2.5 py-1 text-label-sm whitespace-nowrap text-rating">
              <MaterialIcon name="groups" className="text-[14px]" />
              {order.poolId ? `Batch Pool • ${seats}` : "Solo Gate Drop"}
            </span>
          </div>
          <p className="text-body-sm text-pretty text-muted-foreground">
            Order #{order.orderId} • {order.restaurantName} • {order.dishName}
          </p>
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-pocket-border bg-promo px-2.5 py-1 text-promo-foreground">
            <MaterialIcon name="schedule" className="text-[14px]" />
            <span className="text-label-sm leading-tight tabular-nums">
              {order.status === "delivered"
                ? `Delivered at ${order.etaClock}`
                : `Arriving in ${order.etaMinutes} mins (Estimated ${order.etaClock}) • Live Tracking`}
            </span>
          </div>
        </section>

        <section className={cn(CARD, "flex flex-col overflow-hidden")}>
          <div className="relative h-48 w-full bg-secondary sm:h-64">
            <img
              src={order.mapUrl}
              alt={`Live delivery route map from ${order.restaurantName} to ${order.dropPoint}`}
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
            <span className="absolute top-2.5 left-2.5 rounded-md border border-border bg-background/95 px-2.5 py-1 text-label-md shadow-xs">
              Live Tracking Map
            </span>
          </div>
          <div className="flex flex-col gap-2.5 border-t border-border p-3">
            <div className="flex items-center gap-2.5">
              <img
                src={order.partner.avatarUrl}
                alt=""
                className="h-10 w-10 shrink-0 rounded-lg border border-border object-cover"
              />
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="font-display text-title-sm">
                  Delivery Partner: {order.partner.name}
                </span>
                <span className="text-label-sm leading-tight text-muted-foreground">
                  {order.partner.status}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => notifyComingSoon("Calling your delivery partner")}
                className={GHOST_BUTTON}
              >
                <MaterialIcon name="call" className="text-[15px] text-muted-foreground" />
                Call Delivery Partner
              </button>
              <button
                type="button"
                onClick={() => notifyComingSoon(`Chat with ${order.partner.firstName}`)}
                className={GHOST_BUTTON}
              >
                <MaterialIcon name="chat_bubble" className="text-[15px] text-muted-foreground" />
                Chat with {order.partner.firstName}
              </button>
            </div>
          </div>
        </section>

        <section className={cn(CARD, "flex flex-col gap-3 p-3")}>
          <div>
            <h2 className="font-display text-title-md">Real-Time Order Timeline</h2>
            <p className="mt-0.5 text-body-sm text-muted-foreground">{order.timelineNote}</p>
          </div>
          <ol className="flex flex-col gap-3">
            {order.steps.map((step) => (
              <li
                key={step.id}
                aria-current={step.state === "current" ? "step" : undefined}
                className="flex items-start gap-2.5"
              >
                {step.state === "done" ? (
                  <MaterialIcon
                    name="check_circle"
                    filled
                    className="mt-0.5 shrink-0 text-[18px] text-veg"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-1 mr-px h-4 w-4 shrink-0 rounded-full border-2",
                      step.state === "current"
                        ? "border-pocket-border bg-primary"
                        : "border-outline",
                    )}
                  />
                )}
                <div className="flex min-w-0 flex-col">
                  <span
                    className={cn(
                      "font-display text-title-sm text-balance tabular-nums",
                      step.state === "upcoming" && "text-muted-foreground",
                    )}
                  >
                    {step.title}
                  </span>
                  {step.detail && (
                    <span className="text-body-sm text-muted-foreground">{step.detail}</span>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className={cn(CARD, "flex flex-col gap-2.5 p-3")}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-title-md">
              {order.poolId ? `Batch Pool #${order.poolId}` : "Your Gate Drop"}
            </h2>
            <span className="rounded-full bg-delivery-card-from px-2.5 py-1 text-label-sm whitespace-nowrap text-rating">
              {seats}
            </span>
          </div>
          <p className="text-label-sm">{order.poolId ? "Classmates in pool:" : "On this order:"}</p>
          <ul className="flex flex-col gap-2">
            {order.members.map((member) => (
              <li key={member.seat} className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <img
                    src={member.avatarUrl}
                    alt=""
                    loading="lazy"
                    className="h-8 w-8 shrink-0 rounded-full border border-border object-cover"
                  />
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="font-display text-title-sm">
                      {member.name}
                      {member.isYou && " (You)"}
                    </span>
                    <span className="truncate text-label-sm leading-tight text-muted-foreground">
                      {member.dish}
                    </span>
                  </div>
                </div>
                <span className="shrink-0 text-label-sm text-muted-foreground">
                  Seat {member.seat}
                </span>
              </li>
            ))}
          </ul>
          <div className="rounded-lg border border-pocket-border bg-pocket p-2.5">
            <p className="text-label-sm leading-snug text-pretty text-primary-deep">
              {order.poolSavings > 0
                ? `Total Pool Savings: ${formatRupees(order.poolSavings)} across ${order.members.length} students`
                : order.poolId
                  ? "Pools of 3 or more students split the delivery fee. Invite classmates before the window closes."
                  : "Pool your next order with 3 to 6 students to split the delivery fee."}
            </p>
          </div>
        </section>

        <section className={cn(CARD, "flex flex-col gap-2.5 p-3")}>
          <div className="flex items-center gap-1.5 text-promo-foreground">
            <MaterialIcon name="location_on" className="text-[15px]" />
            <span className="text-label-sm">Delivery Point</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-title-md">{order.dropPoint}</h2>
            <span className="rounded-md bg-muted px-2 py-1 text-label-sm">{order.dropBox}</span>
          </div>
          <hr className="border-border" />
          <div className="flex flex-col gap-1">
            <span className="text-label-sm text-muted-foreground">Your order:</span>
            <span className="font-display text-title-sm tabular-nums">
              {order.quantity} x {order.dishName} • Paid {formatRupees(order.paid)}
            </span>
            <div className="flex items-center gap-1 text-muted-foreground">
              <MaterialIcon name="monetization_on" filled className="text-[14px] text-star" />
              <span className="text-label-sm">
                {order.status === "delivered" ? "Earned" : "Earns"} {order.coinsEarned} Loop Coins
                {order.status === "delivered" ? "" : " on delivery"}
              </span>
              <MaterialIcon name="check" className="text-[13px] text-veg" />
            </div>
          </div>
        </section>

        <section className="flex items-center gap-3 rounded-xl border border-pocket-border bg-pocket p-3 shadow-xs">
          <img
            src={mascot.url}
            alt=""
            loading="lazy"
            className="h-16 w-16 shrink-0 object-contain"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <h2 className="font-display text-title-sm">Live PocketLoop Assistant</h2>
            <p className="text-body-sm text-pretty text-muted-foreground">
              Keep this page open to follow your order to {order.dropPoint}.
            </p>
            <Link
              to="/assistant"
              className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-3 py-1.5 text-label-md transition-colors hover:bg-secondary"
            >
              Ask PocketLoop AI about Order
            </Link>
          </div>
        </section>
      </main>

      <footer className="fixed inset-x-0 bottom-14 z-20 border-t border-border bg-background lg:bottom-0">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          <div className="flex items-center gap-1">
            <span className="text-body-sm text-muted-foreground">Need Help? •</span>
            <button
              type="button"
              onClick={() => notifyComingSoon("Support chat")}
              className="text-label-lg text-promo-foreground hover:underline"
            >
              Support
            </button>
          </div>
          <div className="flex items-center gap-2">
            {order.canCancel && (
              <button
                type="button"
                disabled={cancelling}
                onClick={onCancel}
                className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-3 py-2 font-display text-title-sm whitespace-nowrap text-destructive transition-colors hover:bg-secondary disabled:opacity-60"
              >
                {cancelling ? "Cancelling…" : "Cancel order"}
              </button>
            )}
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-lg border border-pocket-border bg-background px-3.5 py-2 font-display text-title-sm whitespace-nowrap text-promo-foreground transition-colors hover:bg-promo"
            >
              Back to Discover
            </Link>
          </div>
        </div>
      </footer>
      <PrimaryNav variant="bar" activeId="gate-drop" activeIndicator />
      <CartSheet open={cartOpen} onOpenChange={setCartOpen} />
    </div>
  );
}
