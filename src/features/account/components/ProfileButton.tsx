import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { MaterialIcon } from "@/components/common/MaterialIcon";
import { cn } from "@/lib/utils";

import { useAuth } from "../auth-context";
import { profileQueryOptions } from "../data/profile.repository";
import { initialsOf, nameFromEmail } from "../profile";

/**
 * The round profile icon in the page headers. Signed out it opens sign-in;
 * signed in it shows the student's initials and opens their profile setup.
 */
export function ProfileButton({ className }: { className?: string }) {
  const { user } = useAuth();
  const { data: profile } = useQuery({
    ...profileQueryOptions(user?.id ?? ""),
    enabled: user !== null,
  });
  const classes = cn(
    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-deep text-label-sm text-primary-foreground",
    className,
  );

  if (!user) {
    return (
      <Link to="/auth" aria-label="Sign in" className={classes}>
        <MaterialIcon name="person" className="text-[18px]" />
      </Link>
    );
  }

  const name = profile?.fullName || user.name || nameFromEmail(user.email ?? "");
  return (
    <Link to="/personalize" aria-label="Your profile" className={classes}>
      {initialsOf(name) || <MaterialIcon name="person" className="text-[18px]" />}
    </Link>
  );
}
