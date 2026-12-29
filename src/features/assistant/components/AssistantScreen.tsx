import { Link, useNavigate } from "@tanstack/react-router";
import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { BackButton } from "@/components/common/BackButton";
import { BrandPin } from "@/components/common/BrandPin";
import { MaterialIcon } from "@/components/common/MaterialIcon";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { ProfileButton } from "@/features/account/components/ProfileButton";
import { CartSheet } from "@/features/cart/CartSheet";
import { useCart } from "@/features/cart/cart-context";
import type { MenuDish } from "@/features/menu/types";
import type { WeeklyBudget } from "@/features/pocket/types";

import { dropChat } from "../chat-store";
import { createThread, deleteThread, getThreads, subscribeThreads } from "../threads";
import { ChatPanel } from "./ChatPanel";
import { ThreadSidebar } from "./ThreadSidebar";

interface AssistantScreenProps {
  threadId: string;
  menu: MenuDish[];
  budget: WeeklyBudget;
  /** Places a pooled order for the dish (or asks the student to sign in). */
  onSendToPool: (dish: MenuDish) => void;
}

/** Client-only: reads chat history from the browser. */
export function AssistantScreen({ threadId, menu, budget, onSendToPool }: AssistantScreenProps) {
  const threads = useSyncExternalStore(subscribeThreads, getThreads);
  const thread = threads.find((t) => t.id === threadId);
  const navigate = useNavigate();
  const cart = useCart();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const openThread = (id: string) =>
    navigate({ to: "/assistant/$threadId", params: { threadId: id }, replace: true });

  const newChat = () => {
    setSidebarOpen(false);
    void openThread(createThread().id);
  };

  const remove = (id: string) => {
    dropChat(id);
    deleteThread(id);
    if (id === threadId) void navigate({ to: "/assistant", replace: true });
  };

  const addToCart = (dish: MenuDish) => {
    cart.add({
      id: dish.id,
      venueId: dish.venueId,
      name: dish.name,
      restaurantName: dish.restaurantName,
      price: dish.price,
    });
    toast.success(`${dish.name} added to cart`, {
      action: { label: "View cart", onClick: () => setCartOpen(true) },
    });
  };

  const sendToPool = (dish: MenuDish) => onSendToPool(dish);

  const sidebar = (
    <ThreadSidebar
      threads={threads}
      activeId={threadId}
      budget={budget}
      onNewChat={newChat}
      onDelete={remove}
      onNavigate={() => setSidebarOpen(false)}
    />
  );

  return (
    <div className="flex h-dvh flex-col bg-linear-to-b from-pocket to-background text-foreground">
      <header className="shrink-0 border-b border-pocket-border bg-background">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-2 py-2.5 sm:px-4">
          <div className="flex min-w-0 items-center gap-1.5">
            <BackButton />
            <button
              type="button"
              aria-label="Open chat history"
              onClick={() => setSidebarOpen(true)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-pocket-border bg-pocket hover:bg-promo lg:hidden"
            >
              <MaterialIcon name="menu" className="text-[18px]" />
            </button>
            <Link to="/" className="flex min-w-0 items-center gap-1">
              <BrandPin className="h-7 w-7 rounded-sm max-[389px]:hidden" />
              <span className="truncate font-display text-label-lg text-primary">
                Swiggy <span className="text-promo-foreground">× PocketLoop</span>
              </span>
            </Link>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="hidden items-center gap-0.5 rounded-full border border-border px-2 py-1 text-label-sm whitespace-nowrap min-[420px]:inline-flex">
              <MaterialIcon name="location_on" className="text-[13px] text-muted-foreground" />
              Saveetha Gate
            </span>
            <ProfileButton />
          </div>
        </div>
      </header>

      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1">
        <aside className="hidden w-72 shrink-0 py-3 pl-4 lg:block">{sidebar}</aside>
        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          {thread ? (
            <ChatPanel
              key={thread.id}
              thread={thread}
              menu={menu}
              onAddToCart={addToCart}
              onSendToPool={sendToPool}
            />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <p className="font-display text-headline-sm">This chat isn't here</p>
              <p className="text-body-sm text-muted-foreground">
                It may have been deleted, or was started on another device.
              </p>
              <button
                type="button"
                onClick={newChat}
                className="rounded-base bg-primary px-3 py-2 text-label-lg text-primary-foreground"
              >
                Start a new chat
              </button>
            </div>
          )}
        </main>
      </div>

      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="w-[280px] p-3 pt-12">
          <SheetTitle className="sr-only">Chat history</SheetTitle>
          <SheetDescription className="sr-only">
            Past chats with PocketLoop AI and your budget.
          </SheetDescription>
          {sidebar}
        </SheetContent>
      </Sheet>
      <CartSheet open={cartOpen} onOpenChange={setCartOpen} />
    </div>
  );
}
