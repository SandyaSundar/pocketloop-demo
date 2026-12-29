import { Link } from "@tanstack/react-router";

import { MaterialIcon, type MaterialIconName } from "@/components/common/MaterialIcon";
import { notifyComingSoon } from "@/lib/coming-soon";
import { cn } from "@/lib/utils";

export type PrimaryNavId = "food" | "instamart" | "dineout" | "pool" | "gate-drop";

interface PrimaryNavItem {
  id: PrimaryNavId;
  label: string;
  icon: MaterialIconName;
  /** null until the section has a screen. */
  to: "/" | "/instamart" | "/dineout" | "/pool" | "/gate-drop" | null;
}

export const PRIMARY_NAV_ITEMS: PrimaryNavItem[] = [
  { id: "food", label: "Food", icon: "lunch_dining", to: "/" },
  { id: "instamart", label: "Instamart", icon: "shopping_basket", to: "/instamart" },
  { id: "dineout", label: "Dineout", icon: "workspace_premium", to: "/dineout" },
  { id: "pool", label: "Pool", icon: "groups", to: "/pool" },
  { id: "gate-drop", label: "Gate Drop", icon: "storefront", to: "/gate-drop" },
];

interface PrimaryNavProps {
  activeId: PrimaryNavId;
  /** "bar" is the fixed bottom bar; "inline" sits in the header on wide screens. */
  variant: "bar" | "inline";
  /** Draws the short bar above the active item, as on the Instamart reference. */
  activeIndicator?: boolean;
}

export function PrimaryNav({ activeId, variant, activeIndicator = false }: PrimaryNavProps) {
  const items = PRIMARY_NAV_ITEMS.map((item) => {
    const active = item.id === activeId;
    const content = (
      <>
        {active && activeIndicator && variant === "bar" && (
          <span className="-mt-1.5 mb-0.5 h-0.5 w-8 rounded-full bg-current" aria-hidden="true" />
        )}
        <MaterialIcon name={item.icon} filled={active} className="text-[22px]" />
        <span className="text-label-sm">{item.label}</span>
      </>
    );
    const className = cn(
      "relative flex flex-col items-center gap-0.5 transition-colors duration-[120ms] ease-state-change",
      !active && "text-muted-foreground hover:text-foreground",
      active && (item.id === "dineout" ? "text-dineout" : "text-primary"),
    );
    return item.to ? (
      <Link
        key={item.id}
        to={item.to}
        aria-current={active ? "page" : undefined}
        className={className}
      >
        {content}
      </Link>
    ) : (
      <button
        key={item.id}
        type="button"
        onClick={() => notifyComingSoon(item.label)}
        className={className}
      >
        {content}
      </button>
    );
  });

  if (variant === "inline") {
    return (
      <nav aria-label="Primary navigation" className="flex items-center gap-8">
        {items}
      </nav>
    );
  }

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background px-2 py-1.5 lg:hidden"
    >
      <div className="mx-auto grid w-full max-w-3xl grid-cols-5 items-center">{items}</div>
    </nav>
  );
}
