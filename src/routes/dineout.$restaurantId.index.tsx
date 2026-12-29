import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";

import { RestaurantNotFound, RouteError } from "@/components/common/RouteMessage";
import { RestaurantDetailScreen } from "@/features/dineout/components/RestaurantDetailScreen";
import { dineoutDetailQueryOptions } from "@/features/dineout/data/dineout.repository";
import { restaurantMenuQueryOptions } from "@/features/menu/data/menu.repository";

export const Route = createFileRoute("/dineout/$restaurantId/")({
  loader: async ({ context, params }) => {
    const [detail, menu] = await Promise.all([
      context.queryClient.ensureQueryData(dineoutDetailQueryOptions(params.restaurantId)),
      context.queryClient.ensureQueryData(restaurantMenuQueryOptions(params.restaurantId)),
    ]);
    if (!detail || !menu) throw notFound();
    return { name: detail.restaurant.name };
  },
  head: ({ loaderData }) => {
    const title = `${loaderData?.name ?? "Restaurant"} — PocketLoop Dineout`;
    const description = "Student offers, menu highlights and bill payment for this restaurant.";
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
  component: RestaurantDetailPage,
  errorComponent: ({ reset }) => <RouteError title="Couldn't load this restaurant" reset={reset} />,
  notFoundComponent: RestaurantNotFound,
});

function RestaurantDetailPage() {
  const { restaurantId } = Route.useParams();
  const { data: detail } = useSuspenseQuery(dineoutDetailQueryOptions(restaurantId));
  const { data: menu } = useSuspenseQuery(restaurantMenuQueryOptions(restaurantId));

  if (!detail || !menu) return <RestaurantNotFound />;
  return <RestaurantDetailScreen key={restaurantId} detail={detail} menu={menu} />;
}
