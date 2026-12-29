import { createFileRoute } from "@tanstack/react-router";

import { AuthScreen } from "@/features/account/components/AuthScreen";

const TITLE = "Sign in — PocketLoop";
const DESCRIPTION =
  "Sign in or register with your campus email to pool orders, earn coins and unlock campus rewards.";

export const Route = createFileRoute("/auth")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { error?: string; error_description?: string } => {
    const error = search["error"];
    const description = search["error_description"];
    return {
      ...(typeof error === "string" ? { error } : {}),
      ...(typeof description === "string" ? { error_description: description.slice(0, 300) } : {}),
    };
  },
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
  component: AuthRoute,
});

function AuthRoute() {
  const search = Route.useSearch();
  return <AuthScreen failed={search.error !== undefined} failedReason={search.error_description} />;
}
