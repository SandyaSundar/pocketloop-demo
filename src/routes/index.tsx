import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { DiscoverScreen } from "@/features/discover/components/DiscoverScreen";
import { discoverFeedQueryOptions } from "@/features/discover/data/discover.repository";
import { parseDiscoverSearch, type DiscoverSearch } from "@/features/discover/filters";

const TITLE = "PocketLoop — Discover campus food deals";
const DESCRIPTION =
  "Student offers, combos and late-night bites on campus, with pooled orders and your Pocket wallet.";

// No og:image here, so hosting can supply the project's own preview image.
export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): DiscoverSearch => parseDiscoverSearch(search),
  loader: ({ context }) => context.queryClient.ensureQueryData(discoverFeedQueryOptions()),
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
  component: DiscoverPage,
  errorComponent: DiscoverError,
  notFoundComponent: () => (
    <p className="p-6 text-center text-body-md text-muted-foreground">Nothing to show here.</p>
  ),
});

function DiscoverPage() {
  const { data: feed } = useSuspenseQuery(discoverFeedQueryOptions());
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <DiscoverScreen
      feed={feed}
      search={search}
      onSearchChange={(next) =>
        navigate({ to: ".", search: next, replace: true, resetScroll: false })
      }
    />
  );
}

function DiscoverError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="font-display text-headline-sm text-foreground">Couldn't load campus deals</p>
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
