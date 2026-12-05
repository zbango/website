import { profile } from "@/content/portfolio";

const origin =
  process.env.SITE_URL || (process.env.NETLIFY === "true" ? process.env.URL : undefined);
export const siteUrl = origin ? new URL(origin) : undefined;
export const isDeployPreview =
  process.env.NETLIFY === "true" && process.env.CONTEXT !== "production";
export const siteTitle = `${profile.name} · Portfolio`;

export function absoluteUrl(path: string) {
  return siteUrl ? new URL(path, siteUrl).href : undefined;
}
