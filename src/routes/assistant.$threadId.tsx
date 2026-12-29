import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import {
  ClientOnly,
  createFileRoute,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { toast } from "sonner";

import { useAuth } from "@/features/account/auth-context";

import { menuQueryOptions } from "@/features/menu/data/menu.repository";
import type { MenuDish } from "@/features/menu/types";
import { ordersRepository } from "@/features/orders/data/orders.repository";
import { emptyWallet, pocketWalletQueryOptions } from "@/features/pocket/data/pocket.repository";

// Chat history and the chat UI are browser-only; keep them out of the server render.
const AssistantScreen = lazy(() =>
  import("@/features/assistant/components/AssistantScreen").then((m) => ({
    default: m.AssistantScreen,
  })),
);

const TITLE = "Ask AI — PocketLoop student assistant";
const DESCRIPTION =
  "Ask PocketLoop AI for campus meals within your budget, pool orders and Dineout coin tips.";

export const Route = createFileRoute("/assistant/$threadId")({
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
  component: AssistantPage,
  errorComponent: AssistantError,
  notFoundComponent: () => (
    <p className="p-6 text-center text-body-md text-muted-foreground">Nothing to show here.</p>
  ),
});

const loading = (
  <p className="p-6 text-center text-body-md text-muted-foreground" role="status">
    Opening PocketLoop AI…
  </p>
);

function AssistantPage() {
  const { threadId } = Route.useParams();
  const { data: menu } = useSuspenseQuery(menuQueryOptions());
  const { user } = useAuth();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const { data: wallet } = useQuery({
    ...pocketWalletQueryOptions(user?.id ?? ""),
    enabled: user !== null,
  });
  const pool = useMutation({
    mutationFn: (dish: MenuDish) =>
      ordersRepository.placeOrder({ items: [{ id: dish.id, qty: 1 }], pool: true, coupon: null }),
    onSuccess: async (_order, dish) => {
      await queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success(`${dish.name} sent to the pool`);
      void navigate({ to: "/pool" });
    },
    onError: (error) => toast.error(error.message),
  });
  const sendToPool = (dish: MenuDish) => {
    if (!user) {
      toast("Sign in to pool an order");
      void navigate({ to: "/auth" });
      return;
    }
    if (!pool.isPending) pool.mutate(dish);
  };

  return (
    <ClientOnly fallback={loading}>
      <Suspense fallback={loading}>
        <AssistantScreen
          threadId={threadId}
          menu={menu}
          budget={(wallet ?? emptyWallet()).budget}
          onSendToPool={sendToPool}
        />
      </Suspense>
    </ClientOnly>
  );
}

function AssistantError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="font-display text-headline-sm text-foreground">Couldn't open the assistant</p>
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
