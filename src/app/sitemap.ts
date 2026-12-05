import type { MetadataRoute } from "next";
import { projects } from "@/content/portfolio";
import { isDeployPreview, siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl || isDeployPreview) return [];

  return ["/", ...projects.map(({ slug }) => `/projects/${slug}/`)].map((path) => ({
    url: new URL(path, siteUrl).href,
  }));
}
