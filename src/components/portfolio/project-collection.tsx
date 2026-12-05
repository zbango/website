"use client";

import {
  Background,
  Button,
  Card,
  Column,
  Dialog,
  Heading,
  Icon,
  Row,
  StatusIndicator,
  Text,
} from "@once-ui-system/core";
import Image from "next/image";
import { useState, type MouseEvent } from "react";
import { publishedProjects, type PublishedProject } from "@/content/portfolio";
import { ProjectDetails, Technologies } from "./project-details";

export function ProjectCollection() {
  const [active, setActive] = useState<PublishedProject | null>(null);
  const featured =
    publishedProjects.find(({ slug }) => slug === "yahuar-kart") ?? publishedProjects[0];
  const ordered = featured
    ? [featured, ...publishedProjects.filter((project) => project !== featured)]
    : [];

  function open(event: MouseEvent<HTMLElement>, project: PublishedProject) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
      return;
    event.preventDefault();
    setActive(project);
  }

  return (
    <>
      <div className="project-list">
        {ordered.map((project) => {
          const media = project === featured ? project.media?.[0] : undefined;
          return (
            <Card
              key={project.slug}
              className={project === featured ? "project-entry project-featured" : "project-entry"}
              fillWidth
            >
              {project === featured && (
                <Background
                  position="absolute"
                  className="project-light"
                  aria-hidden="true"
                  gradient={{
                    display: true,
                    x: "91%",
                    y: "45%",
                    width: "60%",
                    height: "115%",
                    colorStart: "#362850",
                    colorEnd: "transparent",
                  }}
                  lines={{
                    display: true,
                    size: "16",
                    angle: -32,
                    color: "brand-on-background-weak",
                    opacity: 10,
                  }}
                  mask={{ x: "95%", y: "55%", radius: "62%" }}
                />
              )}
              <Column className="project-description" gap="8">
                {project.status && (
                  <Row gap="8" vertical="center" className="project-status">
                    <StatusIndicator tone="brand" size="s" />
                    <Text>{project.status}</Text>
                  </Row>
                )}
                <Heading as="h2" className="project-entry-title">
                  {project.name}
                </Heading>
                <Text as="p">{project.summary}</Text>
                {project.technologies && <Technologies names={project.technologies} />}
              </Column>
              {media && (
                <Image
                  className="project-thumbnail"
                  src={media.src}
                  alt={media.alt}
                  width={media.width}
                  height={media.height}
                />
              )}
              <Button
                className="project-link"
                href={`/projects/${project.slug}/`}
                variant={project === featured ? "secondary" : "tertiary"}
                onClick={(event) => open(event, project)}
              >
                View {project.name} <Icon name="arrowUpRight" size="xs" aria-hidden="true" />
              </Button>
            </Card>
          );
        })}
      </div>
      {active && (
        <Dialog open onClose={() => setActive(null)} title={active.name}>
          <ProjectDetails project={active} />
          <Button href={`/projects/${active.slug}/`} variant="tertiary" suffixIcon="arrowUpRight">
            Open full project page
          </Button>
        </Dialog>
      )}
    </>
  );
}
