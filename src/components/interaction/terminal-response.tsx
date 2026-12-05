import {
  Button,
  Card,
  Column,
  Grid,
  Heading,
  Icon,
  InlineCode,
  Row,
  Tag,
  Text,
  type IconName,
} from "@once-ui-system/core";
import { PortfolioContent } from "@/components/portfolio/portfolio-content";
import { ProjectDetails, Technologies } from "@/components/portfolio/project-details";
import { publishedProjects } from "@/content/portfolio";
import { commands, type TerminalCommand } from "@/lib/commands";
import { TerminalLetter } from "./terminal-motion";
import "./terminal-response.css";

const projectIcons: Partial<Record<string, IconName>> = {
  "zeus-gym": "dumbbell",
  "yahuar-kart": "car",
};

export function responseTitle(command: TerminalCommand | null) {
  if (!command) return "Command not found";
  if (command.intent === "open") return command.project?.name ?? "Open project";
  return commands[command.intent].label;
}

function ProjectChoices({
  run,
  animateLabels,
}: {
  run: (query: string) => void;
  animateLabels: boolean;
}) {
  return (
    <Grid columns={2} s={{ columns: 1 }} gap="12" fillWidth className="terminal-projects">
      {publishedProjects.map((project) => (
        <Card
          key={project.slug}
          fillWidth
          direction="column"
          gap="12"
          padding="16"
          radius="m"
          border="neutral-medium"
          className="terminal-project-card"
        >
          <Column gap="8">
            <Row gap="8" vertical="center" wrap className="terminal-project-meta">
              <Icon name={projectIcons[project.slug] ?? "folder"} size="s" aria-hidden="true" />
              {project.status && <Tag tone="brand" size="s" label={project.status} />}
            </Row>
            <Heading as="h3" variant="heading-strong-m" className="terminal-project-title">
              <TerminalLetter trigger="hover" enabled={animateLabels}>
                {project.name}
              </TerminalLetter>
            </Heading>
            <Text as="p" className="terminal-project-summary">
              {project.summary}
            </Text>
            {project.technologies && <Technologies names={project.technologies} />}
          </Column>
          <div className="terminal-project-action">
            <Button
              onClick={() => run(`/open ${project.slug}`)}
              size="s"
              variant="tertiary"
              suffixIcon="arrowRight"
            >
              Open {project.name}
            </Button>
          </div>
        </Card>
      ))}
    </Grid>
  );
}

export function TerminalResponse({
  command,
  run,
  animateLabels = true,
}: {
  command: TerminalCommand | null;
  run: (query: string) => void;
  animateLabels?: boolean;
}) {
  if (!command) {
    return (
      <Row gap="8" vertical="center" wrap>
        <Text>Try</Text>
        <Button size="s" variant="secondary" onClick={() => run("/help")}>
          /help
        </Button>
        <Text>for available commands.</Text>
      </Row>
    );
  }

  if (command.intent === "help") {
    return (
      <ul className="terminal-help">
        {Object.values(commands).map(({ shortcut, description }) => (
          <li key={shortcut}>
            <Button size="s" variant="secondary" onClick={() => run(shortcut)}>
              {shortcut === "/open" ? "/open [project]" : shortcut}
            </Button>
            <Text>{description}</Text>
          </li>
        ))}
      </ul>
    );
  }

  if (command.intent === "open") {
    const { project, argument } = command;
    if (project) {
      return (
        <Column gap="12" fillWidth className="terminal-open-detail">
          <ProjectDetails project={project} headingLevel="h3" />
          <div className="terminal-open-page">
            <Button
              href={`/projects/${project.slug}/`}
              variant="tertiary"
              suffixIcon="arrowUpRight"
            >
              Full project page
            </Button>
          </div>
        </Column>
      );
    }
    return (
      <Column gap="12" fillWidth>
        <Text as="p">
          {argument ? (
            <>
              No published project matches <InlineCode>{argument}</InlineCode>. Choose a project
              below.
            </>
          ) : (
            "Choose a project or enter its name after /open."
          )}
        </Text>
        <ProjectChoices run={run} animateLabels={animateLabels} />
      </Column>
    );
  }

  if (command.intent === "projects") {
    return <ProjectChoices run={run} animateLabels={animateLabels} />;
  }

  if (command.intent === "clear") return null;

  return (
    <div className="terminal-portfolio-section" data-section={command.intent}>
      <PortfolioContent section={command.intent} headingLevel="h3" />
    </div>
  );
}
