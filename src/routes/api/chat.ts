import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      // Open to signed-out visitors too; personal details are added only for the
      // signed-in student, read from their session on the server. Input size is bounded.
      POST: async ({ request }) => {
        const { handleChat } = await import("@/lib/assistant.server");
        return handleChat(request);
      },
    },
  },
});
