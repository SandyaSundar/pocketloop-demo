import { Link } from "@tanstack/react-router";

import mascot from "@/assets/discover/ask-ai-mascot.webp.asset.json";
import { cn } from "@/lib/utils";

interface AskAiFabProps {
  /** Button text under the robot; the references differ per screen. null shows the robot only. */
  label?: string | null;
  tone?: "primary" | "dineout";
  mascotClassName?: string;
  /** Overrides the distance from the bottom edge. */
  className?: string;
}

/** Floating AI assistant entry point: both the robot and its button open the assistant. */
export function AskAiFab({
  label = "ASK AI",
  tone = "primary",
  mascotClassName = "h-28",
  className,
}: AskAiFabProps) {
  return (
    <div
      className={cn("pointer-events-none fixed inset-x-0 bottom-16 z-30 lg:bottom-6", className)}
    >
      <div className="mx-auto flex w-full max-w-3xl justify-end px-3 sm:px-6 lg:max-w-6xl lg:px-8">
        <Link
          to="/assistant"
          aria-label={label === null ? "Ask AI" : undefined}
          className="group pointer-events-auto flex flex-col items-center rounded-xl"
        >
          <img
            src={mascot.url}
            alt=""
            className={cn(
              "relative z-10 w-20 object-contain object-bottom drop-shadow-md transition-transform group-hover:-translate-y-1",
              label !== null && "-mb-2.5",
              mascotClassName,
            )}
          />
          {label !== null && (
            <span
              className={cn(
                "relative z-20 rounded-full border-2 border-background px-4 py-1 font-display text-title-sm tracking-wide whitespace-nowrap text-primary-foreground shadow-lg",
                tone === "dineout" ? "bg-linear-to-r from-dineout to-dineout-bright" : "bg-primary",
              )}
            >
              {label}
            </span>
          )}
        </Link>
      </div>
    </div>
  );
}
