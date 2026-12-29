import { Link } from "@tanstack/react-router";

import mascot from "@/assets/discover/ask-ai-mascot.webp.asset.json";
import { MaterialIcon } from "@/components/common/MaterialIcon";
import type { WeeklyBudget } from "@/features/pocket/types";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { ChatThread } from "../types";

interface ThreadSidebarProps {
  threads: ChatThread[];
  activeId: string;
  budget: WeeklyBudget;
  onNewChat: () => void;
  onDelete: (id: string) => void;
  onNavigate: () => void;
}

function dayLabel(timestamp: number): "Today" | "Yesterday" | "Earlier" {
  const today = new Date().setHours(0, 0, 0, 0);
  if (timestamp >= today) return "Today";
  return timestamp >= today - 24 * 60 * 60 * 1000 ? "Yesterday" : "Earlier";
}

export function ThreadSidebar({
  threads,
  activeId,
  budget,
  onNewChat,
  onDelete,
  onNavigate,
}: ThreadSidebarProps) {
  const left = Math.max(0, budget.cap - budget.spent);
  const usedPercent = budget.cap > 0 ? Math.min(100, (budget.spent / budget.cap) * 100) : 0;

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <button
        type="button"
        onClick={onNewChat}
        className="inline-flex items-center gap-2 rounded-lg bg-linear-to-r from-primary to-promo-foreground px-3 py-2.5 font-display text-title-sm text-primary-foreground shadow-xs hover:opacity-95"
      >
        <MaterialIcon name="edit_square" className="text-[18px]" />
        New Chat
      </button>

      <nav aria-label="Chat history" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
        {(["Today", "Yesterday", "Earlier"] as const).map((label) => {
          const group = threads.filter((t) => dayLabel(t.updatedAt) === label);
          if (group.length === 0) return null;
          return (
            <div key={label} className="flex flex-col gap-1">
              <h2 className="px-2 text-label-sm text-muted-foreground">{label}</h2>
              <ul className="flex flex-col gap-1">
                {group.map((thread) => (
                  <li
                    key={thread.id}
                    className={cn(
                      "flex items-center gap-1 rounded-md border",
                      thread.id === activeId
                        ? "border-pocket-border bg-promo"
                        : "border-transparent hover:bg-secondary",
                    )}
                  >
                    <Link
                      to="/assistant/$threadId"
                      params={{ threadId: thread.id }}
                      replace
                      onClick={onNavigate}
                      aria-current={thread.id === activeId ? "page" : undefined}
                      className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-2"
                    >
                      <MaterialIcon
                        name="chat_bubble"
                        className="shrink-0 text-[15px] text-muted-foreground"
                      />
                      <span className="truncate text-label-md">{thread.title}</span>
                    </Link>
                    <button
                      type="button"
                      aria-label={`Delete chat: ${thread.title}`}
                      onClick={() => onDelete(thread.id)}
                      className="mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-destructive"
                    >
                      <MaterialIcon name="delete" className="text-[15px]" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="flex shrink-0 flex-col gap-2 rounded-xl border border-pocket-border bg-background p-3 shadow-xs">
        <div className="flex h-24 items-center justify-center rounded-lg bg-pocket">
          <img src={mascot.url} alt="" className="h-24 w-auto object-contain" />
        </div>
        <p className="text-center font-display text-title-sm">PocketLoop AI</p>
        <div className="flex items-center justify-between gap-2">
          <span className="text-label-md">Budget Cap</span>
          <span className="rounded-full border border-pocket-border bg-pocket px-2 py-0.5 text-label-sm text-promo-foreground">
            Smart Assistant
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-linear-to-r from-primary to-pool"
            style={{ width: `${usedPercent}%` }}
          />
        </div>
        <div className="flex items-center justify-between gap-2 text-label-md tabular-nums">
          <span className="font-semibold text-promo-foreground">{formatRupees(left)} left</span>
          <span className="text-muted-foreground">{formatRupees(budget.cap)}</span>
        </div>
      </div>
    </div>
  );
}
