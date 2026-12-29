import { MaterialIcon, type MaterialIconName } from "@/components/common/MaterialIcon";
import { cn } from "@/lib/utils";

import type { EarnPromo, PromoTone } from "../types";

const TONES: Record<
  PromoTone,
  { gradient: string; text: string; image: string; icon: MaterialIconName; iconClass: string }
> = {
  coins: {
    gradient: "from-pool via-pool to-coin",
    text: "max-w-[75%]",
    image: "object-right [mask-image:linear-gradient(to_left,black_55%,transparent_100%)]",
    icon: "stars",
    iconClass: "text-pool",
  },
  pool: {
    gradient: "from-teal via-teal to-primary",
    text: "max-w-[72%]",
    image: "object-right-bottom [mask-image:linear-gradient(to_left,black_60%,transparent_100%)]",
    icon: "check_circle",
    iconClass: "text-teal",
  },
};

export function EarnPromoCard({ promo }: { promo: EarnPromo }) {
  const tone = TONES[promo.tone];
  return (
    <article className="relative min-h-[104px] text-primary-foreground">
      <div
        className={cn(
          "relative flex h-full flex-col justify-start overflow-hidden rounded-xl bg-linear-to-br px-3 pt-2.5 pb-5 shadow-xs md:px-4",
          tone.gradient,
        )}
      >
        <div className={cn("relative z-10 flex flex-col gap-1", tone.text)}>
          <h3 className="font-display text-label-lg leading-tight uppercase">{promo.title}</h3>
          <p className="text-label-sm leading-tight text-primary-foreground/90">
            {promo.description}
          </p>
        </div>
        <img
          src={promo.imageUrl}
          alt={promo.imageAlt}
          className={cn(
            "pointer-events-none absolute right-0 bottom-0 h-20 w-16 object-cover opacity-90 mix-blend-screen md:h-full md:w-28",
            tone.image,
          )}
        />
      </div>
      <div className="absolute -bottom-2.5 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5 whitespace-nowrap text-foreground shadow-xs">
        <MaterialIcon name={tone.icon} className={cn("text-[12px]", tone.iconClass)} />
        <span className="text-label-sm">{promo.badge}</span>
      </div>
    </article>
  );
}
