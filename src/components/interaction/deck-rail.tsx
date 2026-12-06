import { Button, Column, Heading, Icon, Row, StatusIndicator, Text } from "@once-ui-system/core";
import Image from "next/image";
import { contact } from "@/content/portfolio";
import { commands } from "@/lib/commands";

const quickLinkIcons = {
  GitHub: "code",
  LinkedIn: "briefcase",
  Email: "mail",
} as const;

const hints = [
  [commands.help.shortcut, "Show all commands"],
  [commands.about.shortcut, "About me"],
  [commands.projects.shortcut, "Browse projects"],
  [commands.skills.shortcut, "Technical skills"],
  [commands.contact.shortcut, "Get in touch"],
  [commands.clear.shortcut, "Clear the terminal"],
] as const;

export function DeckRail({ run }: { run: (value: string) => void }) {
  return (
    <aside className="deck-rail" aria-label="Portfolio resources">
      <section className="deck-rail-panel" aria-labelledby="deck-current-project">
        <Heading as="h2" id="deck-current-project" className="deck-rail-heading">
          <Icon name="folder" size="xs" aria-hidden="true" />
          Current project
        </Heading>
        <div className="deck-feature">
          <div className="deck-feature-visual" aria-hidden="true">
            <span />
            <span />
            <span />
            <Image src="/icon.png" alt="" width={64} height={64} loading="eager" />
          </div>
          <Column gap="4" className="deck-feature-text">
            <Heading as="h3" className="deck-feature-title">
              Command Deck
            </Heading>
            <Text as="p">An interactive terminal for my portfolio.</Text>
            <Row className="deck-feature-tools" vertical="center" horizontal="between">
              <a className="deck-live" href="https://steven-tabango.netlify.app/">
                <StatusIndicator tone="brand" size="s" aria-hidden="true" />
                Live site
              </a>
              <a
                className="deck-source"
                href="https://github.com/zbango/website"
                aria-label="Command Deck source code"
              >
                <Icon name="arrowUpRight" size="s" aria-hidden="true" />
              </a>
            </Row>
          </Column>
        </div>
      </section>

      <section className="deck-rail-panel" aria-labelledby="deck-quick-links">
        <Heading as="h2" id="deck-quick-links" className="deck-rail-heading">
          <Icon name="link" size="xs" aria-hidden="true" />
          Quick links
        </Heading>
        <ul className="deck-quick-links">
          {contact.map((item) => (
            <li key={item.href}>
              <a href={item.href}>
                <Icon
                  name={quickLinkIcons[item.label as keyof typeof quickLinkIcons] ?? "link"}
                  size="s"
                  aria-hidden="true"
                />
                <span>{item.label}</span>
                <Icon name="arrowUpRight" size="xs" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="deck-rail-panel" aria-labelledby="deck-command-hints">
        <Heading as="h2" id="deck-command-hints" className="deck-rail-heading">
          <Icon name="terminal" size="xs" aria-hidden="true" />
          Command hints
        </Heading>
        <ul className="deck-hints">
          {hints.map(([command, description]) => (
            <li key={command}>
              <Button type="button" size="s" variant="secondary" onClick={() => run(command)}>
                {command}
              </Button>
              <span>{description}</span>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}
