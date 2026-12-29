import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

/** Retry screen for a route whose data failed to load. */
export function RouteError({
  title,
  reset,
}: { title: string } & Pick<ErrorComponentProps, "reset">) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="font-display text-headline-sm text-foreground">{title}</p>
      <button
        type="button"
        onClick={() => {
          router.invalidate();
          reset();
        }}
        className="rounded-base bg-primary px-3 py-1.5 text-label-lg text-primary-foreground"
      >
        Try again
      </button>
    </div>
  );
}

export function RestaurantNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="font-display text-headline-sm text-foreground">Restaurant not found</p>
      <Link
        to="/"
        className="rounded-base bg-primary px-3 py-1.5 text-label-lg text-primary-foreground"
      >
        Back to Food
      </Link>
    </div>
  );
}
