import "@once-ui-system/core/css/styles.css";
import "@once-ui-system/core/css/tokens.css";
import "./globals.css";
import "./portfolio.css";
import { LayoutProvider } from "@once-ui-system/core/next";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      data-neutral="slate"
      data-brand="red"
      data-accent="red"
      data-border="rounded"
      data-surface="translucent"
      data-transition="all"
    >
      <body>
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        <LayoutProvider>
          <SiteHeader />
          {children}
        </LayoutProvider>
      </body>
    </html>
  );
}
