import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { toast } from "sonner";

import { useAuth } from "@/features/account/auth-context";
import { menuQueryOptions } from "@/features/menu/data/menu.repository";
import type { MenuDish } from "@/features/menu/types";
import {
  activeOrderQueryOptions,
  ordersRepository,
} from "@/features/orders/data/orders.repository";
import { PoolScreen } from "@/features/pool/components/PoolScreen";
import { toPoolView } from "@/features/pool/data/pool.repository";

const TITLE = "Batch Pool — PocketLoop";
const DESCRIPTION =
  "Pool your campus order with other students: fill the seats and share the delivery.";

export const Route = createFileRoute("/pool")({
  loader: ({ context }) => context.queryClient.ensureQueryData(menuQueryOptions()),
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
  component: PoolPage,
  errorComponent: PoolError,
  notFoundComponent: () => (
    <p className="p-6 text-center text-body-md text-muted-foreground">Nothing to show here.</p>
  ),
});

function PoolPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: menu } = useSuspenseQuery(menuQueryOptions());
  const orderQuery = useQuery({
    ...activeOrderQueryOptions(user?.id ?? ""),
    enabled: user !== null,
  });
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["orders"] }),
      queryClient.invalidateQueries({ queryKey: ["pocket"] }),
    ]);
  const start = useMutation({
    mutationFn: (dish: MenuDish) =>
      ordersRepository.placeOrder({ items: [{ id: dish.id, qty: 1 }], pool: true, coupon: null }),
    onSuccess: async (_order, dish) => {
      await refresh();
      toast.success(`${dish.name} is in the pool`);
    },
    onError: (error) => toast.error(error.message),
  });
  const leave = useMutation({
    mutationFn: (orderId: string) => ordersRepository.cancelOrder(orderId),
    onSuccess: async () => {
      await refresh();
      toast.success("You left the pool");
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <PoolScreen
      pool={toPoolView(orderQuery.data ?? null)}
      menu={menu}
      signedIn={user !== null}
      busy={start.isPending || leave.isPending}
      onStart={(dish) => start.mutate(dish)}
      onLeave={(orderId) => leave.mutate(orderId)}
    />
  );
}

function PoolError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="font-display text-headline-sm text-foreground">Couldn't load your pool</p>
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
