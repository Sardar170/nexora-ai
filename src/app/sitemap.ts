import { siteConfig } from "@/lib/seo";

export default function sitemap() {
  const routes = ["", "/auth", "/auth/verify", "/auth/reset", "/dashboard", "/dashboard/employees", "/dashboard/knowledge", "/dashboard/automations", "/dashboard/marketplace", "/dashboard/billing"];
  return routes.map((route) => ({ url: `${siteConfig.url}${route}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: route === "" ? 1 : 0.7 }));
}
