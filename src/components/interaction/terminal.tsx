"use client";

import {
  Animation,
  Background,
  Button,
  Column,
  Heading,
  Icon,
  Input,
  Kbd,
  Mascot,
  Row,
  StatusIndicator,
  Text,
  useReducedMotion,
} from "@once-ui-system/core";
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { profile, publishedProjects, skills } from "@/content/portfolio";
import { commands, resolveTerminalCommand, type TerminalCommand } from "@/lib/commands";
import { useCommandPalette } from "./command-palette";
import { DeckRail } from "./deck-rail";
import { TerminalLetter, TerminalType } from "./terminal-motion";
import { responseTitle, TerminalResponse } from "./terminal-response";

const shortcuts = [
  { command: "/about", icon: "person", description: "About me and my work." },
  { command: "/projects", icon: "folder", description: "Browse published projects." },
  { command: "/skills", icon: "code", description: "Explore my technical toolkit." },
  { command: "/contact", icon: "mail", description: "Get in touch." },
] as const;
const skillCount = new Set(skills.flatMap((group) => group.items)).size;
const welcomeKey = "portfolio:v4:welcome";
const idleAfter = 45_000;
const effectLabel = {
  idle: "Ready for input",
  listening: "Listening",
  thinking: "Processing command",
  speaking: "Responding",
  sleeping: "Sleeping",
};
const acknowledgements = {
  help: "Here’s what you can explore.",
  about: "Here’s the short version.",
  projects: "Here are my published projects.",
  experience: "Here’s my professional focus.",
  skills: "Here’s what I work with.",
  now: "Here’s what I’m exploring now.",
  contact: "Let’s get in touch.",
  open: "Project details are ready.",
  clear: "",
} as const;

type Entry = { id: number; query: string; command: TerminalCommand | null };
type Playback = "welcome" | number | null;

function acknowledgement(command: TerminalCommand | null) {
  if (!command) return "I didn’t recognize that command.";
  if (command.intent === "open" && !command.project) return "Let’s find a project.";
  return acknowledgements[command.intent];
}

