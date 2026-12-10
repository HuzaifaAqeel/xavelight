import { createFileRoute } from "@tanstack/react-router";
import Layout from "@/site/Layout";
import About from "@/site/pages/About";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About | Xavelight" },
      { name: "description", content: "Discover how Xavelight connects performance marketing and AI automation for service businesses." },
      { property: "og:title", content: "About | Xavelight" },
      { property: "og:url", content: "https://xavelight.com/about" },
      { property: "og:description", content: "Discover how Xavelight connects performance marketing and AI automation for service businesses." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://xavelight.com/about" }],
  }),
  component: () => (
    <Layout>
      <About />
    </Layout>
  ),
});
