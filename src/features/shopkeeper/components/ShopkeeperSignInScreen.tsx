import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { MaterialIcon } from "@/components/common/MaterialIcon";
import { useAuth } from "@/features/account/auth-context";
import { continueAsDemo } from "@/features/account/google-auth";

import { myPodQueryOptions, shopkeeperRepository } from "../data/shopkeeper.repository";
import { shopLoginId } from "../rules";
import { SHOP_INPUT, SHOP_INPUT_BOX, SHOP_PAGE, StoreBadge, SwiggyTag } from "./ShopkeeperParts";

export function ShopkeeperSignInScreen() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, ready } = useAuth();
  const pod = useQuery({ ...myPodQueryOptions(user?.id ?? ""), enabled: user !== null });
  const [value, setValue] = useState("");
  const linked = typeof pod.data === "string";

  // Already linked to a shop: go straight to the orders.
  useEffect(() => {
    if (linked) void navigate({ to: "/shopkeeper/orders", replace: true });
  }, [linked, navigate]);

  const claim = useMutation({
    mutationFn: (code: string) => shopkeeperRepository.claimShop(code),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["shopkeeper"] });
      void navigate({ to: "/shopkeeper/orders" });
    },
    onError: (error) => toast.error(error.message),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const code = shopLoginId(value);
    if (!code) {
      toast.error("Enter your Partner ID.");
      return;
    }
    claim.mutate(code);
  };

  return (
    <div className={`${SHOP_PAGE} justify-between px-4 pt-10 pb-6`}>
      <main className="flex flex-col">
        <header className="flex flex-col items-center text-center">
          <StoreBadge size="lg" />
          <h1 className="mt-3.5 font-display text-[26px] leading-tight font-extrabold tracking-tight">
            PocketLoop Partner
          </h1>
          <SwiggyTag className="mt-2 rounded-full border border-pocket-border/50 bg-promo px-3 py-1 text-[11.5px] font-semibold text-promo-foreground">
            Swiggy Shelf Network
          </SwiggyTag>
          <p className="mt-2.5 text-[13.5px] text-muted-foreground">
            Turn your shelves into an Instamart hub
          </p>
        </header>

        <section className="mt-6 rounded-2xl border border-border/80 bg-background p-5 shadow-md">
          <h2 className="font-display text-[19px] leading-snug font-bold">Sign in to your store</h2>
          {!user ? (
            <>
              <p className="mt-1.5 text-[13px] leading-snug text-muted-foreground">
                Sign in with your account first, then enter the Partner ID you received when your
                shop was approved.
              </p>
              <button
                type="button"
                onClick={() => void continueAsDemo()}
                disabled={!ready}
                className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary py-3.5 font-display text-[15px] font-bold text-primary-foreground shadow-sm transition-colors hover:bg-promo-foreground disabled:opacity-60"
              >
                Continue as demo
                <MaterialIcon name="arrow_forward" className="text-[18px]" />
              </button>
            </>
          ) : (
            <>
              <p className="mt-1.5 text-[13px] leading-snug text-muted-foreground">
                Enter the Partner ID you received when your shop was approved to open your store on
                this account.
              </p>
              <form onSubmit={submit} noValidate className="mt-5">
                <label
                  htmlFor="shop-login"
                  className="mb-2 block font-display text-[12.5px] font-bold"
                >
                  Partner ID
                </label>
                <div className={SHOP_INPUT_BOX}>
                  <input
                    id="shop-login"
                    type="text"
                    autoComplete="off"
                    maxLength={40}
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                    placeholder="#PL-204"
                    className={`${SHOP_INPUT} tabular-nums`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={claim.isPending || pod.isPending}
                  className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary py-3.5 font-display text-[15px] font-bold text-primary-foreground shadow-sm transition-colors hover:bg-promo-foreground disabled:opacity-60"
                >
                  {claim.isPending ? "Opening your store…" : "Open My Store"}
                  <MaterialIcon name="arrow_forward" className="text-[18px]" />
                </button>
              </form>
            </>
          )}
        </section>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-border/80" />
          <span className="text-[11.5px] font-semibold tracking-wider whitespace-nowrap text-muted-foreground uppercase">
            New shopkeeper?
          </span>
          <div className="h-px flex-1 bg-border/80" />
        </div>

        <section className="flex items-center justify-between gap-2.5 rounded-2xl border border-border/80 bg-background p-3.5 shadow-sm">
          <StoreBadge />
          <div className="min-w-0 flex-1">
            <p className="font-display text-[12.5px] leading-tight font-bold">
              Want to join as a PocketLoop Partner?
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
              Start earning handling fees from your shelf space
            </p>
          </div>
          <Link
            to="/shopkeeper/apply"
            className="inline-flex shrink-0 items-center gap-0.5 font-display text-[12.5px] font-semibold whitespace-nowrap text-primary transition-colors hover:text-promo-foreground"
          >
            Apply Now
            <MaterialIcon name="arrow_forward" className="text-[15px]" />
          </Link>
        </section>
      </main>

      <footer className="mt-8 flex flex-col items-center gap-2.5 text-center">
        <Link to="/instamart" className="text-[11.5px] text-muted-foreground hover:underline">
          Back to Instamart
        </Link>
        <SwiggyTag className="rounded-lg border border-border/80 bg-background px-2.5 py-1 text-[11.5px] font-medium text-muted-foreground shadow-xs">
          Powered by Swiggy Instamart
        </SwiggyTag>
      </footer>
    </div>
  );
}
