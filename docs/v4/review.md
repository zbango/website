# Portfolio V4 review

V4 keeps the V3 terminal and native mascot. The terminal fills the available viewport height with a small outer inset and retains a 1060px maximum width. Short responses keep the prompt directly beneath them, and longer transcripts scroll inside the frame. The titlebar is shorter, the startup log is gone, and the prompt stays directly below the scrollback. On mobile, the prompt and palette fit a reduced-height viewport.

## Visual evidence

| Viewport   | Welcome                                     | Command palette                             | Projects                                      | Project detail                                    | Skills                                    |
| ---------- | ------------------------------------------- | ------------------------------------------- | --------------------------------------------- | ------------------------------------------------- | ----------------------------------------- |
| 1440 × 900 | [Welcome](screenshots/1440x900-welcome.png) | [Palette](screenshots/1440x900-palette.png) | [Projects](screenshots/1440x900-projects.png) | [Detail](screenshots/1440x900-project-detail.png) | [Skills](screenshots/1440x900-skills.png) |
| 1280 × 800 | [Welcome](screenshots/1280x800-welcome.png) | [Palette](screenshots/1280x800-palette.png) | [Projects](screenshots/1280x800-projects.png) | [Detail](screenshots/1280x800-project-detail.png) | [Skills](screenshots/1280x800-skills.png) |
| 390 × 844  | [Welcome](screenshots/390x844-welcome.png)  | [Palette](screenshots/390x844-palette.png)  | [Projects](screenshots/390x844-projects.png)  | [Detail](screenshots/390x844-project-detail.png)  | [Skills](screenshots/390x844-skills.png)  |

The screenshots use reduced motion for readable stills. The [browser recording](interaction.mp4) shows normal motion, including the typed greeting, mascot gaze, palette keyboard navigation, project-title effects, and inline results.

## Design system and interaction

- Once UI Core 3.3.1 provides the native Mascot and Background. Masked gradients and a low-opacity dot field add depth behind the workspace. [Background](https://docs.once-ui.com/components/background)
- The official MIT-licensed Once UI Effects 3.4.0 package provides TypeFx and LetterFx. TypeFx plays the greeting once per browser tab session, then types short acknowledgments. Escape or **Skip animation** finishes the current text instantly. Rich results render immediately. LetterFx runs on the terminal identity, selected headings, and project titles. [TypeFx](https://docs.once-ui.com/effects/typeFx) · [LetterFx](https://docs.once-ui.com/effects/letterFx)
- The mascot follows pointer movement, reacts to focus and typing, and changes expression for successful and unsupported commands. Its speaking state follows text playback, while the thinking state follows React’s actual pending render.
- The command palette filters as you type. Arrow keys select, Enter executes, Tab completes, and Escape dismisses. It opens in the layout beneath the prompt. The terminal follows new output until you scroll back to earlier entries. **Jump to latest** resumes following.
- Projects, grouped technology tags, professional information, and external contact links use inline components. Existing project URLs and conventional navigation are available with JavaScript disabled.

## Verification and limits

The production export, TypeScript, Oxlint, Oxfmt, 34 unit tests, and 33 Playwright tests passed. Axe found zero WCAG-tagged violations in the tested terminal, palette, and inline project states. The 390 × 530 check simulates less usable height while the prompt is focused. Browser verification used Chromium desktop and mobile emulation.

V4 awaits visual approval before deployment.
