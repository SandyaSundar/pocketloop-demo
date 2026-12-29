import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { PrimaryNav, type PrimaryNavId } from "@/components/common/PrimaryNav";

/** Full-page message for pages that have nothing to show yet, with one way forward. */
export function EmptyPage({
  title,
  text,
  action,
  navId,
}: {
  title: string;
  text: string;
  action: ReactNode;
  navId: PrimaryNavId;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-linear-to-b from-pocket to-background text-foreground">
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-4 pb-24 text-center">
        <h1 className="font-display text-headline-lg-mobile text-balance">{title}</h1>
        <p className="text-body-md text-pretty text-muted-foreground">{text}</p>
        <div className="flex flex-wrap justify-center gap-2">{action}</div>
      </main>
      <PrimaryNav variant="bar" activeId={navId} activeIndicator />
    </div>
  );
}

const PRIMARY = "rounded-base bg-primary px-4 py-2 text-label-lg text-primary-foreground";
const SECONDARY = "rounded-base border border-border bg-background px-4 py-2 text-label-lg";

export function SignInLink() {
  return (
    <Link to="/auth" className={PRIMARY}>
      Sign in
    </Link>
  );
}

export function BrowseFoodLink({ primary = false }: { primary?: boolean }) {
  return (
    <Link to="/" className={primary ? PRIMARY : SECONDARY}>
      Browse food
    </Link>
  );
}
