import { cn } from "@/lib/utils";

import type { Coupon, CouponTone } from "../types";

const TONES: Record<
  CouponTone,
  { card: string; text: string; title: string; line: string; image: string }
> = {
  coins: {
    card: "border-pocket-border from-coin-card-from to-coin-card-to",
    text: "max-w-[68%]",
    title: "text-coin",
    line: "text-coin",
    image:
      "h-full w-16 object-cover object-right [mask-image:linear-gradient(to_left,black_60%,transparent_100%)] md:w-28",
  },
  delivery: {
    card: "border-delivery-card-to from-delivery-card-from to-delivery-card-to",
    text: "max-w-[60%]",
    title: "text-teal",
    line: "text-muted-foreground",
    image:
      "h-20 w-16 object-cover object-right-bottom [mask-image:linear-gradient(to_left,black_65%,transparent_100%)] md:h-full md:w-28",
  },
};

export function CouponCard({ coupon }: { coupon: Coupon }) {
  const tone = TONES[coupon.tone];
  return (
    <article
      className={cn(
        "relative flex min-h-[78px] flex-col justify-center overflow-hidden rounded-lg border bg-linear-to-br px-3 py-2.5 md:min-h-[96px] md:px-4",
        tone.card,
      )}
    >
      <div className={cn("relative z-10 flex flex-col gap-0.5", tone.text)}>
        <h3 className={cn("font-display text-title-sm leading-tight uppercase", tone.title)}>
          {coupon.title}
        </h3>
        {coupon.lines.map((line) => (
          <p key={line} className={cn("text-label-sm leading-tight", tone.line)}>
            {line}
          </p>
        ))}
      </div>
      <img
        src={coupon.imageUrl}
        alt={coupon.imageAlt}
        className={cn(
          "pointer-events-none absolute right-0 bottom-0 mix-blend-multiply",
          tone.image,
        )}
      />
    </article>
  );
}
