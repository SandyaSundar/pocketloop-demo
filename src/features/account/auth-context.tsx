import type { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";

export interface AccountUser {
  id: string;
  email?: string | undefined;
  name?: string | undefined;
}

/**
 * The signed-in student, read from the Supabase session.
 * `user` is null while signed out, and until `ready` on first load.
 */
export function useAuth(): { user: AccountUser | null; ready: boolean } {
  const [state, setState] = useState<{ user: User | null; ready: boolean }>({
    user: null,
    ready: false,
  });

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setState({ user: session?.user ?? null, ready: true });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const { user, ready } = state;
  return {
    user: user
      ? {
          id: user.id,
          email: user.email,
          name: user.user_metadata?.["full_name"] as string | undefined,
        }
      : null,
    ready,
  };
}
