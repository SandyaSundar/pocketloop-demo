import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AskAiFab } from "@/components/common/AskAiFab";
import { BackButton } from "@/components/common/BackButton";
import { BrandPin } from "@/components/common/BrandPin";
import { MaterialIcon } from "@/components/common/MaterialIcon";
import { PrimaryNav } from "@/components/common/PrimaryNav";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ProfileButton } from "@/features/account/components/ProfileButton";
import { CartSheet } from "@/features/cart/CartSheet";
import { useCart } from "@/features/cart/cart-context";
import type { MenuDish } from "@/features/menu/types";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/utils";

import { POOL_MIN_MEMBERS, POOL_SEATS, formatCountdown, membersNeeded } from "../rules";
import type { PoolView } from "../types";

interface PoolScreenProps {
  /** The pool the student's order is in; null when they are not in one. */
  pool: PoolView | null;
  /** Dishes that can be pooled. */
  menu: MenuDish[];
  signedIn: boolean;
  /** True while an order is being placed or cancelled. */
  busy: boolean;
  /** Places a pooled order for one dish. */
  onStart: (dish: MenuDish) => void;
  /** Cancels the student's order in the pool. */
  onLeave: (orderId: string) => void;
}

export function PoolScreen({ pool, menu, signedIn, busy, onStart, onLeave }: PoolScreenProps) {
  const cart = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const dropPoint = pool?.dropPoint ?? "Your campus gate";
  const filled = pool?.members.length ?? 0;
  const needed = membersNeeded(filled);
  const open = pool?.state === "OPEN";
  const remaining = pool && now !== null ? pool.closesAt - now : 0;
  const you = pool?.members.find((member) => member.isYou);

  const invite = async () => {
    if (!pool) return;
    const url = `${window.location.origin}/pool`;
    const text = `Join my PocketLoop batch pool #${pool.code} at ${pool.dropPoint}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "PocketLoop pool", text, url });
      } else {
        await navigator.clipboard.writeText(`${text}: ${url}`);
        toast.success("Invite link copied");
      }
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("Couldn't share the invite. Try again.");
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-linear-to-b from-pocket to-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-pocket-border bg-background">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 px-2 py-2 sm:px-6 lg:max-w-6xl lg:px-8">
          <div className="flex min-w-0 items-center gap-1">
            <BackButton />
            <div className="flex min-w-0 flex-col gap-0.5">
              <Link to="/" className="flex items-center gap-1.5">
                <BrandPin className="h-6 w-6 rounded-sm" />
                <span className="truncate font-display text-label-lg">Swiggy × PocketLoop</span>
              </Link>
              <span className="inline-flex w-fit items-center gap-0.5 rounded-full border border-pocket-border bg-pocket px-2 py-0.5 text-label-sm whitespace-nowrap text-promo-foreground">
                <MaterialIcon name="location_on" className="text-[12px]" />
                {dropPoint}
              </span>
            </div>
          </div>
          <div className="hidden lg:block">
            <PrimaryNav variant="inline" activeId="pool" />
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                toast.dismiss();
                setCartOpen(true);
              }}
              className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-1 text-label-sm"
            >
              <MaterialIcon name="shopping_cart" className="text-[15px]" />
              Cart
              {cart.count > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground tabular-nums">
                  {cart.count}
                </span>
              )}
            </button>
            <ProfileButton />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-3 px-3 pt-3 pb-40 sm:px-6 lg:pb-28">
        {!pool ? (
          <section className="flex flex-col items-start gap-3 rounded-xl border border-border bg-background p-5 shadow-xs">
            <h1 className="font-display text-headline-lg-mobile text-balance">
              Start a 15-minute Batch Pool
            </h1>
            <p className="text-body-md text-pretty text-muted-foreground">
              Order with {POOL_MIN_MEMBERS} to {POOL_SEATS} students at your gate and split the
              delivery fee. If fewer than {POOL_MIN_MEMBERS} join in 15 minutes, your order is still
              delivered at the normal fee.
            </p>
            <div className="flex flex-wrap gap-2">
              {signedIn ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setChoosing(true)}
                  className="rounded-base bg-primary px-4 py-2 text-label-lg text-primary-foreground disabled:opacity-60"
                >
                  {busy ? "Placing your order…" : "Pick a dish to pool"}
                </button>
              ) : (
                <Link
                  to="/auth"
                  className="rounded-base bg-primary px-4 py-2 text-label-lg text-primary-foreground"
                >
                  Sign in to pool
                </Link>
              )}
              <Link to="/" className="rounded-base border border-border px-4 py-2 text-label-lg">
                Browse food
              </Link>
            </div>
            <p className="text-body-sm text-muted-foreground">
              You can also add dishes to your cart and switch on "Pool this order" at checkout.
            </p>
          </section>
        ) : (
          <>
            <section className="flex flex-col gap-1">
              <h1 className="font-display text-headline-lg-mobile text-balance">
                {open ? "Your Order is in the Pool!" : "Your pool has closed"}{" "}
                <MaterialIcon name="rocket_launch" className="text-[20px] text-primary" />
              </h1>
              <p className="text-body-sm text-muted-foreground">
                {open
                  ? `Pools need at least ${POOL_MIN_MEMBERS} students to split the delivery fee.`
                  : pool.state === "LOCKED" && filled >= POOL_MIN_MEMBERS
                    ? `Confirmed with ${filled} students. Your order is being prepared.`
                    : "Fewer than 3 students joined, so your order is delivered at the normal fee."}
              </p>
            </section>

            <section className="overflow-hidden rounded-xl border border-border bg-background shadow-xs">
              <div className="flex items-start justify-between gap-2 border-b border-border px-3 py-2.5">
                <div className="flex flex-col items-start gap-1">
                  <h2 className="font-display text-title-sm">Your order in this pool</h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-delivery-card-from px-2 py-0.5 text-label-sm text-rating">
                    <MaterialIcon name="check_circle" filled className="text-[12px]" />
                    {open ? "In Queue" : "Confirmed"}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 p-3">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <h3 className="font-display text-title-sm">{pool.myOrder.dishName}</h3>
                  <p className="text-body-sm text-muted-foreground">
                    • {pool.myOrder.restaurantName}
                  </p>
                  <p className="text-label-sm text-muted-foreground">
                    • Qty: {pool.myOrder.quantity}
                  </p>
                  <p className="text-label-sm text-muted-foreground">Drop: {pool.dropPoint}</p>
                  <p className="text-label-sm text-muted-foreground tabular-nums">
                    Delivery {formatRupees(pool.deliveryFee)} with a pool •{" "}
                    {formatRupees(pool.soloFee)} solo
                  </p>
                </div>
                <span className="shrink-0 font-display text-headline-sm tabular-nums">
                  {formatRupees(pool.myOrder.total)}
                </span>
              </div>
            </section>

            <section className="overflow-hidden rounded-xl border border-pocket-border bg-background shadow-xs">
              <div className="flex flex-col gap-3 bg-linear-to-r from-pocket to-pocket-border p-3 text-primary-deep">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <MaterialIcon name="timer" className="text-[20px]" />
                    </span>
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <h2 className="font-display text-title-md">Pool #{pool.code}</h2>
                      <span className="text-label-sm">
                        • {open ? "Batch Pooling Active" : "Pool window closed"}
                      </span>
                      <span className="text-label-sm">• {pool.dropPoint}</span>
                      <span className="text-label-sm">
                        • Min {POOL_MIN_MEMBERS} Members to Start
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-center rounded-lg border border-pocket-border bg-background/90 px-2.5 py-1.5">
                    <span className="text-label-sm whitespace-nowrap">Seats Filled:</span>
                    <span
                      data-testid="pool-seats"
                      className="font-display text-headline-sm text-promo-foreground tabular-nums"
                    >
                      {filled} / {POOL_SEATS}
                    </span>
                    <span className="my-0.5 flex gap-1" aria-hidden="true">
                      {Array.from({ length: POOL_SEATS }, (_, i) => (
                        <span
                          key={i}
                          className={cn(
                            "h-2 w-2 rounded-full",
                            i < filled ? "bg-primary" : "border border-outline",
                          )}
                        />
                      ))}
                    </span>
                    <span className="text-label-sm whitespace-nowrap">
                      Min {POOL_MIN_MEMBERS} to Start
                    </span>
                  </div>
                </div>
                {open && (
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-pocket-border bg-background px-3 py-1.5 font-display text-title-sm tabular-nums shadow-xs">
                    <MaterialIcon name="schedule" className="text-[15px]" />
                    Time Remaining: {formatCountdown(remaining)}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-2.5 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-title-sm">
                    Batch Pool Seats (Min {POOL_MIN_MEMBERS} to Start)
                  </h3>
                  {open && (
                    <span className="rounded-full border border-pocket-border bg-pocket px-2.5 py-0.5 text-label-sm text-promo-foreground">
                      {needed > 0
                        ? `Waiting for ${needed} more ${needed === 1 ? "member" : "members"}...`
                        : "Enough students to split the fee!"}
                    </span>
                  )}
                </div>

                {pool.members.map((member, index) => (
                  <div
                    key={`${member.name}-${index}`}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-xl border p-2.5",
                      member.isYou ? "border-pocket-border bg-pocket" : "border-border",
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-deep text-label-md font-bold text-primary-foreground">
                        {member.initials}
                      </span>
                      <div className="flex min-w-0 flex-col">
                        <span className="font-display text-title-sm">{member.name}</span>
                        <span className="truncate text-label-sm text-muted-foreground">
                          {member.dish}
                        </span>
                      </div>
                    </div>
                    {member.isYou ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-label-sm text-primary-foreground">
                        <MaterialIcon name="person" className="text-[12px]" />
                        You
                      </span>
                    ) : (
                      <span className="shrink-0 text-label-sm text-muted-foreground">
                        Seat {index + 1}
                      </span>
                    )}
                  </div>
                ))}

                {open &&
                  pool.openSeats.map((seat) => (
                    <div
                      key={seat.seat}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border p-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <img
                          src={seat.avatarUrl}
                          alt=""
                          loading="lazy"
                          className="h-9 w-9 shrink-0 rounded-full border border-border object-cover"
                        />
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className="text-label-lg">
                            Seat {seat.seat}: Open for Saveetha student!
                          </span>
                          <span className="text-label-sm text-muted-foreground">{seat.pitch}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={invite}
                        aria-label={`Invite a friend to seat ${seat.seat}`}
                        className="shrink-0 rounded-md border border-border px-2.5 py-1.5 text-label-sm whitespace-nowrap hover:bg-secondary"
                      >
                        + Invite Friend
                      </button>
                    </div>
                  ))}
              </div>
            </section>
          </>
        )}
      </main>

      <AskAiFab
        label={null}
        mascotClassName="h-24"
        className={pool ? "bottom-32 lg:bottom-20" : ""}
      />

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background">
        {pool && (
          <div className="mx-auto flex w-full max-w-3xl items-center gap-2 px-3 py-2">
            {open && you && (
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmExit(true)}
                className="inline-flex shrink-0 items-center gap-1 rounded-base border border-border px-3 py-2.5 font-display text-title-sm hover:bg-secondary disabled:opacity-60"
              >
                <MaterialIcon name="logout" className="text-[15px]" />
                Exit Pool
              </button>
            )}
            <Link
              to="/gate-drop"
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-base bg-primary px-3 py-2.5 font-display text-title-sm text-primary-foreground transition-opacity hover:opacity-95"
            >
              Track my order
              <MaterialIcon name="arrow_forward" className="text-[16px]" />
            </Link>
          </div>
        )}
      </div>
      {!pool && <PrimaryNav variant="bar" activeId="pool" activeIndicator />}

      <AlertDialog open={confirmExit} onOpenChange={setConfirmExit}>
        <AlertDialogContent className="max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Leave pool #{pool?.code}?</AlertDialogTitle>
            <AlertDialogDescription>
              Your order is cancelled and your seat opens up for another student.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Stay</AlertDialogCancel>
            <AlertDialogAction onClick={() => pool && onLeave(pool.orderId)}>
              Leave pool
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Sheet open={choosing} onOpenChange={setChoosing}>
        <SheetContent side="bottom" className="max-h-[80dvh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="font-display text-headline-sm">Pick a dish to pool</SheetTitle>
            <SheetDescription className="text-body-sm">
              Your order is placed in the pool for your gate. It is delivered once the pool closes.
            </SheetDescription>
          </SheetHeader>
          <ul className="mx-auto flex w-full max-w-lg flex-col gap-2 px-4 pb-4">
            {menu.map((option) => (
              <li key={option.id}>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    onStart(option);
                    setChoosing(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border p-2 text-left",
                    "border-border hover:border-primary disabled:opacity-60",
                  )}
                >
                  <img
                    src={option.imageUrl}
                    alt=""
                    loading="lazy"
                    className="h-12 w-12 shrink-0 rounded-lg object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-title-sm">{option.name}</span>
                    <span className="block truncate text-body-sm text-muted-foreground">
                      {option.restaurantName}
                    </span>
                  </span>
                  <span className="shrink-0 font-display text-title-sm tabular-nums">
                    {formatRupees(option.price)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </SheetContent>
      </Sheet>

      <CartSheet open={cartOpen} onOpenChange={setCartOpen} />
    </div>
  );
}
