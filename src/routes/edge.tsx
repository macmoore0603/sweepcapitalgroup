import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/edge")({
  beforeLoad: () => {
    throw redirect({ to: "/orb-checklist" });
  },
});
