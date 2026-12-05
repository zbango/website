import type { MetadataRoute } from "next";
import { absoluteUrl, isDeployPreview } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", ...(isDeployPreview ? { disallow: "/" } : { allow: "/" }) },
    sitemap: isDeployPreview ? undefined : absoluteUrl("/sitemap.xml"),
  };
}
