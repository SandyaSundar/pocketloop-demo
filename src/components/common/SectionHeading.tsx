import type { ReactNode } from "react";

export function SectionHeading({ children }: { children: ReactNode }) {
  return <h2 className="font-display text-headline-sm text-foreground">{children}</h2>;
}
