import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import hero from "@/assets/auth/auth-hero.webp.asset.json";
import student1 from "@/assets/auth/student-1.webp.asset.json";
import student2 from "@/assets/auth/student-2.webp.asset.json";
import student3 from "@/assets/auth/student-3.webp.asset.json";
import { MaterialIcon, type MaterialIconName } from "@/components/common/MaterialIcon";

import { useAuth } from "../auth-context";
import { continueAsDemo } from "../google-auth";
import { profileQueryOptions } from "../data/profile.repository";
import { AccountBrand } from "./AccountBrand";

const FEATURES: { icon: MaterialIconName; title: string; text: string }[] = [
  {
    icon: "bolt",
    title: "15-Min Gate Drop Pools",
    text: "Split fees with dormmates at Main Gate or Hostel Block. Instant matching!",
  },
  {
    icon: "redeem",
    title: "Pool & Win Campus Rewards",
    text: "Earn Swiggy coins, free delivery, and unlock exclusive campus discounts with every joint order.",
  },
];

export function AuthScreen({
  failed = false,
  failedReason,
}: {
  /** True when a sign-in attempt just came back unsuccessful. */
  failed?: boolean;
  failedReason?: string | undefined;
}) {
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Already signed in: finish the profile first, then go to the app.
  useEffect(() => {
    if (!ready || !user) return;
    let cancelled = false;
    queryClient
      .fetchQuery(profileQueryOptions(user.id))
      .catch(() => null)
      .then((profile) => {
        if (cancelled) return;
        void navigate({ to: profile?.setupCompleted ? "/" : "/personalize", replace: true });
      });
    return () => {
      cancelled = true;
    };
  }, [ready, user, navigate, queryClient]);

  return (
    <div className="relative flex min-h-screen flex-col bg-linear-to-br from-pocket via-promo to-coin-card-from text-foreground">
      <header className="sticky top-0 z-30 w-full border-b border-pocket-border/70 bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-md items-center justify-between gap-2 px-3 py-2.5 lg:max-w-5xl">
          <AccountBrand />
          <Link
            to="/"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-background px-2 py-1 text-[11px] font-semibold whitespace-nowrap shadow-xs hover:bg-secondary"
          >
            <MaterialIcon name="arrow_back" className="text-[13px]" />
            Discover
          </Link>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-md flex-1 gap-3.5 px-3.5 py-3.5 lg:max-w-5xl lg:grid-cols-2 lg:items-start lg:gap-10 lg:py-10">
        <div className="flex flex-col gap-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-pocket-border bg-promo px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-promo-foreground">
              <MaterialIcon
                name="local_fire_department"
                filled
                className="text-[12px] text-primary"
              />
              Campus Exclusive
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-pocket-border bg-background/95 px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap tabular-nums shadow-xs">
              <MaterialIcon name="emoji_events" filled className="text-[12px] text-star" />
              14,200+ Pooling Live
            </span>
          </div>

          <section className="flex flex-col gap-2.5">
            <span className="inline-flex w-fit items-center gap-1 rounded-full bg-linear-to-r from-primary to-star px-3 py-1 text-[11px] font-bold text-primary-foreground shadow-xs">
              <MaterialIcon name="emoji_events" filled className="text-[12px] text-coin-card-to" />
              Campus Student Access • #1 College Food Pooling Network
            </span>
            <h1 className="font-display text-[27px] leading-tight font-extrabold tracking-tight lg:text-[40px]">
              One campus login.
              <br />
              Pool together,
              <br />
              <span className="text-primary">win together.</span>
            </h1>
            <p className="text-[13px] leading-relaxed text-foreground/80 lg:text-body-md">
              Sign in with your college email to link Swiggy Food &amp; Dineout, unlock instant
              hostel gate drop pooling, and win weekly campus rewards &amp; cashback!
            </p>
          </section>

          <img
            src={hero.url}
            alt="Students celebrating campus food pooling with a Swiggy delivery rider"
            fetchPriority="high"
            className="-mb-8 h-auto w-full rounded-2xl object-contain mix-blend-multiply mask-[radial-gradient(ellipse_at_center,black_68%,transparent_100%)] lg:mb-0"
          />
        </div>

        <div className="relative z-10 flex flex-col gap-3.5">
          <section className="relative w-full overflow-hidden rounded-2xl border border-pocket-border bg-background p-4 shadow-lg">
            <div
              aria-hidden="true"
              className="absolute top-4 -right-10 w-36 rotate-45 bg-linear-to-r from-coin-card-to via-star to-coin py-0.5 text-center font-display text-[11px] font-extrabold tracking-wide shadow-xs select-none"
            >
              Win Perks
            </div>

            <div className="flex flex-col gap-1.5 pr-10">
              <span className="inline-flex items-center gap-1 self-start rounded-full border border-pocket-border bg-coin-card-from px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-coin uppercase">
                <MaterialIcon name="celebration" filled className="text-[12px]" />
                Unlock campus perks
              </span>
              <h2 className="mt-0.5 font-display text-[19px] leading-tight font-extrabold">
                Welcome to PocketLoop
              </h2>
              <p className="text-body-sm text-muted-foreground">
                Sign in or create an account with your campus email to join the winning pool.
              </p>
            </div>

            {failed && (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-destructive/30 bg-destructive/5 px-2.5 py-2 text-[12px] text-destructive"
              >
                Sign-in did not complete. {failedReason ?? "Please try again."}
              </p>
            )}

            <div className="mt-3.5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => void continueAsDemo()}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-linear-to-r from-primary to-star px-4 py-2.5 font-display text-[13.5px] font-bold text-primary-foreground shadow-md transition-opacity hover:opacity-95"
              >
                Continue as demo
                <MaterialIcon name="arrow_forward" className="text-[17px]" />
              </button>
              <p className="text-center text-[11px] leading-snug text-muted-foreground">
                No sign-up needed. You get your own private demo account.
              </p>
              <p className="flex items-center justify-center gap-1 pt-0.5 text-center text-[11px] text-muted-foreground">
                <MaterialIcon name="lock" filled className="text-[13px]" />
                Student Access • Trusted by 15,000+ college students
              </p>
            </div>
          </section>

          <section className="flex flex-col gap-2.5 pb-2">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="flex items-start gap-3 rounded-2xl border border-pocket-border/80 bg-background/90 px-3.5 py-3 shadow-xs"
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-promo">
                  <MaterialIcon
                    name={feature.icon}
                    filled
                    className="text-[17px] text-promo-foreground"
                  />
                </span>
                <div>
                  <h3 className="font-display text-[13.5px] leading-snug font-bold">
                    {feature.title}
                  </h3>
                  <p className="mt-0.5 text-[11.5px] leading-snug text-muted-foreground">
                    {feature.text}
                  </p>
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-pocket-border/80 bg-background/90 px-3.5 py-2.5 shadow-xs">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex shrink-0 -space-x-2">
                  {[student1, student2, student3].map((student) => (
                    <img
                      key={student.url}
                      src={student.url}
                      alt=""
                      loading="lazy"
                      className="h-7 w-7 rounded-full object-cover ring-2 ring-background"
                    />
                  ))}
                </div>
                <div className="min-w-0">
                  <p className="font-display text-[12px] leading-tight font-bold">
                    Saveetha University Live:
                  </p>
                  <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground tabular-nums">
                    84 active pools right now • ₹42,500+ saved today!
                  </p>
                </div>
              </div>
              <MaterialIcon name="emoji_events" filled className="shrink-0 text-[22px] text-coin" />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
