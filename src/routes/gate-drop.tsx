import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { BrowseFoodLink, EmptyPage, SignInLink } from "@/components/common/SignedOutPrompt";
import { useAuth } from "@/features/account/auth-context";
import {
  activeOrderQueryOptions,
  ordersRepository,
} from "@/features/orders/data/orders.repository";
import { TrackingScreen } from "@/features/tracking/components/TrackingScreen";
import { toTrackedOrder } from "@/features/tracking/data/tracking.repository";

const TITLE = "Gate Drop live tracking — PocketLoop";
const DESCRIPTION =
  "Follow your pooled campus order live: rider location, order timeline and your gate drop point.";

export const Route = createFileRoute("/gate-drop")({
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
  component: GateDropPage,
  errorComponent: GateDropError,
  notFoundComponent: () => (
    <p className="p-6 text-center text-body-md text-muted-foreground">Nothing to show here.</p>
  ),
});

function GateDropPage() {
  const { user, ready } = useAuth();
  const queryClient = useQueryClient();
  const orderQuery = useQuery({
    ...activeOrderQueryOptions(user?.id ?? ""),
    enabled: user !== null,
  });
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 5000);
    return () => window.clearInterval(timer);
  }, []);
  const cancel = useMutation({
    mutationFn: (orderId: string) => ordersRepository.cancelOrder(orderId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
        queryClient.invalidateQueries({ queryKey: ["pocket"] }),
        queryClient.invalidateQueries({ queryKey: ["instamart"] }),
      ]);
      toast.success("Order cancelled");
    },
    onError: (error) => toast.error(error.message),
  });

  if (!ready || (user && orderQuery.isPending)) {
    return (
      <p className="p-6 text-center text-body-md text-muted-foreground" role="status">
        Loading your order…
      </p>
    );
  }
  if (!user) {
    return (
      <EmptyPage
        navId="gate-drop"
        title="Track your Gate Drop"
        text="Sign in to follow your order from the kitchen to your campus gate."
        action={
          <>
            <SignInLink />
            <BrowseFoodLink />
          </>
        }
      />
    );
  }
  if (orderQuery.isError) {
    return (
      <EmptyPage
        navId="gate-drop"
        title="Couldn't load your order"
        text="Check your connection and try again."
        action={
          <button
            type="button"
            onClick={() => void orderQuery.refetch()}
            className="rounded-base bg-primary px-4 py-2 text-label-lg text-primary-foreground"
          >
            Try again
          </button>
        }
      />
    );
  }
  if (!orderQuery.data) {
    return (
      <EmptyPage
        navId="gate-drop"
        title="No order on the way"
        text="Place an order from a restaurant or the campus shop and follow it here."
        action={<BrowseFoodLink primary />}
      />
    );
  }
  const order = toTrackedOrder(orderQuery.data, now);
  return (
    <TrackingScreen
      order={order}
      cancelling={cancel.isPending}
      onCancel={() => cancel.mutate(order.id)}
    />
  );
}

function GateDropError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="font-display text-headline-sm text-foreground">Couldn't load your order</p>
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
