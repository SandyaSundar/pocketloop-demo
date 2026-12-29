import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { InstamartScreen } from "@/features/instamart/components/InstamartScreen";
import { instamartFeedQueryOptions } from "@/features/instamart/data/instamart.repository";
import { parseInstamartSearch, type InstamartSearch } from "@/features/instamart/filters";

const TITLE = "Instamart — PocketLoop campus essentials";
const DESCRIPTION =
  "Noodles, snacks, drinks and hostel essentials delivered on campus in minutes, with pool deals.";

export const Route = createFileRoute("/instamart")({
  validateSearch: (search: Record<string, unknown>): InstamartSearch =>
    parseInstamartSearch(search),
  loader: ({ context }) => context.queryClient.ensureQueryData(instamartFeedQueryOptions()),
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
  component: InstamartPage,
  errorComponent: InstamartError,
  notFoundComponent: () => (
    <p className="p-6 text-center text-body-md text-muted-foreground">Nothing to show here.</p>
  ),
});

function InstamartPage() {
  const { data: feed } = useSuspenseQuery(instamartFeedQueryOptions());
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <InstamartScreen
      feed={feed}
      search={search}
      onSearchChange={(next) =>
        navigate({ to: ".", search: next, replace: true, resetScroll: false })
      }
    />
  );
}

function InstamartError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="font-display text-headline-sm text-foreground">Couldn't load Instamart</p>
      <button
        type="button"
        onClick={() => {
          router.invalidate();
          reset();
        }}
        className="rounded-base bg-primary px-3 py-1.5 text-label-lg text-primary-foreground"
      >
        Try again
      </button>
    </div>
  );
}
