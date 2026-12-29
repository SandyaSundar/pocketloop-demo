import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// The design system's named type sizes (see @theme in src/styles.css). Without this,
// tailwind-merge reads e.g. `text-label-sm` as a colour and drops it next to `text-coin`.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "headline-lg",
        "headline-lg-mobile",
        "headline-sm",
        "title-md",
        "title-sm",
        "body-md",
        "body-sm",
        "label-lg",
        "label-md",
        "label-sm",
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
