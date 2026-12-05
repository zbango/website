import { Button, Column, Heading } from "@once-ui-system/core";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectDetails } from "@/components/portfolio/project-details";
import { absoluteUrl, siteTitle, siteUrl } from "@/lib/site";
import { publishedProjects } from "@/content/portfolio";

export const dynamicParams = false;

export function generateStaticParams() {
  return publishedProjects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = publishedProjects.find((candidate) => candidate.slug === slug);
  if (!project) notFound();

  const title = `${project.name} · ${siteTitle}`;
  const description = project.summary;
  const path = `/projects/${slug}/`;

  return {
    title,
    description,
    alternates: siteUrl ? { canonical: path } : undefined,
    openGraph: {
      type: "website",
      locale: "en_US",
      title,
      description,
      siteName: siteTitle,
      url: absoluteUrl(path),
      images: siteUrl
        ? [{ url: "/social-card.png", width: 1200, height: 630, alt: siteTitle }]
        : undefined,
    },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = publishedProjects.find((candidate) => candidate.slug === slug);
  if (!project) notFound();

  return (
    <main id="main" tabIndex={-1} className="shell reader">
      <Column className="reader-inner" gap="24">
        <div>
          <Button href="/portfolio/projects/" variant="tertiary">
            ← All projects
          </Button>
        </div>
        <Heading as="h1" className="project-page-title">
          {project.name}
        </Heading>
        <ProjectDetails project={project} />
      </Column>
    </main>
  );
}
