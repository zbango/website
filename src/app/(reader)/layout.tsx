import type { ReactNode } from "react";
import { Atmosphere } from "@/components/layout/atmosphere";
import { SiteHeader } from "@/components/layout/site-header";

export default function ReaderLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Atmosphere />
      <SiteHeader />
      {children}
    </>
  );
}
