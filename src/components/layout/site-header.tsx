import { Row } from "@once-ui-system/core";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Row className="shell header-inner" vertical="center" horizontal="between">
        <a className="wordmark" href="/" aria-label="Steven Tabango home">
          <span className="monogram" aria-hidden="true">
            S
          </span>
          <span>Steven Tabango</span>
        </a>
      </Row>
    </header>
  );
}
