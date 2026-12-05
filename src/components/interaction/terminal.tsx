"use client";

import {
  Animation,
  Button,
  Column,
  Heading,
  Icon,
  InlineCode,
  Input,
  Kbd,
  Mascot,
  Row,
  StatusIndicator,
  Text,
} from "@once-ui-system/core";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { getCompletions, resolveTerminalCommand, type TerminalCommand } from "@/lib/commands";
import { responseTitle, TerminalResponse } from "./terminal-response";

const shortcuts = ["/help", "/about", "/projects", "/skills", "/clear"];
const idleAfter = 45_000;
const effectLabel = {
  idle: "Ready for input",
  listening: "Listening",
  thinking: "Processing command",
  sleeping: "Sleeping",
};

type Entry = { id: number; query: string; command: TerminalCommand | null; focus: boolean };

export function Terminal() {
  const input = useRef<HTMLInputElement>(null);
  const scrollback = useRef<HTMLElement>(null);
  const latestHeading = useRef<HTMLHeadingElement>(null);
  const history = useRef<string[]>([]);
  const historyIndex = useRef(-1);
  const savedDraft = useRef("");
  const activity = useRef(() => {});
  const sequence = useRef(0);
  const [draft, setDraft] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [bootVisible, setBootVisible] = useState(true);
  const [announcement, setAnnouncement] = useState("");
  const [sleeping, setSleeping] = useState(false);
  const [pending, startTransition] = useTransition();
  const latest = entries.at(-1);
  const completions = getCompletions(draft).filter((choice) => choice !== draft);
  const canComplete = completions.length > 0 || draft.toLowerCase() === "/open";
  const state = pending ? "thinking" : sleeping ? "sleeping" : draft ? "listening" : "idle";
  const mood =
    state !== "idle" || !latest
      ? "neutral"
      : latest.command && (latest.command.intent !== "open" || latest.command.project)
        ? "happy"
        : "confused";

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
    const heading = latestHeading.current;
    if (!pane) return;
    if (!latest) {
      pane.scrollTop = 0;
      return;
    }
    if (!heading) return;
    const frame = window.requestAnimationFrame(() => {
      const row = heading.closest<HTMLElement>(".terminal-reveal");
      if (row) pane.scrollTop = row.offsetTop;
      if (latest.focus) heading.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [latest]);

  function changeDraft(value: string) {
    activity.current();
    setDraft(value);
    historyIndex.current = -1;
  }

  function run(value: string, focus = false) {
    const query = value.trim();
    if (!query) return;
    activity.current();
    history.current.unshift(query);
    historyIndex.current = -1;
    savedDraft.current = "";
    setDraft("");

    startTransition(() => {
      const command = resolveTerminalCommand(query);
      if (command?.intent === "clear") {
        setEntries([]);
        setBootVisible(false);
        setAnnouncement("Terminal output cleared.");
        if (focus) input.current?.focus();
        return;
      }
      const id = ++sequence.current;
      setEntries((current) => [...current, { id, query, command, focus }]);
      setAnnouncement(`Result ${id}. ${responseTitle(command)}.`);
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(draft);
  }

  function onPromptKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;

    if (
      event.key === "Tab" &&
      !event.shiftKey &&
      !event.ctrlKey &&
      !event.altKey &&
      !event.metaKey &&
      canComplete
    ) {
      event.preventDefault();
      changeDraft(draft.toLowerCase() === "/open" ? "/open " : completions[0]);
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
      <header className="terminal-titlebar">
        <Row gap="8" className="terminal-lights" aria-hidden="true">
          <span />
          <span />
          <span />
        </Row>
        <Text className="terminal-title">zbango — portfolio — terminal</Text>
        <Icon name="terminal" size="s" aria-hidden="true" />
      </header>

      <Column className="terminal-content" fillWidth>
        <div className="terminal-welcome">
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
              mouth="none"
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
          <Column gap="8" className="terminal-greeting">
            <Text className="terminal-product">PORTFOLIO.SYS</Text>
            <Heading as="h1" className="terminal-heading">
              Hey, stranger.
            </Heading>
            <Text as="p" className="terminal-intro">
              I’m Steven Tabango’s interactive portfolio. Ask about his work or enter a command.
            </Text>
            <Row gap="8" vertical="center" className="terminal-ready">
              <StatusIndicator tone="brand" size="l" aria-hidden="true" />
              <Text>{effectLabel[state]}</Text>
            </Row>
          </Column>
        </div>

        <Column
          as="section"
          ref={scrollback}
          className="terminal-output"
          aria-label="Terminal output"
          tabIndex={0}
        >
          {bootVisible && (
            <div className="terminal-boot-message">
              <ul className="terminal-boot">
                <li>
                  <span>[ OK ]</span> Portfolio initialized
                </li>
                <li>
                  <span>[ OK ]</span> Mascot ready
                </li>
              </ul>
              <Text as="p">
                Type <InlineCode>/help</InlineCode> to discover available commands.
              </Text>
            </div>
          )}
          {entries.map((entry) => (
            <Animation
              key={entry.id}
              active
              fillWidth
              fade={0.9}
              slideUp="4px"
              duration={160}
              className="terminal-reveal"
            >
              <article className="terminal-entry">
                <Text as="p" className="terminal-echo">
                  <span aria-hidden="true">❯</span> {entry.query}
                </Text>
                <Heading
                  as="h2"
                  variant="heading-strong-l"
                  ref={entry.id === latest?.id ? latestHeading : undefined}
                  tabIndex={-1}
                >
                  {responseTitle(entry.command)}
                </Heading>
                <TerminalResponse command={entry.command} run={(value) => run(value, true)} />
              </article>
            </Animation>
          ))}
        </Column>
        <output className="sr-only">{announcement}</output>

        <Column className="terminal-controls" gap="20">
          <form className="terminal-prompt" onSubmit={submit}>
            <span className="terminal-chevron" aria-hidden="true">
              ❯
            </span>
            <Input
              ref={input}
              id="terminal-command"
              className="terminal-input"
              label="Portfolio command"
              placeholder="Enter a command…"
              variant="ghost"
              size="xxs"
              value={draft}
              onValueChange={changeDraft}
              onKeyDown={onPromptKey}
              onFocus={() => activity.current()}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="go"
              maxLength={240}
            />
            {canComplete && <Kbd className="terminal-completion-key">Tab</Kbd>}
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
          <Row gap="8" wrap className="terminal-shortcuts" aria-label="Command shortcuts">
            {(completions.length && !shortcuts.includes(draft)
              ? completions.slice(0, 5)
              : shortcuts
            ).map((command) => (
              <Button
                key={command}
                type="button"
                size="s"
                variant="secondary"
                onClick={() => run(command)}
              >
                {command}
              </Button>
            ))}
          </Row>
        </Column>
      </Column>

      <footer className="terminal-footer">
        <Row gap="8" vertical="center">
          <StatusIndicator scheme="mint" size="m" aria-hidden="true" />
          <Text>Interactive session</Text>
        </Row>
        <a href="/portfolio/about/">
          Browse portfolio <Icon name="arrowUpRight" size="xs" aria-hidden="true" />
        </a>
      </footer>
    </Column>
  );
}
