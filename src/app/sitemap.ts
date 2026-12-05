import type { MetadataRoute } from "next";
import { sections, sectionPath } from "@/components/portfolio/portfolio-content";
import { publishedProjects } from "@/content/portfolio";
import { isDeployPreview, siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl || isDeployPreview) return [];

  return [
    "/",
    ...sections.map(({ id }) => sectionPath(id)),
    ...publishedProjects.map(({ slug }) => `/projects/${slug}/`),
  ].map((path) => ({ url: new URL(path, siteUrl).href }));
}
