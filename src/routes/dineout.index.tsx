import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { DineoutScreen } from "@/features/dineout/components/DineoutScreen";
import { dineoutFeedQueryOptions } from "@/features/dineout/data/dineout.repository";
import { parseDineoutSearch, type DineoutSearch } from "@/features/dineout/filters";

const TITLE = "Dineout — PocketLoop campus dining deals";
const DESCRIPTION =
  "Student dining offers near campus: pay with Swiggy Dineout and redeem your Swiggy Coins.";

export const Route = createFileRoute("/dineout/")({
  validateSearch: (search: Record<string, unknown>): DineoutSearch => parseDineoutSearch(search),
  loader: ({ context }) => context.queryClient.ensureQueryData(dineoutFeedQueryOptions()),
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
  component: DineoutPage,
  errorComponent: DineoutError,
  notFoundComponent: () => (
    <p className="p-6 text-center text-body-md text-muted-foreground">Nothing to show here.</p>
  ),
});

function DineoutPage() {
  const { data: feed } = useSuspenseQuery(dineoutFeedQueryOptions());
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <DineoutScreen
      feed={feed}
      search={search}
      onSearchChange={(next) =>
        navigate({ to: ".", search: next, replace: true, resetScroll: false })
      }
    />
  );
}

function DineoutError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="font-display text-headline-sm text-foreground">Couldn't load dineout deals</p>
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
