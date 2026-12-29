import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { MaterialIcon } from "@/components/common/MaterialIcon";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/utils";

import { progressPercent } from "../rules";
import type { ScanOrder } from "../types";
import {
  CountdownPill,
  ItemThumb,
  MUTED_PILL,
  ProgressHeader,
  SHOP_CTA,
  SHOP_ROW,
  ScannerView,
  ShopHeaderTitle,
  ShopkeeperShell,
} from "./ShopkeeperShell";

interface ShopkeeperScanScreenProps {
  order: ScanOrder;
  /** Records one scanned item. */
  onScan: (orderId: string, itemId: string) => Promise<void>;
  /** Marks the order packed once every item is scanned. */
  onPack: (orderId: string) => Promise<void>;
}

export function ShopkeeperScanScreen({ order, onScan, onPack }: ShopkeeperScanScreenProps) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [scanned, setScanned] = useState<string[]>(() =>
    order.items.filter((item) => item.scanned).map((item) => item.id),
  );

  const total = order.items.length;
  const next = order.items.find((item) => !scanned.includes(item.id));
  const remaining = total - scanned.length;

  const scanNext = () => {
    if (!next) {
      toast("All items are already scanned");
      return;
    }
    if (busy) return;
    setBusy(true);
    onScan(order.orderId, next.id)
      .then(() => {
        setScanned((current) => [...current, next.id]);
        toast.success(`${next.name} scanned`);
      })
      .catch((error: unknown) =>
        toast.error(error instanceof Error ? error.message : "Couldn't record the scan."),
      )
      .finally(() => setBusy(false));
  };

  const complete = () => {
    if (remaining > 0) {
      toast.error(`${remaining} ${remaining === 1 ? "item" : "items"} still to scan`);
      return;
    }
    if (busy) return;
    setBusy(true);
    onPack(order.orderId)
      .then(() => {
        toast.success(`Order #${order.id} packed`, {
          description: `${formatRupees(order.earnOnCompletion)} is added to your earnings.`,
        });
        void navigate({ to: "/shopkeeper/orders" });
      })
      .catch((error: unknown) =>
        toast.error(error instanceof Error ? error.message : "Couldn't mark the order packed."),
      )
      .finally(() => setBusy(false));
  };

  return (
    <ShopkeeperShell
      active="scan"
      header={
        <>
          <ShopHeaderTitle
            title={`Scan & Pack • #${order.id}`}
            subtitle={`${total} Items • ${order.gate} • #${order.partnerId}`}
            back={{ to: "/shopkeeper/orders", label: "Back to orders" }}
          />
          <CountdownPill seconds={order.secondsLeft} />
        </>
      }
    >
      <ProgressHeader
        label={`${scanned.length} of ${total} Items Scanned`}
        percent={progressPercent(scanned.length, total)}
      />

      <ScannerView
        imageUrl={order.cameraImageUrl}
        alt="A hand holding a packet up to the barcode scanner"
        hint="Point camera at Swiggy shelf barcode"
        caption={
          <>
            <MaterialIcon name="bolt" filled className="text-[14px] text-veg" />
            Align barcode inside box
          </>
        }
      />

      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-[15.5px] font-bold">Packing Checklist</h2>
          <span className="rounded-full border border-pocket-border/60 bg-promo px-2.5 py-0.5 text-[10.5px] font-semibold whitespace-nowrap text-promo-foreground">
            Earn +{formatRupees(order.earnOnCompletion)} on completion
          </span>
        </div>

        {order.items.map((item) => {
          const done = scanned.includes(item.id);
          const active = item.id === next?.id;
          return (
            <div
              key={item.id}
              className={cn(
                "flex items-center justify-between gap-2.5 p-2.5",
                active
                  ? "rounded-xl border-[1.5px] border-primary bg-promo/80 shadow-sm"
                  : SHOP_ROW,
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <ItemThumb src={item.imageUrl} alt="" />
                <div className="min-w-0">
                  <p className="truncate font-display text-[13px] leading-tight font-bold">
                    {item.quantity}x {item.name}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">
                    {item.place}
                  </p>
                </div>
              </div>
              {done ? (
                <span className="shrink-0 rounded-full bg-delivery-card-to px-2.5 py-1 text-[10.5px] font-semibold whitespace-nowrap text-veg">
                  Scanned ✓
                </span>
              ) : active ? (
                <button
                  type="button"
                  onClick={scanNext}
                  aria-label={`Scan ${item.name} now`}
                  className="shrink-0 rounded-full bg-primary px-3 py-1.5 text-[11px] font-bold whitespace-nowrap text-primary-foreground shadow-xs transition-colors hover:bg-promo-foreground"
                >
                  Scan Now
                </button>
              ) : (
                <span className={`${MUTED_PILL} shrink-0`}>Pending</span>
              )}
            </div>
          );
        })}
      </section>

      <section className="mt-1.5 flex flex-col items-center gap-2">
        <button type="button" onClick={scanNext} className={SHOP_CTA}>
          <MaterialIcon name="qr_code_scanner" className="text-[20px]" />
          Scan Remaining Items
        </button>
        <button
          type="button"
          onClick={complete}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-veg px-4 py-2.5 text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
        >
          <MaterialIcon name="check_circle" className="shrink-0 text-[22px]" />
          <span className="text-left">
            <span className="block font-display text-[14.5px] leading-tight font-bold">
              Scanning Completed
            </span>
            <span className="mt-0.5 block text-[11px] leading-tight">
              Click here if scanning completed
            </span>
          </span>
        </button>
        <p className="px-2 text-center text-[10.5px] leading-snug text-muted-foreground">
          Once all items are scanned, Handover QR unlocks automatically for rider pickup
        </p>
      </section>
    </ShopkeeperShell>
  );
}
