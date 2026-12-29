import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import type { ShopAccess } from "../session";
import { SHOP_PAGE } from "./ShopkeeperParts";

/** What a shopkeeper page shows while the store is loading or can't be opened. */
export function ShopGate({ access }: { access: Exclude<ShopAccess, { status: "ready" }> }) {
  const navigate = useNavigate();
  const blocked = access.status === "signed-out" || access.status === "not-linked";

  // Shopkeepers only: anyone else is sent to the shopkeeper sign-in.
  useEffect(() => {
    if (blocked) void navigate({ to: "/shopkeeper", replace: true });
  }, [blocked, navigate]);

  return (
    <div className={`${SHOP_PAGE} items-center justify-center gap-3`}>
      {access.status === "error" ? (
        <>
          <p className="text-body-md">Couldn't open your store.</p>
          <button
            type="button"
            onClick={access.retry}
            className="rounded-base bg-primary px-3 py-1.5 text-label-lg text-primary-foreground"
          >
            Try again
          </button>
        </>
      ) : (
        <p className="text-body-sm text-muted-foreground" role="status">
          Opening your store…
        </p>
      )}
    </div>
  );
}
