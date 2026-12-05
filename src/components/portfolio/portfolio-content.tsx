import { Button, Column, Heading, Text } from "@once-ui-system/core";
import { contact, experience, now, profile, skills } from "@/content/portfolio";
import type { Intent } from "@/lib/commands";
import { ProjectCollection } from "./project-collection";
import { Technologies } from "./project-details";

export type PortfolioSection = Exclude<Intent, "help" | "clear" | "open">;

export const sections: ReadonlyArray<{ id: PortfolioSection; title: string }> = [
  { id: "about", title: "About" },
  { id: "projects", title: "Projects" },
  ...(experience.length ? [{ id: "experience", title: "Experience" } as const] : []),
  { id: "skills", title: "Skills" },
  { id: "now", title: "Now" },
  { id: "contact", title: "Contact" },
];

export function sectionPath(section: PortfolioSection) {
  return `/portfolio/${section}/`;
}

export function PortfolioContent({
  section,
  headingLevel = "h2",
}: {
  section: PortfolioSection;
  headingLevel?: "h2" | "h3";
}) {
  switch (section) {
    case "projects":
      return <ProjectCollection />;
    case "about":
      return (
        <Column className="section-copy" gap="12">
          <Text as="p">{profile.introduction}</Text>
          {profile.about.map((paragraph) => (
            <Text as="p" key={paragraph}>
              {paragraph}
            </Text>
          ))}
        </Column>
      );
    case "experience":
      return experience.length ? (
        <ol className="timeline">
          {experience.map((entry) => (
            <li key={`${entry.organization}-${entry.role}-${entry.start ?? ""}`}>
              <Heading as={headingLevel} variant="heading-strong-m">
                {entry.role} · {entry.organization}
              </Heading>
              {(entry.start || entry.end) && (
                <Text as="p">{[entry.start, entry.end].filter(Boolean).join(" – ")}</Text>
              )}
              <Text as="p">{entry.summary}</Text>
              {entry.highlights?.length ? (
                <ul>
                  {entry.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ol>
      ) : (
        <Column className="section-copy" gap="12">
          <Heading as={headingLevel} variant="heading-strong-m">
            {profile.headline}
          </Heading>
          {profile.about.map((paragraph) => (
            <Text as="p" key={paragraph}>
              {paragraph}
            </Text>
          ))}
        </Column>
      );
    case "skills":
      return (
        <div className="skills-grid">
          {skills.map((group) => (
            <Column key={group.title} className="skill-group" gap="12">
              <Heading as={headingLevel} variant="heading-strong-m">
                {group.title}
              </Heading>
              <Technologies names={group.items} />
            </Column>
          ))}
        </div>
      );
    case "now":
      return (
        <Column gap="16" className="section-copy">
          {now.map((item) => (
            <Column key={item.title} gap="8">
              <Heading as={headingLevel} variant="heading-strong-m">
                {item.title}
              </Heading>
              <Text as="p">{item.description}</Text>
            </Column>
          ))}
        </Column>
      );
    case "contact":
      return (
        <ul className="contact-list">
          {contact.map((link) => (
            <li key={link.href}>
              <Button href={link.href} variant="secondary" className="contact-link">
                <span>{link.label}</span>
                <span className="contact-detail">{link.detail}</span>
                <span aria-hidden="true">↗</span>
              </Button>
            </li>
          ))}
        </ul>
      );
  }
}
