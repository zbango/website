# Portfolio V2 visual review

The comparison uses the original V1 production site as the baseline and the local V2 production export for all after captures. Chromium captured each image with the same viewport dimensions.

| Viewport   | Initial view                                                                | After the Projects command                                                    | After the Skills command           |
| ---------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------- |
| 1440 × 900 | [Before](before/1440x900-initial.jpg) · [After](after/1440x900-initial.jpg) | [Before](before/1440x900-projects.jpg) · [After](after/1440x900-projects.jpg) | [After](after/1440x900-skills.jpg) |
| 1280 × 800 | [Before](before/1280x800-initial.jpg) · [After](after/1280x800-initial.jpg) | [Before](before/1280x800-projects.jpg) · [After](after/1280x800-projects.jpg) | [After](after/1280x800-skills.jpg) |
| 390 × 844  | [Before](before/390x844-initial.jpg) · [After](after/390x844-initial.jpg)   | [Before](before/390x844-projects.jpg) · [After](after/390x844-projects.jpg)   | [After](after/390x844-skills.jpg)  |

Yahuar Kart opens in a desktop dialog and a bottom-aligned mobile panel. Both keep the current portfolio view in place. [Desktop preview](after/1440x900-project-preview.jpg) · [Mobile preview](after/390x844-project-preview.jpg)

## Reference and visual iteration

Once UI’s homepage emphasizes a single focal point with strong contrast between typefaces and restrained color washes. The docs and Effects gallery show how layered lighting can sit behind a simple composition. V2 applies those principles to an original violet, graphite, and silver palette. The first rendered pass exposed a narrow desktop result column and competition between the mobile headline and artwork. The final pass widened the results, separated the artwork from the headline, and treated the project preview as a distinct presentation. [Once UI homepage](https://once-ui.com/) · [Documentation](https://docs.once-ui.com/) · [Effects gallery](https://once-ui.com/effects) · [Background](https://docs.once-ui.com/components/background)

## Once UI adoption

The original used the Next.js LayoutProvider, layout and type primitives, inputs, buttons, cards, tags, and dialogs. V2 keeps those components and gives more of the presentation to the installed MIT-licensed Once UI Core 3.3.1.

| Component                                | Role in V2                                                                                                                            |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Background                               | A masked dot field and violet gradient give the stage depth. The featured project uses a second lighting treatment.                   |
| Animation                                | A short fade and vertical movement mark each command result. The media query removes the transition when reduced motion is requested. |
| Kbd, Input, Button, Icon                 | The command dock has a real Enter-key hint, a visible action, and a keyboard focus treatment.                                         |
| Card, Dialog, Tag, StatusIndicator       | Project previews expose verified status and technologies. The dialog handles Escape, focus trapping, and focus restoration.           |
| Heading, Text, Column, Row, theme tokens | The interface uses Once UI’s typography, layout primitives, dark violet theme, and semantic color roles.                              |

The installed Core export does not provide `RevealFx`, `TypeFx`, `BlobFx`, `GlitchFx` or `TiltFx`. Core `Animation` supplies the needed reveal. `Fade`, `HoverCard` and `SplitView` were evaluated. Background masks provide the fade, and the dialog exposes the preview through the same action on pointer, keyboard, and touch. A draggable split had no role in the portfolio. [Once UI Animation](https://docs.once-ui.com/components/animation) · [Once UI licensing](https://once-ui.com/license-agreement)

The [aperture artwork](../../public/portfolio-aperture.webp) was generated with built-in ImageGen and optimized to WebP. The prompt requested a solitary optical aperture of layered milled silver and smoky amethyst glass fins, photographed in three-quarter view against dark violet, with restrained lavender refraction and no text or interface. The [Yahuar Kart preview](../../public/projects/yahuar-kart.webp) is a screenshot of the public demo. Geist and Instrument Serif are served locally with their SIL Open Font License notices. [Yahuar Kart demo](https://zbango.github.io/yahuar-kart/) · [Font licenses](../../public/fonts/)

## Verification

- The production static export, TypeScript, Oxlint, and formatting checks passed.
- Vitest passed 26 tests. Playwright passed 14 Chromium desktop and mobile tests, covering all commands, history, suggestion focus, touch behavior, project previews, and navigation with JavaScript disabled.
- Axe found zero WCAG-tagged violations in the tested homepage and project-preview states.
- Lighthouse mobile simulation scored 97 for performance and 100 for accessibility, best practices, and SEO on the local production export.
- The sitemap and canonical URLs were verified against the eight static pages. Unfinished entries were absent from the exported HTML.

## Remaining limitations

Browser verification used Chromium desktop and mobile emulation. The command interface requires JavaScript, and ordinary navigation and case studies have their own static pages. Mentoria, Code Factory, and the employment timeline remain unpublished pending verified source material. The `/experience` command shows verified professional focus.
