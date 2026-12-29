import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { BackButton } from "@/components/common/BackButton";
import { CoinIcon } from "@/components/common/CoinIcon";
import { MaterialIcon, type MaterialIconName } from "@/components/common/MaterialIcon";
import { Switch } from "@/components/ui/switch";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/utils";

import {
  MIN_BILL_FOR_COINS,
  coinsAllowedOn,
  coinsApplied,
  equalShare,
  summariseCrew,
} from "../rules";
import type { CrewMember, SplitBill } from "../types";

interface SplitPayScreenProps {
  bill: SplitBill;
  /** The student's Loop Coin balance. */
  coins: number;
  signedIn: boolean;
  /** True once the student's share has been recorded. */
  paid: boolean;
  paying: boolean;
  onPay: (share: number, coins: number) => void;
}

export function SplitPayScreen({
  bill: source,
  coins,
  signedIn,
  paid,
  paying,
  onPay,
}: SplitPayScreenProps) {
  const navigate = useNavigate();
  const [useCoins, setUseCoins] = useState(true);
  const [coinDay, setCoinDay] = useState(false);
  useEffect(() => setCoinDay(coinsAllowedOn(new Date())), []);

  const bill = {
    ...source,
    members: source.members.map((m) => (m.isYou ? { ...m, coins, paid } : m)),
  };
  const people = bill.members.length;
  const share = equalShare(bill.total, people);
  const available = coins;
  const coinsOk = coinDay && bill.total >= MIN_BILL_FOR_COINS;
  const usable = coinsOk ? coinsApplied(available, bill.coinLimit, share) : 0;
  const applied = useCoins ? usable : 0;
  const due = share - applied;
  const summary = summariseCrew(bill.members, share, bill.coinLimit, useCoins && coinsOk);

  const pay = () => {
    if (paid || paying) return;
    if (!signedIn) {
      toast("Sign in to pay your share");
      void navigate({ to: "/auth" });
      return;
    }
    onPay(share, applied);
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-secondary text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <div className="mx-auto flex w-full max-w-lg items-center justify-between gap-1.5 px-2.5 py-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <BackButton
              onFallback={() =>
                void navigate({
                  to: "/dineout/$restaurantId",
                  params: { restaurantId: bill.restaurantId },
                })
              }
            />
            <div className="min-w-0">
              <h1 className="truncate font-display text-title-md">Crew Split &amp; Pay</h1>
              <p className="truncate text-[10px] text-muted-foreground">
                {bill.squadName} • {bill.passCode}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1 text-[9.5px] font-semibold whitespace-nowrap">
            <span className="rounded-full border border-dineout/20 bg-pool-soft px-1.5 py-0.5">
              Pass: {bill.passCode}
            </span>
            <span className="inline-flex items-center gap-0.5 rounded-full border border-dineout/20 bg-pool-soft px-1.5 py-0.5">
              <MaterialIcon name="groups" filled className="text-[12px] text-dineout" />
              {people} Guests
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-3 px-3 pt-3 pb-24">
        <section className="flex flex-col gap-2.5 rounded-xl bg-linear-to-br from-dineout to-dineout-bright p-3.5 text-primary-foreground shadow-md">
          <div>
            <h2 className="font-display text-headline-sm">{bill.restaurantName}</h2>
            <p className="text-[11.5px] opacity-85">
              {bill.when} • {people} Guests • {bill.areaLabel}
            </p>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-xl border border-primary-foreground/20 bg-background/10 px-3 py-2.5">
            <div>
              <p className="text-[10.5px] opacity-80">Total Dineout Bill</p>
              <p className="font-display text-[20px] font-extrabold tabular-nums">
                {formatRupees(bill.total)}
              </p>
            </div>
            <span className="rounded-lg bg-background px-2.5 py-1.5 text-[11.5px] font-semibold whitespace-nowrap text-foreground">
              Split Equally • {people} People
            </span>
          </div>
        </section>

        <section className="flex flex-col gap-2.5 rounded-xl border border-border bg-background p-3.5 shadow-xs">
          <div>
            <h2 className="font-display text-title-md">Your Individual Share</h2>
            <p className="mt-1 font-display text-[24px] leading-tight font-extrabold tabular-nums">
              {formatRupees(share)}
            </p>
            <p className="text-[11.5px] text-muted-foreground">Your 1/{people} Share</p>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl border border-pocket-border bg-coin-card-from px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <CoinIcon className="h-6 w-6 text-[12px]" />
              <div className="min-w-0">
                <p className="font-display text-label-lg">
                  Use Your Coins ({available} Coins available)
                </p>
                <p className="text-[11px] text-muted-foreground tabular-nums">
                  {usable === 0
                    ? bill.coinLimit === 0
                      ? "This restaurant doesn't accept coins"
                      : !coinDay
                        ? "Coins can be used on Saturdays and Sundays"
                        : "No coins to use yet"
                    : `${applied ? "-" : ""}${formatRupees(applied)} applied (1 Coin = ₹1)`}
                </p>
              </div>
            </div>
            <Switch
              aria-label="Use Your Coins"
              checked={useCoins && usable > 0}
              disabled={usable === 0}
              onCheckedChange={setUseCoins}
              className="data-[state=checked]:bg-dineout"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-body-md font-medium">Final Amount to Pay:</span>
            <span data-testid="final-amount" className="font-display text-headline-sm tabular-nums">
              {formatRupees(due)}
            </span>
          </div>

          <button
            type="button"
            onClick={pay}
            className="flex items-center rounded-xl bg-linear-to-r from-dineout to-dineout-bright px-3.5 py-2.5 text-primary-foreground shadow-md"
          >
            <MaterialIcon name="credit_card" filled className="shrink-0 text-[20px]" />
            <span className="flex flex-1 flex-col items-center pr-5 tabular-nums">
              <span className="font-display text-title-sm">
                {paid
                  ? "Your share is paid"
                  : paying
                    ? "Recording your share…"
                    : `Pay My Share • ${formatRupees(due)}`}
              </span>
              <span className="inline-flex items-center gap-1 text-[10.5px]">
                <MaterialIcon name="account_balance_wallet" className="text-[12px]" />
                {usable === 0
                  ? "Dineout Pay"
                  : useCoins
                    ? `Save ${formatRupees(usable)} with Coins`
                    : `Toggle Coins to save ${formatRupees(usable)}`}
              </span>
            </span>
          </button>
        </section>

        <section className="flex flex-col gap-2.5 rounded-xl border border-border bg-background p-3 shadow-xs">
          <div className="flex flex-col gap-1.5">
            <h2 className="font-display text-title-md">
              Crew Status • {summary.paidCount} of {people} Paid
            </h2>
            <div className="flex items-center gap-2.5">
              <div
                role="progressbar"
                aria-label="Crew payment progress"
                aria-valuenow={summary.paidPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 flex-1 overflow-hidden rounded-full bg-pool-soft"
              >
                <div
                  className="h-full rounded-full bg-linear-to-r from-dineout to-dineout-bright"
                  style={{ width: `${summary.paidPercent}%` }}
                />
              </div>
              <span className="text-[11px] font-semibold text-muted-foreground tabular-nums">
                {summary.paidPercent}%
              </span>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">Total Crew Coins Pooled:</p>
              <p className="font-display text-label-lg tabular-nums">
                {summary.coinsPooled} Coins Used • {formatRupees(summary.coinsPooled)} Squad Savings
              </p>
            </div>
          </div>
          <ul className="divide-y divide-border">
            {bill.members.map((member) => (
              <CrewRow
                key={member.id}
                member={member}
                share={share}
                coins={member.isYou ? applied : coinsApplied(member.coins, bill.coinLimit, share)}
                onPay={pay}
              />
            ))}
          </ul>
        </section>
      </main>

      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background">
        <dl className="mx-auto flex w-full max-w-lg items-center justify-between divide-x divide-border px-2 py-2">
          <Total icon="receipt" label="Total Bill" value={formatRupees(bill.total)} />
          <Total icon="person" label="Your Share" value={formatRupees(share)} />
          <Total label="Coins Available" value={`${available} Coins`} />
          <Total label="Coins Used" value={`${applied} Coins`} />
        </dl>
      </footer>
    </div>
  );
}

function CrewRow({
  member,
  share,
  coins,
  onPay,
}: {
  member: CrewMember;
  share: number;
  coins: number;
  onPay: () => void;
}) {
  const amount = formatRupees(share - coins);
  const note = member.isHost ? " (Host)" : member.isYou ? " (You)" : "";
  return (
    <li className="flex items-center justify-between gap-1.5 py-2">
      <div className="flex min-w-0 items-center gap-2">
        <img
          src={member.avatarUrl}
          alt=""
          className="h-8 w-8 shrink-0 rounded-full border border-border object-cover"
        />
        <div className="min-w-0">
          <p className="font-display text-title-sm">
            {member.name}
            {note}
          </p>
          <p className="text-[10px] leading-tight text-muted-foreground tabular-nums">
            Share: {formatRupees(share)} • {member.paid ? "Used" : "Applied"} {coins} Coins •{" "}
            {member.paid ? "Paid" : "Due"} {amount}
          </p>
        </div>
      </div>
      {member.paid ? (
        <Status icon="check" className="border-veg/30 text-veg">
          Paid
        </Status>
      ) : member.isYou ? (
        <button
          type="button"
          onClick={onPay}
          className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-dineout/25 bg-pool-soft px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap text-dineout"
        >
          Pay Now
          <MaterialIcon name="arrow_forward" className="text-[11px]" />
        </button>
      ) : (
        <Status icon="hourglass_empty" className="border-pocket-border bg-pocket text-coin">
          Waiting
        </Status>
      )}
    </li>
  );
}

function Status({
  icon,
  className,
  children,
}: {
  icon: MaterialIconName;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-0.5 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap",
        className,
      )}
    >
      {children}
      <MaterialIcon name={icon} className="text-[12px]" />
    </span>
  );
}

function Total({ icon, label, value }: { icon?: MaterialIconName; label: string; value: string }) {
  return (
    <div className="flex items-center gap-1.5 px-1.5 first:pl-0 last:pr-0">
      {icon ? (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-pool-soft">
          <MaterialIcon name={icon} filled className="text-[15px] text-dineout" />
        </span>
      ) : (
        <CoinIcon className="h-5 w-5 text-[10px]" />
      )}
      <div>
        <dt className="text-[9px] whitespace-nowrap text-muted-foreground">{label}</dt>
        <dd className="font-display text-[11px] font-bold whitespace-nowrap tabular-nums">
          {value}
        </dd>
      </div>
    </div>
  );
}
