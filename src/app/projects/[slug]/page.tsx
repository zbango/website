import { Button, Column, Heading } from "@once-ui-system/core";
import { notFound } from "next/navigation";
import { ProjectDetails } from "@/components/portfolio/project-details";
import { projects } from "@/content/portfolio";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((candidate) => candidate.slug === slug);
  if (!project) notFound();

  return (
    <main id="main" tabIndex={-1} className="shell project-page">
      <Column gap="24">
        <div>
          <Button href="/#projects" variant="tertiary">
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
