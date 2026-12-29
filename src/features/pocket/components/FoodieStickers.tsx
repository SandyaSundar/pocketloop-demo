import { MaterialIcon } from "@/components/common/MaterialIcon";
import { cn } from "@/lib/utils";

import type { FoodieSticker, StickerTone } from "../types";

const TONES: Record<StickerTone, { card: string; image: string }> = {
  orange: { card: "border-pocket-border bg-background", image: "border-pocket-border" },
  purple: { card: "border-pool/20 bg-pool-soft/60", image: "border-pool-soft" },
  teal: { card: "border-delivery-card-to bg-delivery-card-from", image: "border-delivery-card-to" },
};
const LOCKED = { card: "border-border bg-secondary", image: "border-border opacity-75" };

export function FoodieStickers({ stickers }: { stickers: FoodieSticker[] }) {
  const unlocked = stickers.filter((sticker) => sticker.unlocked).length;

  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-[16px] font-bold text-foreground">Your Foodie Stickers</h2>
        <span className="text-[12px] font-semibold text-muted-foreground tabular-nums">
          {unlocked}/{stickers.length} Unlocked
        </span>
      </div>

      <ul className="no-scrollbar -mx-3.5 flex items-stretch gap-2.5 overflow-x-auto px-3.5 pb-1 sm:mx-0 sm:px-0">
        {stickers.map((sticker) => {
          const tone = sticker.unlocked ? TONES[sticker.tone] : LOCKED;
          return (
            <li
              key={sticker.id}
              className={cn(
                "flex min-w-[100px] flex-1 flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center",
                sticker.unlocked && "shadow-xs",
                tone.card,
              )}
            >
              <img
                src={sticker.imageUrl}
                alt=""
                loading="lazy"
                className={cn("h-11 w-11 shrink-0 rounded-full border-2 object-cover", tone.image)}
              />
              <div>
                <p
                  className={cn(
                    "font-display text-[11.5px] leading-tight font-bold",
                    sticker.unlocked ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {sticker.name}
                </p>
                <p className="mt-0.5 text-[10px] leading-tight text-muted-foreground">
                  {sticker.unlocked ? "Unlocked" : "Locked"}
                </p>
                {sticker.unlocked ? (
                  <p className="text-[9.5px] leading-tight text-muted-foreground">
                    {sticker.detail}
                  </p>
                ) : (
                  <MaterialIcon
                    name="lock"
                    filled
                    className="mt-0.5 text-[12px] text-muted-foreground"
                  />
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
