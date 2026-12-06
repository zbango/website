import { Background, StyleScope } from "@once-ui-system/core";
import type { Viewport } from "next";
import { Terminal } from "@/components/interaction/terminal";
import "./terminal.css";
import "./deck-rail.css";

export const viewport: Viewport = { interactiveWidget: "resizes-content" };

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
        <div className="terminal-atmosphere" aria-hidden="true">
          <Background
            position="absolute"
            gradient={{
              display: true,
              x: "43%",
              y: "4%",
              width: "66%",
              height: "74%",
              colorStart: "#264839",
              colorEnd: "transparent",
              opacity: 80,
            }}
            mask={{ x: "46%", y: "24%", radius: "min(78vw, 950px)" }}
          />
          <Background
            position="absolute"
            dots={{ display: true, size: "16", color: "#759681", opacity: 20 }}
            mask={{ x: "45%", y: "21%", radius: "min(72vw, 760px)" }}
          />
        </div>
        <Terminal />
      </StyleScope>
    </main>
  );
}
