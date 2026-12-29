import { cn } from "@/lib/utils";

interface VegMarkProps {
  size?: "sm" | "md";
  title?: string;
  className?: string;
  /** false draws the non-veg triangle instead. */
  veg?: boolean;
}

/** Green "veg" square-and-dot, or brown "non-veg" square-and-triangle indicator. */
export function VegMark({ size = "md", title, className, veg = true }: VegMarkProps) {
  return (
    <span
      title={title}
      aria-hidden={title ? undefined : true}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-sm border",
        veg ? "border-veg" : "border-primary-deep",
        size === "md" ? "h-4 w-4" : "h-3.5 w-3.5",
        className,
      )}
    >
      <span
        className={cn(
          veg
            ? "rounded-full bg-veg"
            : "bg-primary-deep [clip-path:polygon(50%_0,100%_100%,0_100%)]",
          size === "md" ? "h-2 w-2" : "h-1.5 w-1.5",
        )}
      />
    </span>
  );
}
