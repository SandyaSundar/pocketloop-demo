import { useCanGoBack, useRouter } from "@tanstack/react-router";

import { MaterialIcon } from "@/components/common/MaterialIcon";

/** Returns to the previous screen, or home (or `onFallback`) when the page was opened directly. */
export function BackButton({ onFallback }: { onFallback?: () => void }) {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  return (
    <button
      type="button"
      aria-label="Back"
      onClick={() => {
        if (canGoBack) router.history.back();
        else if (onFallback) onFallback();
        else void router.navigate({ to: "/" });
      }}
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
    >
      <MaterialIcon name="arrow_back" className="text-[20px]" />
    </button>
  );
}
