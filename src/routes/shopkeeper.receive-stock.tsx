import { createFileRoute } from "@tanstack/react-router";

import { ShopGate } from "@/features/shopkeeper/components/ShopGate";
import { ShopkeeperReceiveStockScreen } from "@/features/shopkeeper/components/ShopkeeperReceiveStockScreen";
import { shopkeeperRepository, toShipment } from "@/features/shopkeeper/data/shopkeeper.repository";
import { useShopAccess } from "@/features/shopkeeper/session";

const TITLE = "Receive stock — PocketLoop Partner";
const DESCRIPTION = "Scan the cartons of an arriving Swiggy shipment and add them to your shelves.";

export const Route = createFileRoute("/shopkeeper/receive-stock")({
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
  return (
    <ShopkeeperReceiveStockScreen
      shipment={toShipment(access.board)}
      onReceive={async (itemIds) => {
        await shopkeeperRepository.receiveStock(itemIds);
        await access.refresh();
      }}
    />
  );
}
