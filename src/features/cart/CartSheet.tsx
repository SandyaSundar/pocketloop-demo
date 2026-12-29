import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { MaterialIcon } from "@/components/common/MaterialIcon";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/features/account/auth-context";
import {
  catalogRepository,
  couponsQueryOptions,
  venuesQueryOptions,
} from "@/features/catalog/data/catalog.repository";
import { ordersRepository } from "@/features/orders/data/orders.repository";
import { formatRupees } from "@/lib/format";

import { useCart } from "./cart-context";
import { campusDay, couponDiscount, type CouponRule } from "./coupons";

interface CartSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PLATFORM_FEE = 5;

export function CartSheet({ open, onOpenChange }: CartSheetProps) {
  const { items, total, add, decrement, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [pooled, setPooled] = useState(false);
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState<string | null>(null);

  const isFood = items.length > 0 && items.every((item) => item.kind === "food");
  const isEssentials = items.length > 0 && items.every((item) => item.kind === "essentials");
  const venueIds = [...new Set(items.flatMap((item) => item.venueId ?? []))];
  const venueId = venueIds.length === 1 ? (venueIds[0] ?? null) : null;

  const { data: venues } = useQuery({ ...venuesQueryOptions(), enabled: open && isFood });
  const { data: tiers } = useQuery({
    queryKey: ["catalog", "fee-tiers"],
    queryFn: catalogRepository.getFeeTiers,
    staleTime: 300_000,
    enabled: open && isFood,
  });
  const { data: coupons } = useQuery({ ...couponsQueryOptions(), enabled: open && isFood });

  const venue = venues?.find((candidate) => candidate.id === venueId);
  const tier = tiers?.find((candidate) => candidate.id === venue?.fee_tier_id);
  const canPool = venue?.is_pool_eligible ?? true;
  const isPooled = isFood && pooled && canPool;

  const rules: CouponRule[] = (coupons ?? []).map((coupon) => ({
    code: coupon.code,
    title: coupon.title,
    discountType: coupon.discount_type,
    discountValue: coupon.discount_value,
    minOrder: coupon.min_order,
    maxDiscount: coupon.max_discount,
    venueIds: coupon.venue_ids,
    validDays: coupon.valid_days,
    isPoolOnly: coupon.is_pool_only,
  }));
  const context = { subtotal: total, venueId, pooled: isPooled, day: campusDay(new Date()) };
  const appliedRule = isFood ? rules.find((rule) => rule.code === applied) : undefined;
  const appliedResult = appliedRule ? couponDiscount(appliedRule, context) : null;
  const discount = appliedResult?.ok ? appliedResult.discount : 0;
  const usable = rules.filter((rule) => couponDiscount(rule, context).ok);

  const deliveryFee = isFood && tier ? (isPooled ? tier.pool3 : tier.solo_fee) : 0;
  const fees = isFood ? deliveryFee + PLATFORM_FEE : 0;
  const payable = total - discount + fees;

  let problem: string | null = null;
  if (items.length > 0 && !isFood && !isEssentials) {
    problem = "Order food and essentials separately. Remove one kind to continue.";
  } else if (isFood && venueIds.length > 1) {
    problem = "One order can only have dishes from one restaurant.";
  }

  const applyCode = (raw: string) => {
    const wanted = raw.trim().toUpperCase();
    if (!wanted) return;
    const rule = rules.find((candidate) => candidate.code === wanted);
    if (!rule) {
      toast.error("That coupon code does not exist.");
      return;
    }
    const result = couponDiscount(rule, context);
    if (!result.ok) {
      toast.error(result.problem);
      return;
    }
    setApplied(rule.code);
    setCode("");
    toast.success(`${rule.code} applied • ${formatRupees(result.discount)} off`);
  };

  const checkout = useMutation({
    mutationFn: () =>
      ordersRepository.placeOrder({
        items: items.map((item) => ({ id: item.id, qty: item.quantity })),
        pool: isPooled,
        coupon: appliedResult?.ok ? applied : null,
      }),
    onSuccess: async (order) => {
      clear();
      setApplied(null);
      setPooled(false);
      onOpenChange(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
        queryClient.invalidateQueries({ queryKey: ["pocket"] }),
        queryClient.invalidateQueries({ queryKey: ["instamart"] }),
      ]);
      toast.success(`Order #${order.code} placed`);
      void navigate({ to: "/gate-drop" });
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 sm:max-w-sm">
        <SheetHeader>
          <SheetTitle className="font-display text-headline-sm">Your cart</SheetTitle>
          <SheetDescription className="text-body-sm">
            Delivered to your campus gate drop point.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4">
          {items.length === 0 ? (
            <p className="py-10 text-center text-body-md text-muted-foreground">
              Your cart is empty. Add something from a restaurant menu.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-title-sm text-foreground">
                      {item.name}
                    </p>
                    <p className="truncate text-body-sm text-muted-foreground">
                      {item.restaurantName} • {formatRupees(item.price)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 rounded-base border border-border">
                    <button
                      type="button"
                      aria-label={`Remove one ${item.name}`}
                      onClick={() => decrement(item.id)}
                      className="inline-flex h-8 w-8 items-center justify-center text-primary"
                    >
                      <MaterialIcon name="remove" className="text-[18px]" />
                    </button>
                    <span className="w-5 text-center text-label-lg tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Add one more ${item.name}`}
                      onClick={() => add(item)}
                      className="inline-flex h-8 w-8 items-center justify-center text-primary"
                    >
                      <MaterialIcon name="add" className="text-[18px]" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {isFood && !problem && (
            <div className="flex flex-col gap-3 border-t border-border py-3">
              <label className="flex items-center justify-between gap-3 rounded-xl border border-pocket-border bg-pocket px-3 py-2.5">
                <span className="min-w-0">
                  <span className="block font-display text-title-sm">Pool this order</span>
                  <span className="block text-body-sm text-muted-foreground">
                    {canPool
                      ? "Wait up to 15 minutes for 3 to 6 students at your gate and split the delivery fee."
                      : "This restaurant does not take pool orders."}
                  </span>
                </span>
                <Switch
                  aria-label="Pool this order"
                  checked={isPooled}
                  disabled={!canPool}
                  onCheckedChange={setPooled}
                />
              </label>

              <div className="flex flex-col gap-2">
                <span className="font-display text-title-sm">Coupon</span>
                {applied && appliedResult?.ok ? (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-veg/30 bg-veg/5 px-3 py-2">
                    <span className="text-label-lg text-veg">
                      {applied} applied • {formatRupees(discount)} off
                    </span>
                    <button
                      type="button"
                      onClick={() => setApplied(null)}
                      className="text-label-sm text-muted-foreground underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form
                    className="flex gap-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      applyCode(code);
                    }}
                  >
                    <input
                      aria-label="Coupon code"
                      value={code}
                      onChange={(event) => setCode(event.target.value)}
                      placeholder="Enter coupon code"
                      maxLength={20}
                      className="min-w-0 flex-1 rounded-base border border-border bg-background px-3 py-2 text-body-sm uppercase outline-hidden focus:border-primary"
                    />
                    <button
                      type="submit"
                      className="rounded-base border border-primary px-3 py-2 text-label-lg text-promo-foreground"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {applied && appliedResult && !appliedResult.ok && (
                  <p role="alert" className="text-body-sm text-destructive">
                    {applied}: {appliedResult.problem}
                  </p>
                )}
                {!applied && usable.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {usable.map((rule) => (
                      <button
                        key={rule.code}
                        type="button"
                        onClick={() => applyCode(rule.code)}
                        title={rule.title}
                        className="rounded-full border border-pocket-border bg-promo px-2.5 py-1 text-label-sm text-promo-foreground"
                      >
                        {rule.code}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="flex flex-col gap-2 border-t border-border p-4">
            <dl className="flex flex-col gap-1 text-body-sm tabular-nums">
              <div className="flex items-center justify-between">
                <dt>Item total</dt>
                <dd>{formatRupees(total)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between text-veg">
                  <dt>Coupon {applied}</dt>
                  <dd>-{formatRupees(discount)}</dd>
                </div>
              )}
              {isFood && (
                <>
                  <div className="flex items-center justify-between">
                    <dt>{isPooled ? "Delivery (pool of 3; less with more)" : "Delivery fee"}</dt>
                    <dd>{tier ? formatRupees(deliveryFee) : "…"}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt>Platform fee</dt>
                    <dd>{formatRupees(PLATFORM_FEE)}</dd>
                  </div>
                </>
              )}
              <div className="flex items-center justify-between font-display text-title-md">
                <dt>To pay</dt>
                <dd data-testid="cart-to-pay">{formatRupees(payable)}</dd>
              </div>
            </dl>
            {isPooled && tier && (
              <p className="text-body-sm text-muted-foreground">
                If fewer than 3 students join, delivery goes back to {formatRupees(tier.solo_fee)}.
              </p>
            )}
            {problem && (
              <p role="alert" className="text-body-sm text-destructive">
                {problem}
              </p>
            )}
            {user ? (
              <button
                type="button"
                disabled={problem !== null || checkout.isPending}
                onClick={() => checkout.mutate()}
                className="rounded-base bg-primary px-3 py-2.5 text-label-lg text-primary-foreground disabled:opacity-60"
              >
                {checkout.isPending
                  ? "Placing order…"
                  : `${isPooled ? "Place pooled order" : "Place order"} • ${formatRupees(payable)}`}
              </button>
            ) : (
              <Link
                to="/auth"
                className="rounded-base bg-primary px-3 py-2.5 text-center text-label-lg text-primary-foreground"
              >
                Sign in to place your order
              </Link>
            )}
            <p className="text-center text-label-sm text-muted-foreground">
              No online payment is taken yet. Your order is recorded and tracked.
            </p>
            <button
              type="button"
              onClick={clear}
              className="text-label-lg text-muted-foreground hover:text-foreground"
            >
              Clear cart
            </button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
