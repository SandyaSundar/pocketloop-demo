import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { RestaurantNotFound, RouteError } from "@/components/common/RouteMessage";
import { SplitPayScreen } from "@/features/split-pay/components/SplitPayScreen";
import { useAuth } from "@/features/account/auth-context";
import { usePocketSummary } from "@/features/pocket/use-pocket-summary";
import {
  splitBillQueryOptions,
  splitPayRepository,
} from "@/features/split-pay/data/split-pay.repository";
import { formatRupees } from "@/lib/format";

const TITLE = "Crew Split & Pay — PocketLoop";
const DESCRIPTION = "Split a dineout bill with your crew and put your Loop Coins towards it.";

export const Route = createFileRoute("/dineout/$restaurantId/split")({
  loader: async ({ context, params }) => {
    const bill = await context.queryClient.ensureQueryData(
      splitBillQueryOptions(params.restaurantId),
    );
    if (!bill) throw notFound();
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
  component: SplitPayPage,
  errorComponent: ({ reset }) => <RouteError title="Couldn't load the bill" reset={reset} />,
  notFoundComponent: RestaurantNotFound,
});

function SplitPayPage() {
  const { restaurantId } = Route.useParams();
  const { data: bill } = useSuspenseQuery(splitBillQueryOptions(restaurantId));
  const { user } = useAuth();
  const pocket = usePocketSummary();
  const queryClient = useQueryClient();
  const [paid, setPaid] = useState(false);
  const pay = useMutation({
    mutationFn: (input: { share: number; coins: number }) =>
      splitPayRepository.payShare({
        restaurantId,
        billTotal: bill?.total ?? 0,
        share: input.share,
        coins: input.coins,
      }),
    onSuccess: async (result) => {
      setPaid(true);
      await queryClient.invalidateQueries({ queryKey: ["pocket"] });
      toast.success(`Your share of ${formatRupees(result.paid)} is recorded`, {
        description: "No online payment is taken yet.",
      });
    },
    onError: (error) => toast.error(error.message),
  });

  if (!bill) return <RestaurantNotFound />;
  return (
    <SplitPayScreen
      bill={bill}
      coins={pocket.coins}
      signedIn={user !== null}
      paid={paid}
      paying={pay.isPending}
      onPay={(share, coins) => pay.mutate({ share, coins })}
    />
  );
}
