import { createFileRoute } from "@tanstack/react-router";

import { ShopkeeperStockScreen } from "@/features/shopkeeper/components/ShopkeeperStockScreen";
import { parseStockSearch, type StockSearch } from "@/features/shopkeeper/rules";
import { ShopGate } from "@/features/shopkeeper/components/ShopGate";
import {
  shopkeeperRepository,
  toShelfStock,
} from "@/features/shopkeeper/data/shopkeeper.repository";
import { useShopAccess } from "@/features/shopkeeper/session";

const TITLE = "Shelf stock — PocketLoop Partner";
const DESCRIPTION = "See what is on your Swiggy shelves, spot low stock and request a restock.";

export const Route = createFileRoute("/shopkeeper/stock")({
  validateSearch: (search: Record<string, unknown>): StockSearch => parseStockSearch(search),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
  notFoundComponent: () => (
    <p className="p-6 text-center text-body-md text-muted-foreground">Nothing to show here.</p>
  ),
});

function Page() {
  const access = useShopAccess();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  if (access.status !== "ready") return <ShopGate access={access} />;
  return (
    <ShopkeeperStockScreen
      stock={toShelfStock(access.board)}
      search={search}
      onSearchChange={(next) =>
        navigate({ to: ".", search: next, replace: true, resetScroll: false })
      }
      onRequestRestock={async (itemId) => {
        await shopkeeperRepository.requestRestock(itemId);
        await access.refresh();
      }}
    />
  );
}
