import { Icon, Row } from "@once-ui-system/core";
import { profile } from "@/content/portfolio";
import { sections, sectionPath } from "@/components/portfolio/portfolio-content";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Row className="shell header-inner" vertical="center" horizontal="between">
        <a className="wordmark" href="/">
          <span className="monogram" aria-hidden="true">
            ST
          </span>
          <span>@{profile.handle}</span>
        </a>
        <nav className="site-nav" aria-label="Portfolio sections">
          {sections.map(({ id, title }) => (
            <a key={id} href={sectionPath(id)}>
              {title}
            </a>
          ))}
        </nav>
        <a className="header-source" href="https://github.com/zbango">
          GitHub <Icon name="arrowUpRight" size="xs" aria-hidden="true" />
        </a>
      </Row>
    </header>
  );
}
