import { toast } from "sonner";

/**
 * Honest placeholder for controls whose destination screen is not built yet.
 * Replace each call with real navigation as the screens are added.
 */
export function notifyComingSoon(feature: string) {
  toast(`${feature} isn't available yet`, {
    description: "This screen is next on the build list.",
  });
}
