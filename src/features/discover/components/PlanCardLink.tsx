import { Link } from "@tanstack/react-router";

import type { PlanCard } from "../types";

interface PlanCardLinkProps {
  plan: PlanCard;
  onSelect: (plan: PlanCard) => void;
}

const CARD_CLASS =
  "flex h-full items-center gap-2.5 rounded-lg border border-border bg-background px-3 py-2.5 text-left shadow-xs transition-colors duration-[120ms] ease-state-change hover:border-primary md:px-4 md:py-3";

export function PlanCardLink({ plan, onSelect }: PlanCardLinkProps) {
  const content = (
    <>
      <img
        src={plan.imageUrl}
        alt={plan.imageAlt}
        loading="lazy"
        className="h-10 w-10 shrink-0 object-contain mix-blend-multiply"
      />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="font-display text-title-sm leading-tight text-foreground">
          {plan.title}
        </span>
        <span className="text-label-sm leading-tight text-muted-foreground">
          {plan.description}
        </span>
      </span>
    </>
  );

  // My Pocket has a screen; other plans report through onSelect until theirs exist.
  return plan.id === "pocket" ? (
    <Link to="/pocket" className={CARD_CLASS}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={() => onSelect(plan)} className={CARD_CLASS}>
      {content}
    </button>
  );
}
