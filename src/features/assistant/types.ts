import type { UIMessage } from "ai";

export interface ShowMeals {
  intro: string;
  mealIds: string[];
}

export type AssistantMessage = UIMessage<
  never,
  never,
  { show_meals: { input: ShowMeals; output: ShowMeals } }
>;

export interface ChatThread {
  id: string;
  title: string;
  updatedAt: number;
  messages: AssistantMessage[];
}

/** Longest message a student can send. */
export const MAX_MESSAGE_LENGTH = 1000;
