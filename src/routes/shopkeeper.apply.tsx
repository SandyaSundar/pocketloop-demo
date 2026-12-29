import { createFileRoute } from "@tanstack/react-router";

import { ShopkeeperApplicationScreen } from "@/features/shopkeeper/components/ShopkeeperApplicationScreen";

const TITLE = "Partner application — PocketLoop Partner";
const DESCRIPTION =
  "Apply to join the Swiggy Shelf Network and earn handling fees from your spare shelf space.";

export const Route = createFileRoute("/shopkeeper/apply")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ShopkeeperApplicationScreen,
});
