import { Button, Card, Column, Heading, InlineCode, Text } from "@once-ui-system/core";
import { PortfolioContent } from "@/components/portfolio/portfolio-content";
import { ProjectDetails, Technologies } from "@/components/portfolio/project-details";
import { publishedProjects } from "@/content/portfolio";
import { commands, type TerminalCommand } from "@/lib/commands";

export function responseTitle(command: TerminalCommand | null) {
  if (!command) return "Command not found";
  if (command.intent === "open") return command.project?.name ?? "Open project";
  return commands[command.intent].label;
}

function ProjectChoices({ run }: { run: (query: string) => void }) {
  return (
    <div className="terminal-projects">
      {publishedProjects.map((project) => (
        <Card
          key={project.slug}
          fillWidth
          direction="column"
          gap="12"
          className="terminal-project-card"
        >
          <Column gap="8">
            <Heading as="h3" variant="heading-strong-m">
              {project.name}
            </Heading>
            <Text as="p">{project.summary}</Text>
            {project.technologies && <Technologies names={project.technologies} />}
          </Column>
          <div>
            <Button
              onClick={() => run(`/open ${project.slug}`)}
              size="s"
              variant="secondary"
              suffixIcon="arrowRight"
            >
              Open {project.name}
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}

export function TerminalResponse({
  command,
  run,
}: {
  command: TerminalCommand | null;
  run: (query: string) => void;
}) {
  if (!command) {
    return (
      <Text as="p">
        Try{" "}
        <Button size="s" variant="secondary" onClick={() => run("/help")}>
          /help
        </Button>{" "}
        for available commands.
      </Text>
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
        <Column gap="12" fillWidth>
          <ProjectDetails project={project} headingLevel="h3" />
          <div>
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
        <ProjectChoices run={run} />
      </Column>
    );
  }

  if (command.intent === "projects") return <ProjectChoices run={run} />;

  if (command.intent === "clear") return null;

  return <PortfolioContent section={command.intent} headingLevel="h3" />;
}
