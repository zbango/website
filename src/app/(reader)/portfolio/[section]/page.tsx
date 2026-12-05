import { Button, Column, Heading } from "@once-ui-system/core";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortfolioContent, sections, sectionPath } from "@/components/portfolio/portfolio-content";
import { commands } from "@/lib/commands";
import { absoluteUrl, siteTitle, siteUrl } from "@/lib/site";

type SectionPageProps = { params: Promise<{ section: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return sections.map(({ id }) => ({ section: id }));
}

async function getSection({ params }: SectionPageProps) {
  const { section } = await params;
  const entry = sections.find(({ id }) => id === section);
  if (!entry) notFound();
  return entry;
}

export async function generateMetadata(props: SectionPageProps): Promise<Metadata> {
  const { id, title } = await getSection(props);
  const path = sectionPath(id);
  const pageTitle = `${title} · ${siteTitle}`;
  const description = commands[id].description;

  return {
    title: pageTitle,
    description,
    alternates: siteUrl ? { canonical: path } : undefined,
    openGraph: {
      type: "website",
      title: pageTitle,
      description,
      siteName: siteTitle,
      url: absoluteUrl(path),
    },
  };
}

export default async function SectionPage(props: SectionPageProps) {
  const { id, title } = await getSection(props);
  return (
    <main id="main" className="shell reader" tabIndex={-1}>
      <Column className="reader-inner" gap="32">
        <div>
          <Button href="/" variant="tertiary" prefixIcon="arrowLeft">
            Portfolio home
          </Button>
        </div>
        <Heading as="h1" className="project-page-title">
          {title}
        </Heading>
        <PortfolioContent section={id} />
      </Column>
    </main>
  );
}
