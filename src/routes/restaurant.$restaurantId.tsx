import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";

import { RestaurantNotFound, RouteError } from "@/components/common/RouteMessage";
import { RestaurantMenuScreen } from "@/features/menu/components/RestaurantMenuScreen";
import { restaurantMenuQueryOptions } from "@/features/menu/data/menu.repository";
import { parseMenuSearch, type MenuSearch } from "@/features/menu/filters";

export const Route = createFileRoute("/restaurant/$restaurantId")({
  validateSearch: (search: Record<string, unknown>): MenuSearch => parseMenuSearch(search),
  loader: async ({ context, params }) => {
    const menu = await context.queryClient.ensureQueryData(
      restaurantMenuQueryOptions(params.restaurantId),
    );
    if (!menu) throw notFound();
    return { name: menu.name };
  },
  head: ({ loaderData }) => {
    const title = `${loaderData?.name ?? "Restaurant"} menu — PocketLoop`;
    const description = "Student combos, prices and pool ordering from this campus restaurant.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: RestaurantMenuPage,
  errorComponent: ({ reset }) => <RouteError title="Couldn't load this menu" reset={reset} />,
  notFoundComponent: RestaurantNotFound,
});

function RestaurantMenuPage() {
  const { restaurantId } = Route.useParams();
  const { data: menu } = useSuspenseQuery(restaurantMenuQueryOptions(restaurantId));
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  if (!menu) return <RestaurantNotFound />;
  return (
    <RestaurantMenuScreen
      menu={menu}
      search={search}
      onSearchChange={(next) =>
        navigate({ to: ".", search: next, replace: true, resetScroll: false })
      }
    />
  );
}
