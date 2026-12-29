import { useChat } from "@ai-sdk/react";
import { useEffect, useRef, useState } from "react";

import mascot from "@/assets/discover/ask-ai-mascot.webp.asset.json";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { MaterialIcon, type MaterialIconName } from "@/components/common/MaterialIcon";
import type { MenuDish } from "@/features/menu/types";

import { getChat } from "../chat-store";
import { saveMessages } from "../threads";
import { MAX_MESSAGE_LENGTH, type AssistantMessage, type ChatThread } from "../types";
import { MealCard } from "./MealCard";

const SUGGESTIONS: { label: string; prompt: string; icon: MaterialIconName; tone: string }[] = [
  {
    label: "Combo for 3 < ₹350",
    prompt: "Find a combo for 3 friends under ₹350 in total.",
    icon: "ramen_dining",
    tone: "text-coin",
  },
  {
    label: "High-protein dinner",
    prompt: "Suggest a high-protein dinner near campus.",
    icon: "bolt",
    tone: "text-star",
  },
  {
    label: "Group Pool order",
    prompt: "How do I start a group pool order?",
    icon: "groups",
    tone: "text-pool",
  },
  {
    label: "+40 Dineout Coins",
    prompt: "How can I use my Swiggy Coins on a Dineout bill?",
    icon: "monetization_on",
    tone: "text-coin",
  },
];

interface ChatPanelProps {
  thread: ChatThread;
  menu: MenuDish[];
  onAddToCart: (dish: MenuDish) => void;
  onSendToPool: (dish: MenuDish) => void;
}

/** Transcript and composer for one thread. Mount with key={thread.id}. */
export function ChatPanel({ thread, menu, onAddToCart, onSendToPool }: ChatPanelProps) {
  const { messages, sendMessage, status, error, stop, regenerate, clearError } =
    useChat<AssistantMessage>({ chat: getChat(thread) });
  const [draft, setDraft] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (status !== "streaming") saveMessages(thread.id, messages);
  }, [thread.id, messages, status]);

  useEffect(() => {
    if (!busy) textareaRef.current?.focus({ preventScroll: true });
  }, [busy]);

  const send = (text: string) => {
    const clean = text.trim();
    if (!clean || busy) return;
    clearError();
    void sendMessage({ text: clean });
    setDraft("");
    textareaRef.current?.focus({ preventScroll: true });
  };

  const last = messages.at(-1);
  const waiting =
    status === "submitted" ||
    (status === "streaming" &&
      !last?.parts.some((p) => (p.type === "text" && p.text) || p.type === "tool-show_meals"));
  const unanswered = status === "ready" && last?.role === "user";

  const renderMeals = (mealIds: string[]) => (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {mealIds.map((id) => {
        const dish = menu.find((d) => d.id === id);
        return dish ? (
          <MealCard key={id} dish={dish} onAddToCart={onAddToCart} onSendToPool={onSendToPool} />
        ) : null;
      })}
    </div>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col px-3 pt-3 pb-2">
        <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-pocket-border bg-background shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              <h1 className="font-display text-title-sm">PocketLoop AI</h1>
              <span className="rounded-full border border-pocket-border bg-promo px-2.5 py-0.5 text-label-sm text-promo-foreground">
                Context: ≤ ₹120/meal • Veg/Egg
              </span>
            </div>
            <span className="text-label-sm text-muted-foreground">Student Assistant</span>
          </div>

          <Conversation>
            <ConversationContent className="gap-4 p-3">
              {messages.length === 0 && (
                <div className="flex flex-col items-center gap-2 py-8 text-center">
                  <img src={mascot.url} alt="" className="h-28 w-auto object-contain" />
                  <p className="font-display text-headline-sm">What are you craving?</p>
                  <p className="max-w-xs text-body-sm text-muted-foreground">
                    Ask for meals within your budget, combos for friends, or help with pools and
                    Dineout coins.
                  </p>
                </div>
              )}

              {messages.map((message) =>
                message.role === "user" ? (
                  <Message key={message.id} from="user" className="max-w-[88%]">
                    <MessageContent className="text-body-sm group-[.is-user]:rounded-xl group-[.is-user]:border group-[.is-user]:border-pocket-border group-[.is-user]:bg-promo group-[.is-user]:px-3 group-[.is-user]:py-2.5">
                      {message.parts.map((part, i) =>
                        part.type === "text" ? (
                          <p key={i} className="break-words whitespace-pre-wrap">
                            {part.text}
                          </p>
                        ) : null,
                      )}
                    </MessageContent>
                  </Message>
                ) : (
                  <Message key={message.id} from="assistant" className="max-w-full">
                    <div className="flex items-start gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-pocket-border bg-pocket p-0.5">
                        <img src={mascot.url} alt="PocketLoop AI" className="h-full w-auto" />
                      </span>
                      <MessageContent className="flex-1 gap-3 text-body-sm leading-relaxed">
                        {message.parts.map((part, i) => {
                          if (part.type === "text") {
                            return <MessageResponse key={i}>{part.text}</MessageResponse>;
                          }
                          if (part.type !== "tool-show_meals") return null;
                          if (part.state !== "output-available") {
                            return part.state === "output-error" ? (
                              <p key={i}>Couldn't load those meals.</p>
                            ) : (
                              <Shimmer key={i}>Picking meals…</Shimmer>
                            );
                          }
                          return (
                            <div key={i} className="flex flex-col gap-3">
                              <MessageResponse>{part.output.intro}</MessageResponse>
                              {renderMeals(part.output.mealIds)}
                            </div>
                          );
                        })}
                      </MessageContent>
                    </div>
                  </Message>
                ),
              )}

              {waiting && <Shimmer className="text-body-sm">Thinking…</Shimmer>}

              {(error || unanswered) && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-2 text-body-sm"
                >
                  <span className="min-w-0 flex-1">
                    {error ? error.message || "Something went wrong." : "No reply yet."}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      clearError();
                      void regenerate();
                    }}
                    className="rounded-base bg-primary px-3 py-1.5 text-label-lg text-primary-foreground"
                  >
                    Try again
                  </button>
                </div>
              )}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>
        </section>
      </div>

      <div className="flex shrink-0 flex-col gap-2 border-t border-pocket-border bg-background px-3 pt-2 pb-2.5">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {SUGGESTIONS.map((s) => (
            <button
              key={s.label}
              type="button"
              disabled={busy}
              onClick={() => send(s.prompt)}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-pocket-border bg-pocket px-2.5 py-1.5 text-label-sm disabled:opacity-50"
            >
              <MaterialIcon name={s.icon} filled className={`text-[13px] ${s.tone}`} />
              {s.label}
            </button>
          ))}
        </div>

        <PromptInput
          onSubmit={() => send(draft)}
          className="relative [&_[data-slot=input-group]]:rounded-3xl"
        >
          <PromptInputTextarea
            ref={textareaRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={MAX_MESSAGE_LENGTH}
            aria-label="Message PocketLoop AI"
            placeholder="Ask for ₹99 combos, pools, or food..."
            className="max-h-32 min-h-11 py-3 pr-12 pl-4 text-base md:text-sm"
          />
          <PromptInputSubmit
            status={status}
            onStop={stop}
            disabled={!busy && !draft.trim()}
            aria-label={busy ? "Stop reply" : "Send message"}
            className="absolute right-1.5 bottom-1.5 h-8 w-8 rounded-full"
          />
        </PromptInput>
        <p className="text-center text-label-sm text-muted-foreground">
          PocketLoop AI • Student Assistant
        </p>
      </div>
    </div>
  );
}
