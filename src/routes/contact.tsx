import { createFileRoute } from "@tanstack/react-router";
import Layout from "@/site/Layout";
import Contact from "@/site/pages/Contact";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact & Strategy Call | Xavelight" },
      { name: "description", content: "Send Xavelight an inquiry or request a free strategy call about performance marketing, AI follow-up, and your lead-to-booking journey." },
      { property: "og:title", content: "Contact & Strategy Call | Xavelight" },
      { property: "og:url", content: "https://xavelight.com/contact" },
      { property: "og:description", content: "Send an inquiry or choose your preferred date for a free strategy conversation with Xavelight." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://xavelight.com/contact" }],
  }),
  component: () => (
    <Layout>
      <Contact />
    </Layout>
  ),
});
