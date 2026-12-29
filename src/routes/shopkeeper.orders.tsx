import { createFileRoute } from "@tanstack/react-router";

import { ShopGate } from "@/features/shopkeeper/components/ShopGate";
import { ShopkeeperOrdersScreen } from "@/features/shopkeeper/components/ShopkeeperOrdersScreen";
import { toDashboard } from "@/features/shopkeeper/data/shopkeeper.repository";
import { useShopAccess } from "@/features/shopkeeper/session";

const TITLE = "Store orders — PocketLoop Partner";
const DESCRIPTION =
  "See new Instamart orders to pack, riders on the way and your store's performance today.";

export const Route = createFileRoute("/shopkeeper/orders")({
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
  return <ShopkeeperOrdersScreen dashboard={toDashboard(access.board, access.now)} />;
}
