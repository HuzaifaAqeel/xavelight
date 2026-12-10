import { createFileRoute } from "@tanstack/react-router";
import AdminApp from "@/site/admin/AdminApp";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin | Xavelight" },
      { name: "description", content: "Manage Xavelight website content." },
      { property: "og:title", content: "Admin | Xavelight" },
      { property: "og:description", content: "Manage Xavelight website content." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminApp,
});
