/**
 * Chat history, saved in this browser. Client-only: call these from effects,
 * event handlers or components rendered inside <ClientOnly>.
 */
import type { AssistantMessage, ChatThread } from "./types";

const STORAGE_KEY = "pocketloop.assistant.threads.v1";
const NEW_TITLE = "New chat";
const EMPTY: ChatThread[] = [];

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedThreads: ChatThread[] = EMPTY;

function isThread(value: unknown): value is ChatThread {
  const t = value as Partial<ChatThread> | null;
  return (
    typeof t?.id === "string" &&
    typeof t.title === "string" &&
    typeof t.updatedAt === "number" &&
    Array.isArray(t.messages)
  );
}

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return cachedRaw;
  }
}

/** Newest first. Returns the same array until the stored value changes. */
export function getThreads(): ChatThread[] {
  const raw = readRaw();
  if (raw === cachedRaw) return cachedThreads;
  cachedRaw = raw;
  try {
    const parsed: unknown = JSON.parse(raw ?? "[]");
    cachedThreads = Array.isArray(parsed)
      ? parsed.filter(isThread).sort((a, b) => b.updatedAt - a.updatedAt)
      : EMPTY;
  } catch {
    cachedThreads = EMPTY;
  }
  return cachedThreads;
}

function write(threads: ChatThread[]) {
  const sorted = [...threads].sort((a, b) => b.updatedAt - a.updatedAt);
  const raw = JSON.stringify(sorted);
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
  } catch {
    // Storage full or blocked: keep the chats for this visit only.
    cachedRaw = readRaw();
  }
  cachedThreads = sorted;
  listeners.forEach((listener) => listener());
}

export function subscribeThreads(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** Starts a chat, reusing an untouched one so empty chats don't pile up. */
export function createThread(): ChatThread {
  const threads = getThreads();
  const empty = threads.find((t) => t.messages.length === 0);
  if (empty) return empty;
  const thread: ChatThread = {
    id: crypto.randomUUID(),
    title: NEW_TITLE,
    updatedAt: Date.now(),
    messages: [],
  };
  write([thread, ...threads]);
  return thread;
}

/** The chat to open from "Ask AI". The example is added only on the very first visit. */
export function openLatestThread(firstVisit: () => ChatThread): ChatThread {
  const latest = getThreads()[0];
  if (latest) return latest;
  if (readRaw() !== null) return createThread();
  const thread = firstVisit();
  write([thread]);
  return thread;
}

export function saveMessages(id: string, messages: AssistantMessage[]) {
  const threads = getThreads();
  const thread = threads.find((t) => t.id === id);
  if (!thread || JSON.stringify(thread.messages) === JSON.stringify(messages)) return;

  const firstText = messages
    .find((m) => m.role === "user")
    ?.parts.find((part) => part.type === "text");
  const title =
    thread.title === NEW_TITLE && firstText?.type === "text"
      ? firstText.text.slice(0, 48)
      : thread.title;

  write(threads.map((t) => (t.id === id ? { ...t, title, messages, updatedAt: Date.now() } : t)));
}

export function deleteThread(id: string) {
  write(getThreads().filter((t) => t.id !== id));
}
