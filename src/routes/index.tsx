import { createFileRoute } from "@tanstack/react-router";
import { Journey } from "@/components/coach/Journey";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Workforce Coach · Digital Marketing Assistant" },
      { name: "description", content: "Self-paced AI coaching that takes applicants from job description to certificate." },
      { property: "og:title", content: "Workforce Coach · Digital Marketing Assistant" },
      { property: "og:description", content: "Self-paced AI coaching that takes applicants from job description to certificate." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Journey,
});
