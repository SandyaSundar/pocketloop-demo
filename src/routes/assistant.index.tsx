import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

import { createThread, getThreads } from "@/features/assistant/threads";

const TITLE = "Ask AI — PocketLoop student assistant";
const DESCRIPTION =
  "Ask PocketLoop AI for campus meals within your budget, pool orders and Dineout coin tips.";

export const Route = createFileRoute("/assistant/")({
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
  component: OpenAssistant,
});

/** Opens the most recent chat (history lives in the browser, so this runs there). */
function OpenAssistant() {
  const navigate = Route.useNavigate();

  useEffect(() => {
    const thread = getThreads()[0] ?? createThread();
    void navigate({
      to: "/assistant/$threadId",
      params: { threadId: thread.id },
      replace: true,
    });
  }, [navigate]);

  return (
    <p className="p-6 text-center text-body-md text-muted-foreground" role="status">
      Opening PocketLoop AI…
    </p>
  );
}
