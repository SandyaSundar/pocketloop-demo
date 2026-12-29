import { cn } from "@/lib/utils";

/** Gold rupee coin used for Swiggy Coins. */
export function CoinIcon({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border-2 border-coin-rim bg-coin-face font-display text-[8px] leading-none font-extrabold text-coin-ink",
        className,
      )}
    >
      ₹
    </span>
  );
}
