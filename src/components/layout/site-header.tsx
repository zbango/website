import { Row } from "@once-ui-system/core";
import { profile } from "@/content/portfolio";
import { sections } from "@/components/portfolio/portfolio-content";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Row className="shell header-inner" vertical="center" horizontal="between">
        <a className="wordmark" href="/" aria-label={`${profile.name} home`}>
          <span className="monogram" aria-hidden="true">
            S
          </span>
          <span>{profile.name}</span>
        </a>
        <nav className="site-nav" aria-label="Portfolio sections">
          {sections.map(({ id, title }) => (
            <a key={id} href={`/#${id}`}>
              {title}
            </a>
          ))}
        </nav>
      </Row>
    </header>
  );
}
