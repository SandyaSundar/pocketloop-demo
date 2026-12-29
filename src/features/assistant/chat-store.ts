/**
 * One live chat per thread, kept outside React so a reply keeps arriving (and
 * gets saved) after the student moves to another page. Client-only.
 */
import { Chat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { supabase } from "@/integrations/supabase/client";

import { saveMessages } from "./threads";
import type { AssistantMessage, ChatThread } from "./types";

const chats = new Map<string, Chat<AssistantMessage>>();

export function getChat(thread: ChatThread): Chat<AssistantMessage> {
  let chat = chats.get(thread.id);
  if (!chat) {
    chat = new Chat<AssistantMessage>({
      id: thread.id,
      messages: thread.messages,
      transport: new DefaultChatTransport({
        api: "/api/chat",
        // Lets the server tell which student is asking.
        headers: async (): Promise<Record<string, string>> => {
          const { data } = await supabase.auth.getSession();
          const token = data.session?.access_token;
          return token ? { Authorization: `Bearer ${token}` } : {};
        },
      }),
      onFinish: ({ messages }) => saveMessages(thread.id, messages),
    });
    chats.set(thread.id, chat);
  }
  return chat;
}

export function dropChat(id: string) {
  void chats.get(id)?.stop();
  chats.delete(id);
}
