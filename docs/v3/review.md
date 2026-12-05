# Portfolio V3 review

The terminal is the primary portfolio interface. The opening view follows the supplied reference and the approved [Gate A desktop capture](gate-a-1440x900.png). The implementation uses the compact titlebar, monospaced prompt, and scrollback conventions of terminal tools. [Claude Code interactive mode](https://code.claude.com/docs/en/interactive-mode) · [Codex developer commands](https://developers.openai.com/codex/cli/slash-commands)

## Final screenshots

| Viewport   | Opening view                             | After `/projects`                        | Inline `/open yahuar-kart`                           |
| ---------- | ---------------------------------------- | ---------------------------------------- | ---------------------------------------------------- |
| 1440 × 900 | [Terminal](gate-c/1440x900-terminal.png) | [Projects](gate-c/1440x900-projects.png) | [Project detail](gate-c/1440x900-project-detail.png) |
| 1280 × 800 | [Terminal](gate-c/1280x800-terminal.png) | [Projects](gate-c/1280x800-projects.png) | [Project detail](gate-c/1280x800-project-detail.png) |
| 390 × 844  | [Terminal](gate-c/390x844-terminal.png)  | [Projects](gate-c/390x844-projects.png)  | [Project detail](gate-c/390x844-project-detail.png)  |

## Behavior and design system

- The terminal uses Once UI Core 3.3.1, including `StyleScope`, `Mascot`, `Input`, `Button`, `Kbd`, `Animation`, and the existing portfolio components. The mint character is the native Mascot with its configurable silhouette, eyes, surface, mood, and gaze. [Once UI Mascot](https://docs.once-ui.com/modules/ai)
- The mascot follows the pointer, listens while a draft is entered, thinks while React renders a command result, and sleeps after 45 seconds of inactivity. A successful result gives it a happy expression, and an unresolved command or project gives it a confused expression. Reduced-motion settings keep the state feedback and remove the motion.
- The nine commands use a local, case-insensitive resolver with natural-language aliases. Tab completes slash commands and project names. Arrow keys recall submitted commands. `/clear` removes the transcript while preserving recall for the current visit.
- The terminal scrolls to the beginning of each new response. The prompt and shortcut controls stay outside the scrollback. The welcome area compacts after the first response to give the transcript more space.
- All published content remains accessible through **Browse portfolio** and the original project URLs. The terminal requires JavaScript for commands. Static pages remain available with JavaScript disabled.

## Verification

- Production static export, TypeScript, Oxlint, and Oxfmt passed.
- Vitest passed 34 tests. Playwright passed 23 Chromium tests across desktop and mobile emulation, covering command dispatch, input history, completion, scrolling, mascot states, reduced motion, touch, and static routes.
- Axe found zero WCAG-tagged violations in the tested opening and inline project states. Automated browser coverage uses Chromium with mobile emulation.
- The production export retains the Netlify publish directory and its eight public pages. Unverified work remains hidden. V3 is available locally for review.
