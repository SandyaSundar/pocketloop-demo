import { beforeEach, describe, expect, it } from "vitest";

import {
  createThread,
  deleteThread,
  getThreads,
  openLatestThread,
  saveMessages,
} from "@/features/assistant/threads";
import type { ChatThread } from "@/features/assistant/types";
import { POOL_SEATS, canStartPool, formatCountdown, membersNeeded } from "@/features/pool/rules";

const sampleThread = (): ChatThread => ({
  id: "sample",
  title: "Sample chat",
  updatedAt: Date.now(),
  messages: [{ id: "u", role: "user", parts: [{ type: "text", text: "Veg lunch?" }] }],
});

describe("batch pool", () => {
  it("needs at least 3 of 6 members before the order can start", () => {
    expect(POOL_SEATS).toBe(6);
    expect(membersNeeded(1)).toBe(2);
    expect(canStartPool(2)).toBe(false);
    expect(canStartPool(3)).toBe(true);
  });

  it("counts a 15 minute window down to zero", () => {
    expect(formatCountdown(15 * 60 * 1000)).toBe("15:00");
    expect(formatCountdown(-500)).toBe("00:00");
  });
});

describe("saved assistant chats", () => {
  beforeEach(() => window.localStorage.clear());

  it("keeps past chats and names a new one after its first question", () => {
    openLatestThread(sampleThread);
    const thread = createThread();
    expect(createThread().id).toBe(thread.id);

    saveMessages(thread.id, [
      { id: "1", role: "user", parts: [{ type: "text", text: "Cheap dinner?" }] },
    ]);

    expect(getThreads().map((t) => t.title)).toContain("Cheap dinner?");
    expect(getThreads()).toHaveLength(2);
  });

  it("does not bring the example chat back after it is deleted", () => {
    const first = openLatestThread(sampleThread);
    deleteThread(first.id);
    expect(openLatestThread(sampleThread).messages).toHaveLength(0);
  });
});
