import { createFileRoute } from "@tanstack/react-router";

import { ShopGate } from "@/features/shopkeeper/components/ShopGate";
import { ShopkeeperEarningsScreen } from "@/features/shopkeeper/components/ShopkeeperEarningsScreen";
import { toEarnings } from "@/features/shopkeeper/data/shopkeeper.repository";
import { useShopAccess } from "@/features/shopkeeper/session";

const TITLE = "Earnings & payouts — PocketLoop Partner";
const DESCRIPTION =
  "Your handling fees, bonuses and recent fee activity for today, this week and this month.";

export const Route = createFileRoute("/shopkeeper/earnings")({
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
  return <ShopkeeperEarningsScreen earnings={toEarnings(access.board, access.now)} />;
}
