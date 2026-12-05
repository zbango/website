import "@once-ui-system/core/css/styles.css";
import "@once-ui-system/core/css/tokens.css";
import "./globals.css";
import "./portfolio.css";
import { LayoutProvider } from "@once-ui-system/core/next";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { absoluteUrl, isDeployPreview, siteTitle, siteUrl } from "@/lib/site";
import { profile } from "@/content/portfolio";
import { Atmosphere } from "@/components/layout/atmosphere";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: siteTitle,
  description: profile.introduction,
  icons: { icon: "/icon.png" },
  robots: isDeployPreview ? { index: false, follow: false } : undefined,
  alternates: siteUrl ? { canonical: "/" } : undefined,
  openGraph: {
    type: "website",
    locale: "en_US",
    title: siteTitle,
    description: profile.introduction,
    siteName: siteTitle,
    url: absoluteUrl("/"),
    images: siteUrl
      ? [{ url: "/social-card.png", width: 1200, height: 630, alt: siteTitle }]
      : undefined,
  },
  twitter: { card: siteUrl ? "summary_large_image" : "summary" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      data-neutral="dusk"
      data-brand="violet"
      data-accent="indigo"
      data-border="rounded"
      data-surface="translucent"
      data-transition="all"
    >
      <body>
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        <LayoutProvider>
          <Atmosphere />
          <SiteHeader />
          {children}
        </LayoutProvider>
      </body>
    </html>
  );
}
