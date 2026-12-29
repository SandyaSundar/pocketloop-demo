import { createFileRoute, redirect } from "@tanstack/react-router";

// Passwords are now reset from the sign-in page; old links land on sign-in.
export const Route = createFileRoute("/reset-password")({
  beforeLoad: () => {
    throw redirect({ to: "/auth", statusCode: 301 });
  },
});
