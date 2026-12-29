import { createFileRoute } from "@tanstack/react-router";

import { PersonalizeScreen } from "@/features/account/components/PersonalizeScreen";

const TITLE = "Personalize your campus loop — PocketLoop";
const DESCRIPTION = "Set your campus, gate drop point, food preferences and weekly budget.";

export const Route = createFileRoute("/personalize")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PersonalizeScreen,
});
