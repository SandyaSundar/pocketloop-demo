import type { ReactNode } from "react";

import { BrandPin } from "@/components/common/BrandPin";
import { cn } from "@/lib/utils";

export const SHOP_PAGE =
  "mx-auto flex min-h-screen w-full max-w-md flex-col bg-linear-to-b from-background via-pocket/60 to-pocket text-foreground";

export const SHOP_INPUT_BOX =
  "flex items-center rounded-xl border border-border bg-background px-3 py-2.5 transition-colors focus-within:border-primary focus-within:ring-1 focus-within:ring-primary";

export const SHOP_INPUT =
  "w-full border-0 bg-transparent p-0 text-[14px] text-foreground outline-hidden placeholder:text-outline";

/** Little storefront drawing used across the shopkeeper screens. */
export function StoreMark({ className }: { className?: string }) {
  return (
    <svg
      className={cn("text-primary", className)}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 9L5.5 4.5H18.5L20 9"
        className="fill-pocket-border"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M4 9C4 10.2 5 11.2 6.2 11.2C7.4 11.2 8.3 10.2 8.3 9C8.3 10.2 9.3 11.2 10.5 11.2C11.7 11.2 12 10.2 12 9C12 10.2 12.9 11.2 14.1 11.2C15.3 11.2 16 10.2 16 9C16 10.2 16.9 11.2 18.1 11.2C19.3 11.2 20 10.2 20 9"
        className="fill-pocket-border"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.5 11.2V19.5H18.5V11.2"
        className="fill-pocket"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect
        x="8"
        y="14.2"
        width="3.5"
        height="5.3"
        rx="0.5"
        className="fill-pocket-border"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <rect
        x="13.2"
        y="14"
        width="3"
        height="2.4"
        rx="0.4"
        className="fill-background"
        stroke="currentColor"
        strokeWidth="1.3"
      />
    </svg>
  );
}

export function StoreBadge({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border border-pocket-border/40 bg-promo",
        size === "lg" ? "h-16 w-16 shadow-xs" : "h-10 w-10",
      )}
    >
      <StoreMark className={size === "lg" ? "h-8 w-8" : "h-5 w-5"} />
    </span>
  );
}

/** Indian flag shown before the +91 prefix; the flag's own colours are fixed. */
function IndiaFlag() {
  return (
    <svg
      className="h-3.5 w-5 shrink-0 rounded-sm border border-border/50"
      viewBox="0 0 24 16"
      fill="none"
      aria-hidden="true"
    >
      <rect width="24" height="5.33" fill="#FF9933" />
      <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
      <rect y="10.67" width="24" height="5.33" fill="#138808" />
      <circle cx="12" cy="8" r="1.8" stroke="#1D4ED8" strokeWidth="0.6" />
      <circle cx="12" cy="8" r="0.4" fill="#1D4ED8" />
    </svg>
  );
}

export function MobilePrefix() {
  return (
    <>
      <IndiaFlag />
      <span className="ml-2 shrink-0 text-[14px] font-medium">+91</span>
      <span className="mx-2.5 h-5 w-px shrink-0 bg-border" aria-hidden="true" />
    </>
  );
}

export function SwiggyTag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <BrandPin className="h-4 w-4 rounded shadow-none [&>svg]:h-2.5 [&>svg]:w-2.5" />
      <span className="whitespace-nowrap">{children}</span>
    </span>
  );
}