export function Terminal() {
  const input = useRef<HTMLInputElement>(null);
  const scrollback = useRef<HTMLElement>(null);
  const latestRow = useRef<HTMLDivElement>(null);
  const history = useRef<string[]>([]);
  const historyIndex = useRef(-1);
  const savedDraft = useRef("");
  const activity = useRef(() => {});
  const sequence = useRef(0);
  const welcomeSeen = useRef(false);
  const following = useRef(true);
  const userScrolling = useRef(false);
  const [draft, setDraft] = useState("");
  const [promptFocused, setPromptFocused] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const [sleeping, setSleeping] = useState(false);
  const [showJump, setShowJump] = useState(false);
  const [playback, setPlayback] = useState<Playback>(null);
  const [pending, startTransition] = useTransition();
  const { prefersReducedMotion } = useReducedMotion();
  const latest = entries.at(-1);
  const activePlayback = prefersReducedMotion ? null : playback;
  const palette = useCommandPalette(draft, run, completeDraft);
  const state = pending
    ? "thinking"
    : activePlayback !== null
      ? "speaking"
      : sleeping
        ? "sleeping"
        : promptFocused || draft
          ? "listening"
          : "idle";
  const mood =
    state === "sleeping" || draft || !latest
      ? "neutral"
      : latest.command && (latest.command.intent !== "open" || latest.command.project)
        ? "happy"
        : "confused";

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const frame = window.requestAnimationFrame(() => {
      if (welcomeSeen.current) return;
      welcomeSeen.current = true;
      let seen = false;
      try {
        seen = sessionStorage.getItem(welcomeKey) === "1";
        sessionStorage.setItem(welcomeKey, "1");
      } catch {}
      if (!seen && !media.matches && history.current.length === 0) setPlayback("welcome");
    });

    function stopMotion(event: MediaQueryListEvent) {
      if (event.matches) setPlayback(null);
    }

    media.addEventListener("change", stopMotion);
    return () => {
      window.cancelAnimationFrame(frame);
      media.removeEventListener("change", stopMotion);
    };
  }, []);

  const openPalette = useEffectEvent(() => {
    input.current?.focus({ preventScroll: true });
    palette.show();
  });

  useEffect(() => {
    function onShortcut(event: globalThis.KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.key.toLowerCase() !== "k")
        return;
      event.preventDefault();
      openPalette();
    }

    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, []);

  useEffect(() => {
    let lastActivity = Date.now();
    let timer: number | undefined;

    function sleepWhenIdle() {
      const remaining = idleAfter - (Date.now() - lastActivity);
      if (remaining <= 0) {
        timer = undefined;
        setSleeping(true);
      } else {
        timer = window.setTimeout(sleepWhenIdle, remaining);
      }
    }

    function wake() {
      lastActivity = Date.now();
      setSleeping(false);
      timer ??= window.setTimeout(sleepWhenIdle, idleAfter);
    }

    activity.current = wake;
    timer = window.setTimeout(sleepWhenIdle, idleAfter);
    window.addEventListener("pointermove", wake, { passive: true });
    window.addEventListener("pointerdown", wake, { passive: true });
    window.addEventListener("keydown", wake);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", wake);
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("keydown", wake);
      activity.current = () => {};
    };
  }, []);

  useLayoutEffect(() => {
    const pane = scrollback.current;
    const row = latestRow.current;
    if (!latest || !pane || !row) return;
    if (!following.current) {
      setShowJump(true);
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      if (following.current) pane.scrollTop = row.offsetTop;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [latest]);

  function trackUserScroll() {
    userScrolling.current = true;
  }

  function updateScrollPosition() {
    if (!userScrolling.current) return;
    const pane = scrollback.current;
    const row = latestRow.current;
    if (!pane || !row) return;
    following.current =
      pane.scrollTop >= row.offsetTop - 12 ||
      pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 8;
    setShowJump(!following.current);
  }

  function jumpToLatest() {
    const pane = scrollback.current;
    const row = latestRow.current;
    if (!pane || !row) return;
    following.current = true;
    userScrolling.current = false;
    setShowJump(false);
    pane.scrollTop = row.offsetTop;
    input.current?.focus({ preventScroll: true });
  }

  function finish(id: Exclude<Playback, null>) {
    setPlayback((current) => (current === id ? null : current));
  }

  function completeDraft(value: string) {
    activity.current();
    userScrolling.current = false;
    setDraft(value);
    historyIndex.current = -1;
  }

  function changeDraft(value: string) {
    palette.onDraftChange(value);
    completeDraft(value);
  }

  function run(value: string) {
    const query = value.trim();
    if (!query) return;
    activity.current();
    userScrolling.current = false;
    history.current.unshift(query);
    historyIndex.current = -1;
    savedDraft.current = "";
    palette.close();
    setDraft("");
    setPlayback(null);

    if (window.matchMedia("(pointer: fine)").matches) {
      input.current?.focus({ preventScroll: true });
    }

    startTransition(() => {
      const command = resolveTerminalCommand(query);
      if (command?.intent === "clear") {
        setEntries([]);
        following.current = true;
        setShowJump(false);
        setAnnouncement("Terminal output cleared.");
        return;
      }
      const id = ++sequence.current;
      setEntries((current) => [...current, { id, query, command }]);
      if (!prefersReducedMotion && following.current) setPlayback(id);
      setAnnouncement(`Result ${id}. ${responseTitle(command)}.`);
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(draft);
  }

  function onPromptKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || palette.onKeyDown(event)) return;

    if (event.key === "Escape" && activePlayback !== null) {
      event.preventDefault();
      setPlayback(null);
      return;
    }

    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    if (!history.current.length || (event.key === "ArrowDown" && historyIndex.current < 0)) return;

    event.preventDefault();
    if (historyIndex.current < 0) savedDraft.current = draft;
    const step = event.key === "ArrowUp" ? 1 : -1;
    const index = Math.min(history.current.length - 1, Math.max(-1, historyIndex.current + step));
    historyIndex.current = index;
    setDraft(index < 0 ? savedDraft.current : history.current[index]);
  }

  return (
    <Column
      as="section"
      className="terminal-window"
      aria-label="Steven Tabango's portfolio terminal"
      data-has-output={entries.length > 0}
    >
      <header className="deck-header">
        <a className="deck-brand" href="/">
          <span className="deck-mark" aria-hidden="true">
            ST
          </span>
          <span>{profile.handle} / portfolio</span>
        </a>
        <nav className="deck-navigation" aria-label="Portfolio sections">
          <a href="/" aria-current="page">
            <StatusIndicator tone="brand" size="s" aria-hidden="true" /> Terminal
          </a>
          <a href="/portfolio/projects/">Projects</a>
          <a href="/portfolio/skills/">Skills</a>
          <a href="/portfolio/contact/">Contact</a>
        </nav>
        <Icon name="terminal" size="m" aria-hidden="true" className="deck-header-icon" />
      </header>

      <div className="deck-layout">
        <div className="deck-globe" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <Column as="aside" className="deck-operator" aria-labelledby="operator-title" tabIndex={0}>
          <h2 className="deck-label" id="operator-title">
            Operator
          </h2>
          <div className="terminal-welcome">
            <div className="deck-portrait">
              <div className="terminal-mascot-light" aria-hidden="true">
                <Background
                  position="absolute"
                  gradient={{
                    display: true,
                    x: "45%",
                    y: "50%",
                    width: "53%",
                    height: "68%",
                    colorStart: "#376551",
                    colorEnd: "transparent",
                    opacity: 50,
                  }}
                  mask={{ x: "46%", y: "48%", radius: "160px" }}
                />
              </div>
              <div className="terminal-character" data-state={state} data-mood={mood}>
                <Mascot
                  size="var(--terminal-mascot-size)"
                  color="#90c8aa"
                  roundness={0.43}
                  aspect={1.04}
                  surface="matte"
                  eyes="pill"
                  eyeSize={1.05}
                  eyeSpacing={1.08}
                  eyeColor="#1a3428"
                  mouth={state === "speaking" ? "line" : "none"}
                  level={state === "speaking" ? 0.24 : 0}
                  brows={false}
                  cheeks={false}
                  personality="calm"
                  effects={false}
                  poke={false}
                  state={state}
                  mood={mood}
                  lookAt="pointer"
                  aria-label={`Mint portfolio mascot, ${state}`}
                />
              </div>
              <span className="deck-portrait-corners" aria-hidden="true" />
            </div>
            <Column gap="8" className="terminal-greeting">
              <Text className="terminal-product">
                <TerminalLetter>PORTFOLIO.SYS</TerminalLetter>
              </Text>
              <Heading as="h1" className="terminal-heading">
                <TerminalType
                  text="Hey, stranger."
                  active={activePlayback === "welcome"}
                  charDuration={58}
                  onFinish={() => finish("welcome")}
                />
              </Heading>
              <Text as="p" className="terminal-intro">
                I’m {profile.name}.{" "}
                <span>
                  {profile.headline} building full-stack applications and serverless systems.
                </span>
              </Text>
              <div className="deck-location">
                <Icon name="mapPin" size="xs" aria-hidden="true" /> {profile.location}
              </div>
              <Row gap="8" vertical="center" className="terminal-ready">
                <StatusIndicator tone="brand" size="m" aria-hidden="true" />
                <Text>{effectLabel[state]}</Text>
                {activePlayback !== null && (
                  <Button
                    size="s"
                    variant="ghost"
                    className="terminal-skip-animation"
                    onClick={() => {
                      setPlayback(null);
                      if (window.matchMedia("(pointer: fine)").matches)
                        input.current?.focus({ preventScroll: true });
                    }}
                  >
                    Skip animation
                  </Button>
                )}
              </Row>
            </Column>
          </div>
          <section className="deck-stats" aria-labelledby="deck-stats-title">
            <h2 className="deck-label" id="deck-stats-title">
              Portfolio status
            </h2>
            <dl>
              <div>
                <dt>Projects</dt>
                <dd>{publishedProjects.length}</dd>
              </div>
              <div>
                <dt>Skills</dt>
                <dd>{skillCount}</dd>
              </div>
              <div>
                <dt>Commands</dt>
                <dd>{Object.keys(commands).length}</dd>
              </div>
            </dl>
          </section>
        </Column>

        <Column className="deck-console">
          <div className="deck-console-header">
            <span>
              <Icon name="terminal" size="s" aria-hidden="true" /> Command Deck
            </span>
          </div>
          <Column className="terminal-content" fillWidth>
            {entries.length === 0 && !palette.open && (
              <div className="deck-standby">
                <p className="deck-ready-line">
                  <StatusIndicator tone="brand" size="s" aria-hidden="true" /> Portfolio ready.
                </p>
                <p>
                  Type a command to explore, or press <Kbd keys="mod+k" /> to open the command
                  palette.
                </p>
                <code>
                  <span>{profile.handle}@portfolio</span>:~$
                </code>
              </div>
            )}
            {entries.length > 0 && (
              <Column
                as="section"
                ref={scrollback}
                className="terminal-output"
                aria-label="Terminal output"
                tabIndex={0}
                onScroll={updateScrollPosition}
                onWheel={trackUserScroll}
                onTouchMove={trackUserScroll}
                onPointerDown={(event) => {
                  const pane = event.currentTarget;
                  if (
                    event.button === 1 ||
                    event.clientX >= pane.getBoundingClientRect().right - 12
                  ) {
                    trackUserScroll();
                  }
                }}
                onKeyDown={(event) => {
                  if (
                    ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(
                      event.key,
                    )
                  ) {
                    trackUserScroll();
                  }
                }}
              >
                {entries.map((entry) => {
                  const title = responseTitle(entry.command);
                  const animateHeading =
                    entry.command?.intent === "projects" ||
                    Boolean(entry.command?.intent === "open" && entry.command.project) ||
                    entry.command?.intent === "skills";
                  return (
                    <Animation
                      key={entry.id}
                      active
                      fillWidth
                      ref={entry.id === latest?.id ? latestRow : undefined}
                      fade={0.9}
                      slideUp="4px"
                      duration={160}
                      className="terminal-reveal"
                    >
                      <article className="terminal-entry">
                        <Text as="p" className="terminal-echo">
                          <span aria-hidden="true">❯</span> {entry.query}
                        </Text>
                        <Heading as="h2" variant="heading-strong-l">
                          <TerminalLetter enabled={animateHeading}>{title}</TerminalLetter>
                        </Heading>
                        <Text as="p" className="terminal-ack">
                          <TerminalType
                            text={acknowledgement(entry.command)}
                            active={activePlayback === entry.id}
                            onFinish={() => finish(entry.id)}
                          />
                        </Text>
                        <TerminalResponse command={entry.command} run={run} animateLabels />
                      </article>
                    </Animation>
                  );
                })}
              </Column>
            )}
            <output className="sr-only">{announcement}</output>

            <Column className="terminal-controls" gap={10}>
              {showJump && (
                <div className="terminal-jump">
                  <Button size="s" variant="secondary" onClick={jumpToLatest}>
                    Jump to latest
                  </Button>
                </div>
              )}
              <form className="terminal-prompt" onSubmit={submit} data-focused={promptFocused}>
                <span className="terminal-chevron" aria-hidden="true">
                  ❯
                </span>
                <Input
                  ref={input}
                  id="terminal-command"
                  className="terminal-input"
                  label="Portfolio command"
                  {...({
                    role: "combobox",
                    "aria-autocomplete": "list",
                    "aria-expanded": palette.open,
                    "aria-controls": palette.open ? palette.listId : undefined,
                    "aria-activedescendant": palette.activeId,
                  } as const)}
                  placeholder="Enter a command…"
                  variant="ghost"
                  size="xxs"
                  value={draft}
                  onValueChange={changeDraft}
                  onKeyDown={onPromptKey}
                  onFocus={() => {
                    setPromptFocused(true);
                    activity.current();
                  }}
                  onBlur={() => {
                    setPromptFocused(false);
                    palette.close();
                  }}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="go"
                  maxLength={240}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="s"
                  className="terminal-palette-toggle"
                  aria-expanded={palette.open}
                  onPointerDown={(event: PointerEvent<HTMLElement>) => event.preventDefault()}
                  onClick={() => {
                    if (window.matchMedia("(pointer: fine)").matches)
                      input.current?.focus({ preventScroll: true });
                    palette.toggle();
                  }}
                >
                  <Kbd keys="mod+k" aria-hidden="true" />
                  <span className="terminal-palette-toggle-label">Commands</span>
                </Button>
                <Button
                  className="terminal-enter"
                  type="submit"
                  variant="secondary"
                  size="m"
                  aria-label="Submit command"
                >
                  <Icon name="enter" size="s" aria-hidden="true" />
                </Button>
              </form>
              {palette.menu}
              <div className="terminal-shortcuts" aria-label="Command shortcuts">
                {shortcuts.map(({ command, icon, description }) => (
                  <Button
                    key={command}
                    type="button"
                    variant="secondary"
                    onClick={() => run(command)}
                  >
                    <span className="deck-action">
                      <Icon name={icon} size="s" aria-hidden="true" />
                      <strong>{command}</strong>
                      <span className="deck-action-description">{description}</span>
                    </span>
                  </Button>
                ))}
              </div>
            </Column>
            <section className="deck-recent" aria-labelledby="deck-recent-title">
              <h2 className="deck-label" id="deck-recent-title">
                Recent output
              </h2>
              {entries.length ? (
                <ul>
                  {entries
                    .slice(-3)
                    .reverse()
                    .map((entry) => (
                      <li key={entry.id}>
                        <code>{entry.query}</code>
                        <span aria-hidden="true">→</span>
                        <span>{responseTitle(entry.command)}</span>
                      </li>
                    ))}
                </ul>
              ) : (
                <p>Your latest commands will appear here.</p>
              )}
            </section>
          </Column>
        </Column>
        <DeckRail run={run} />
      </div>

      <footer className="terminal-footer">
        <Row gap="8" vertical="center">
          <StatusIndicator scheme="mint" size="m" aria-hidden="true" />
          <Text>Interactive session</Text>
        </Row>
        <span className="deck-footer-tip">
          Press <Kbd keys="mod+k" /> for the command palette
        </span>
        <a href="/portfolio/about/">
          Browse portfolio <Icon name="arrowUpRight" size="xs" aria-hidden="true" />
        </a>
      </footer>
    </Column>
  );
}
