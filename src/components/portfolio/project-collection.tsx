"use client";

import { Button, Card, Dialog, Heading, Text } from "@once-ui-system/core";
import { useState, type MouseEvent } from "react";
import { projects, type Project } from "@/content/portfolio";
import { ProjectDetails, Technologies } from "./project-details";

export function ProjectCollection({ compact = false }: { compact?: boolean }) {
  const [active, setActive] = useState<Project | null>(null);

  function open(event: MouseEvent<HTMLElement>, project: Project) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
      return;
    event.preventDefault();
    setActive(project);
  }

  return (
    <>
      <div className={compact ? "project-grid compact" : "project-grid"}>
        {projects.map((project) => (
          <Card direction="column" gap="12" key={project.slug} className="project-card">
            {!compact && (
              <div className="project-art" data-project={project.slug} aria-hidden="true">
                <span>{project.name}</span>
              </div>
            )}
            <div className="project-card-body">
              <Heading as={compact ? "h4" : "h3"} variant="heading-strong-l">
                {project.name}
              </Heading>
              <Text as="p">{project.summary ?? "Case study pending."}</Text>
              {project.technologies && <Technologies names={project.technologies} />}
              <Button
                className="project-link"
                href={`/projects/${project.slug}/`}
                variant="tertiary"
                aria-label={`View ${project.name}`}
                onClick={(event) => open(event, project)}
              >
                View project <span aria-hidden="true">↗</span>
              </Button>
            </div>
          </Card>
        ))}
      </div>
      {active && (
        <Dialog open onClose={() => setActive(null)} title={active.name} className="project-dialog">
          <ProjectDetails project={active} />
          <Button href={`/projects/${active.slug}/`} variant="tertiary">
            Open full project page <span aria-hidden="true">↗</span>
          </Button>
        </Dialog>
      )}
    </>
  );
}
