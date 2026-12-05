import { Column, Heading, Text } from "@once-ui-system/core";
import { CommandConsole } from "@/components/interaction/command-console";
import { PortfolioContent, sections } from "@/components/portfolio/portfolio-content";
import { profile } from "@/content/portfolio";

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="shell">
      <Column as="section" className="hero" gap="20">
        <Text className="eyebrow">{profile.headline}</Text>
        <Heading as="h1" className="hero-title">
          {profile.name.split(" ")[0]} <span>{profile.name.split(" ").slice(1).join(" ")}.</span>
        </Heading>
        <Text as="p" className="hero-copy">
          {profile.introduction}
        </Text>
        <div className="hero-orbits" aria-hidden="true">
          <span />
        </div>
      </Column>
      <CommandConsole />
      <div className="portfolio-sections">
        {sections.map(({ id, title }) => (
          <section key={id} id={id} className="portfolio-section" aria-labelledby={`${id}-title`}>
            <Heading as="h2" id={`${id}-title`} className="section-title">
              {title}
            </Heading>
            <PortfolioContent section={id} />
          </section>
        ))}
      </div>
      <footer className="site-footer">
        <a href="/">↑ Back to top</a>
        <span>{profile.name}</span>
      </footer>
    </main>
  );
}
