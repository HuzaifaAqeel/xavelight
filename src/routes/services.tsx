import { createFileRoute } from "@tanstack/react-router";
import Layout from "@/site/Layout";
import Services from "@/site/pages/Services";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services | Xavelight" },
      { name: "description", content: "Explore performance marketing, AI voice agents, chatbots, websites, GoHighLevel, follow-up automation, ad audits, social media and AEO/GEO services." },
      { property: "og:title", content: "Services | Xavelight" },
      { property: "og:url", content: "https://xavelight.com/services" },
      { property: "og:description", content: "Explore performance marketing, AI voice agents, chatbots, websites, GoHighLevel, follow-up automation, ad audits, social media and AEO/GEO services." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://xavelight.com/services" }],
  }),
  component: () => (
    <Layout>
      <Services />
    </Layout>
  ),
});
