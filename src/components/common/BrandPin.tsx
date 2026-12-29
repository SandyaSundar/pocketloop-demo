import { cn } from "@/lib/utils";

/** The orange pin tile used in the Swiggy × PocketLoop headers. */
export function BrandPin({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-base bg-primary shadow-xs",
        className,
      )}
    >
      <svg
        className="h-4 w-4 text-primary-foreground"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 2C7.58 2 4 5.58 4 10c0 5.25 8 12 8 12s8-6.75 8-12c0-4.42-3.58-8-8-8zm0 11.2c-1.77 0-3.2-1.43-3.2-3.2 0-1.77 1.43-3.2 3.2-3.2s3.2 1.43 3.2 3.2c0 1.77-1.43 3.2-3.2 3.2z" />
      </svg>
    </span>
  );
}
