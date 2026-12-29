import { createFileRoute } from "@tanstack/react-router";

import { ShopGate } from "@/features/shopkeeper/components/ShopGate";
import { ShopkeeperScanScreen } from "@/features/shopkeeper/components/ShopkeeperScanScreen";
import { ShopkeeperShell, ShopHeaderTitle } from "@/features/shopkeeper/components/ShopkeeperShell";
import {
  shopkeeperRepository,
  toScanOrder,
} from "@/features/shopkeeper/data/shopkeeper.repository";
import { useShopAccess } from "@/features/shopkeeper/session";

const TITLE = "Scan & Pack — PocketLoop Partner";
const DESCRIPTION =
  "Scan each item of the order you are packing and unlock the handover QR for the rider.";

export const Route = createFileRoute("/shopkeeper/scan")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const access = useShopAccess();
  if (access.status !== "ready") return <ShopGate access={access} />;
  const order = toScanOrder(access.board, access.now);
  if (!order) {
    return (
      <ShopkeeperShell
        active="scan"
        header={<ShopHeaderTitle title="Scan & Pack" subtitle={access.board.pod.shop_name} />}
      >
        <p className="py-10 text-center text-body-md text-muted-foreground">
          No orders to pack right now. New orders appear here as students place them.
        </p>
      </ShopkeeperShell>
    );
  }
  return (
    <ShopkeeperScanScreen
      key={order.orderId}
      order={order}
      onScan={async (orderId, itemId) => {
        await shopkeeperRepository.scanItem(orderId, itemId);
      }}
      onPack={async (orderId) => {
        await shopkeeperRepository.packOrder(orderId);
        await access.refresh();
      }}
    />
  );
}
