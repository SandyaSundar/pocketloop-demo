import { createFileRoute } from "@tanstack/react-router";

import { ShopkeeperSignInScreen } from "@/features/shopkeeper/components/ShopkeeperSignInScreen";

const TITLE = "Shopkeeper sign in — PocketLoop Partner";
const DESCRIPTION =
  "Sign in to your PocketLoop Partner store and turn your shelves into a Swiggy Instamart hub.";

export const Route = createFileRoute("/shopkeeper/")({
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
  component: ShopkeeperSignInScreen,
});
