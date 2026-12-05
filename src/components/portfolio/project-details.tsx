import { Button, Column, Heading, Row, Tag, Text } from "@once-ui-system/core";
import Image from "next/image";
import type { Project } from "@/content/portfolio";

export function Technologies({ names }: { names: readonly string[] }) {
  return (
    <Row gap="8" wrap>
      {names.map((name) => (
        <Tag key={name} size="s" label={name} />
      ))}
    </Row>
  );
}

export function ProjectDetails({ project }: { project: Project }) {
  return (
    <Column className="project-details" gap="20">
      {project.status && (
        <div>
          <Tag tone="brand" size="s" label={project.status} />
        </div>
      )}
      <Text as="p">{project.description ?? project.summary ?? "A case study is pending."}</Text>
      {project.problem && (
        <Column gap="8">
          <Heading as="h2" variant="heading-strong-m">
            Problem
          </Heading>
          <Text as="p">{project.problem}</Text>
        </Column>
      )}
      {project.technologies?.length ? (
        <Column gap="8">
          <Heading as="h2" variant="heading-strong-m">
            Technologies
          </Heading>
          <Technologies names={project.technologies} />
        </Column>
      ) : null}
      {project.media?.map((item) => (
        <Image
          key={item.src}
          src={item.src}
          alt={item.alt}
          width={item.width}
          height={item.height}
        />
      ))}
      {(project.repository || project.demo) && (
        <Row gap="8" wrap>
          {project.repository && (
            <Button href={project.repository} variant="secondary">
              Repository ↗
            </Button>
          )}
          {project.demo && <Button href={project.demo}>Live demo ↗</Button>}
        </Row>
      )}
    </Column>
  );
}
