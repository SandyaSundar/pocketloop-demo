import { Link } from "@tanstack/react-router";

import { BrandPin } from "@/components/common/BrandPin";
import { MaterialIcon } from "@/components/common/MaterialIcon";

/** "Swiggy × PocketLoop" lockup used on the sign-in and personalize screens. */
export function AccountBrand() {
  return (
    <Link to="/" className="flex min-w-0 items-center gap-1.5">
      <BrandPin className="h-6 w-6 rounded-md" />
      <span className="font-display text-[14px] font-extrabold tracking-tight whitespace-nowrap text-primary">
        Swiggy
      </span>
      <span className="text-xs font-semibold text-muted-foreground" aria-hidden="true">
        ×
      </span>
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-linear-to-br from-primary to-star shadow-xs">
        <MaterialIcon name="layers" filled className="text-[14px] text-primary-foreground" />
      </span>
      <span className="font-display text-[14px] font-extrabold tracking-tight whitespace-nowrap text-foreground">
        PocketLoop
      </span>
    </Link>
  );
}
