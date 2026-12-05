import { StyleScope } from "@once-ui-system/core";
import { Terminal } from "@/components/interaction/terminal";
import "./terminal.css";

export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <StyleScope
        className="terminal-page"
        config={{
          theme: "dark",
          brandSeed: "#a1d6b8",
          accent: "emerald",
          neutral: "mint",
          border: "rounded",
          surface: "filled",
        }}
        fonts={{
          heading: "var(--terminal-font)",
          body: "var(--terminal-font)",
          label: "var(--terminal-font)",
          code: "var(--terminal-font)",
        }}
      >
        <Terminal />
      </StyleScope>
    </main>
  );
}
