import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";

/** Starts a throwaway Supabase account, so visitors can try the app without signing up. */
export async function continueAsDemo() {
  const { error } = await supabase.auth.signInAnonymously();
  if (error) toast.error(error.message);
}

export async function signOut(path = "/") {
  const { error } = await supabase.auth.signOut();
  if (error) {
    toast.error(error.message);
    return;
  }
  // A full load drops every cached query that belonged to this account.
  window.location.assign(path);
}
