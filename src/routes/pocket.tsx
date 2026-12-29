import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Link,
  createFileRoute,
  useCanGoBack,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { toast } from "sonner";

import { useAuth } from "@/features/account/auth-context";
import { parsePocketSearch, type PocketSearch } from "@/features/pocket/budget";
import { PocketScreen } from "@/features/pocket/components/PocketScreen";
import {
  emptyWallet,
  pocketRepository,
  pocketWalletQueryOptions,
} from "@/features/pocket/data/pocket.repository";

const TITLE = "Pocket Wallet — PocketLoop";
const DESCRIPTION =
  "Your weekly student budget, savings from pools and coupons, PocketCoins and foodie stickers.";

export const Route = createFileRoute("/pocket")({
  validateSearch: (search: Record<string, unknown>): PocketSearch => parsePocketSearch(search),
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
  component: PocketPage,
  errorComponent: PocketError,
  notFoundComponent: () => (
    <p className="p-6 text-center text-body-md text-muted-foreground">Nothing to show here.</p>
  ),
});

function PocketPage() {
  const { user, ready } = useAuth();
  const queryClient = useQueryClient();
  const walletQuery = useQuery({
    ...pocketWalletQueryOptions(user?.id ?? ""),
    enabled: user !== null,
  });
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const saveCap = useMutation({
    mutationFn: (cap: number) => pocketRepository.setWeeklyBudget(cap),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["pocket"] }),
        queryClient.invalidateQueries({ queryKey: ["profile"] }),
      ]);
      toast.success("Weekly budget updated");
    },
    onError: (error) => toast.error(error.message),
  });

  const noticeClass =
    "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-pocket-border bg-background px-3 py-2.5 text-body-sm shadow-xs";
  let notice: ReactNode = null;
  if (ready && !user) {
    notice = (
      <div className={noticeClass}>
        <span>Sign in to see your budget, savings and Loop Coins.</span>
        <Link
          to="/auth"
          className="rounded-base bg-primary px-3 py-1.5 text-label-lg text-primary-foreground"
        >
          Sign in
        </Link>
      </div>
    );
  } else if (walletQuery.isError) {
    notice = (
      <div className={noticeClass} role="alert">
        <span>Couldn't load your Pocket.</span>
        <button
          type="button"
          onClick={() => void walletQuery.refetch()}
          className="rounded-base bg-primary px-3 py-1.5 text-label-lg text-primary-foreground"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <PocketScreen
      wallet={walletQuery.data ?? emptyWallet(user?.name?.split(" ")[0])}
      notice={notice}
      tab={search.tab ?? "all"}
      onTabChange={(tab) =>
        navigate({
          to: ".",
          search: tab === "all" ? {} : { tab },
          replace: true,
          resetScroll: false,
        })
      }
      onBack={() => {
        if (canGoBack) router.history.back();
        else void router.navigate({ to: "/" });
      }}
      onSaveCap={(cap) => {
        if (user) saveCap.mutate(cap);
        else toast("Sign in to set your weekly budget");
      }}
    />
  );
}

function PocketError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="font-display text-headline-sm text-foreground">Couldn't load your Pocket</p>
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
