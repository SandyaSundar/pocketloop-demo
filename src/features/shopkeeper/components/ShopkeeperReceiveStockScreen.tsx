import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { MaterialIcon } from "@/components/common/MaterialIcon";
import { cn } from "@/lib/utils";

import { progressPercent } from "../rules";
import type { Shipment } from "../types";
import {
  MUTED_PILL,
  ProgressHeader,
  SHOP_CTA,
  SHOP_ROW,
  ScannerView,
  ShopHeaderTitle,
  ShopkeeperShell,
} from "./ShopkeeperShell";

interface ShopkeeperReceiveStockScreenProps {
  shipment: Shipment;
  /** Fills the shelves with the verified cartons. */
  onReceive: (itemIds: string[]) => Promise<void>;
}

export function ShopkeeperReceiveStockScreen({
  shipment,
  onReceive,
}: ShopkeeperReceiveStockScreenProps) {
  const navigate = useNavigate();
  const [verified, setVerified] = useState<string[]>(() =>
    shipment.cartons.filter((carton) => carton.verified).map((carton) => carton.id),
  );

  const total = shipment.cartons.length;
  const next = shipment.cartons.find((carton) => !verified.includes(carton.id));
  const remaining = total - verified.length;

  const confirm = () => {
    if (remaining > 0) {
      toast.error(`${remaining} ${remaining === 1 ? "carton" : "cartons"} still to scan`);
      return;
    }
    if (total === 0) {
      toast("No cartons to receive", { description: "Request a restock from Shelf Stock first." });
      return;
    }
    onReceive(verified)
      .then(() => {
        toast.success("Shipment received", { description: `Items added to ${shipment.racks}.` });
        void navigate({ to: "/shopkeeper/stock" });
      })
      .catch((error: unknown) =>
        toast.error(error instanceof Error ? error.message : "Couldn't receive the shipment."),
      );
  };

  return (
    <ShopkeeperShell
      active="scan"
      header={
        <>
          <ShopHeaderTitle
            title="Receive Stock"
            subtitle={
              total > 0
                ? `${total} ${total === 1 ? "carton" : "cartons"} • ${shipment.shopName}`
                : `Nothing on the way • ${shipment.shopName}`
            }
            back={{ to: "/shopkeeper/stock", label: "Back to shelf stock" }}
          />
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-delivery-card-to px-2 py-1 whitespace-nowrap text-veg">
            <MaterialIcon name="local_shipping" className="text-[13px]" />
            <span className="text-[10px] font-semibold">Swiggy Van Arrived</span>
          </span>
        </>
      }
    >
      <ProgressHeader
        label={`${verified.length} of ${total} Cartons Verified`}
        percent={progressPercent(verified.length, total)}
      />

      <ScannerView
        imageUrl={shipment.cameraImageUrl}
        alt="A cardboard carton with a QR label in front of the scanner"
        hint="Scan Swiggy Carton QR to Receive"
        caption={
          <span className="text-muted-foreground">Point camera at the shipment box QR label</span>
        }
      />

      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-[14.5px] leading-tight font-bold">
            Incoming Swiggy Shelf Items
          </h2>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-pocket-border bg-promo px-2.5 py-1 text-[10.5px] font-semibold whitespace-nowrap text-promo-foreground">
            <MaterialIcon name="shelves" className="text-[13px] text-coin" />
            Add to {shipment.racks}
          </span>
        </div>

        {shipment.cartons.map((carton) => {
          const done = verified.includes(carton.id);
          const active = carton.id === next?.id;
          return (
            <div
              key={carton.id}
              className={cn(
                "flex items-center justify-between gap-2.5 p-2.5",
                active ? "rounded-xl border-[1.5px] border-primary bg-promo/80" : SHOP_ROW,
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-background p-1">
                  <img
                    src={carton.imageUrl}
                    alt=""
                    width={44}
                    height={44}
                    loading="lazy"
                    className="h-full w-full rounded object-contain"
                  />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-[13px] leading-snug font-bold">
                    {carton.name}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">
                    Place at: {carton.place}
                  </p>
                  <span
                    className={cn(
                      "mt-1 inline-block rounded-md px-2 py-0.5 text-[10.5px] font-semibold tabular-nums",
                      active ? "bg-pocket-border/60 text-promo-foreground" : "bg-secondary",
                    )}
                  >
                    +{carton.units} units
                  </span>
                </div>
              </div>
              {done ? (
                <span className="shrink-0 rounded-full bg-delivery-card-to px-2.5 py-1 text-[10.5px] font-semibold whitespace-nowrap text-veg">
                  Verified ✓
                </span>
              ) : active ? (
                <button
                  type="button"
                  onClick={() => {
                    setVerified((current) => [...current, carton.id]);
                    toast.success(`${carton.name} carton verified`);
                  }}
                  className="shrink-0 rounded-full bg-primary px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap text-primary-foreground shadow-xs transition-colors hover:bg-promo-foreground"
                >
                  Scan Carton
                </button>
              ) : (
                <span className={`${MUTED_PILL} shrink-0`}>Pending</span>
              )}
            </div>
          );
        })}
      </section>

      <section className="mt-1 flex flex-col items-center gap-1.5">
        <button type="button" onClick={confirm} className={SHOP_CTA}>
          Confirm Stock Received
        </button>
        <p className="text-center text-[10.5px] text-muted-foreground">
          Shelf count updates automatically after scan
        </p>
      </section>
    </ShopkeeperShell>
  );
}
