"use client";

import {
  Animation,
  Button,
  Column,
  Heading,
  Icon,
  Input,
  Kbd,
  Row,
  Text,
} from "@once-ui-system/core";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { PortfolioContent } from "@/components/portfolio/portfolio-content";
import { commands, getSuggestions, resolveIntent, type Intent } from "@/lib/commands";

type Interaction = { id: number; query: string; intent: Intent | null };

function Response({ intent, run }: { intent: Intent | null; run: (query: string) => void }) {
  if (intent === null) {
    return <p>Try a suggested prompt or use /help to see what you can explore.</p>;
  }

  if (intent === "help") {
    return (
      <ul className="command-list">
        {Object.values(commands).map((command) => (
          <li key={command.shortcut}>
            <Button size="s" variant="secondary" onClick={() => run(command.shortcut)}>
              <code>{command.shortcut}</code>
            </Button>
            <span>{command.description}</span>
          </li>
        ))}
      </ul>
    );
  }

  return intent === "clear" ? null : <PortfolioContent section={intent} />;
}

export function CommandConsole({ intro }: { intro: ReactNode }) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const sequence = useRef(0);
  const draft = useRef("");
  const responseTitle = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState<Interaction[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [announcement, setAnnouncement] = useState("");
  const [showOverview, setShowOverview] = useState(false);
  const latest = showOverview ? undefined : history[0];

  useEffect(() => {
    if (latest && moveFocus.current) {
      moveFocus.current = false;
      responseTitle.current?.focus();
    }
  }, [latest]);

  function run(value: string, focusResponse = false) {
    const input = value.trim();
    if (!input) return;

    const intent = resolveIntent(input);
    setQuery("");
    setHistoryIndex(-1);
    draft.current = "";

    if (intent === "clear") {
      setHistory([]);
      setAnnouncement("Interaction history cleared.");
      inputRef.current?.focus();
      return;
    }

    moveFocus.current = focusResponse;
    const id = ++sequence.current;
    const entry = { id, query: input, intent };
    setHistory((previous) => [entry, ...previous]);
    setShowOverview(false);
    setAnnouncement(
      intent
        ? `Response ${id}: ${commands[intent].label}.`
        : `Response ${id}: Prompt not recognized. Try /help.`,
    );
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(query, window.matchMedia("(max-width: 680px)").matches);
  }

  function recall(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || !history.length) return;
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    if (historyIndex === -1 && event.key === "ArrowDown") return;

    event.preventDefault();
    if (historyIndex === -1) draft.current = query;
    const direction = event.key === "ArrowUp" ? 1 : -1;
    const index = Math.max(-1, Math.min(history.length - 1, historyIndex + direction));
    setHistoryIndex(index);
    setQuery(index === -1 ? draft.current : history[index].query);
  }

  return (
    <Column as="section" className="command-panel" id="explore" aria-label="Portfolio workspace">
      <div className="workspace-stage">
        {latest ? (
          <Animation
            key={latest.id}
            className="stage-reveal"
            fillWidth
            active
            fade={0.8}
            slideUp="6px"
            duration={220}
          >
            <article className="command-response">
              <Row gap="8" vertical="center" className="response-actions">
                <Text className="submitted-query">
                  {latest.intent ? commands[latest.intent].shortcut : latest.query}
                </Text>
                <Button
                  size="s"
                  variant="ghost"
                  prefixIcon="arrowLeft"
                  onClick={() => {
                    setShowOverview(true);
                    inputRef.current?.focus();
                  }}
                >
                  Overview
                </Button>
              </Row>
              <Heading as="h1" ref={responseTitle} tabIndex={-1} className="response-title">
                {latest.intent ? commands[latest.intent].label : "Prompt not recognized"}
              </Heading>
              <Response intent={latest.intent} run={(value) => run(value, true)} />
            </article>
          </Animation>
        ) : (
          intro
        )}
      </div>

      <Column className="command-dock" gap="16">
        <form className="command-form" onSubmit={submit}>
          <Icon name="terminal" size="m" className="command-symbol" aria-hidden="true" />
          <Input
            ref={inputRef}
            id={inputId}
            className="command-input"
            label="Portfolio command"
            placeholder="Ask about my work…"
            variant="ghost"
            size="xxs"
            value={query}
            onValueChange={(value) => {
              setQuery(value);
              setHistoryIndex(-1);
            }}
            onKeyDown={recall}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="send"
            maxLength={240}
          />
          <Kbd className="command-key" aria-hidden="true">
            Enter
          </Kbd>
          <Button
            className="command-submit"
            type="submit"
            disabled={!query.trim()}
            suffixIcon="arrowRight"
          >
            Send
          </Button>
        </form>
        <output className="sr-only">{announcement}</output>

        <Row className="prompt-line" gap="12" vertical="center">
          <Text className="suggestion-label">{latest ? "Explore next" : "Try a prompt"}</Text>
          <Row className="prompt-list" gap="8" wrap>
            {getSuggestions(latest?.intent).map((intent) => (
              <Button
                key={intent}
                size="s"
                variant="secondary"
                className="prompt-button"
                onClick={() => run(commands[intent].prompt, true)}
              >
                {commands[intent].prompt}
              </Button>
            ))}
          </Row>
        </Row>
        {history.length > 0 && (
          <details className="command-history">
            <summary>Interaction history ({history.length})</summary>
            <ul>
              {history.map((entry) => (
                <li key={entry.id}>
                  <Button
                    variant="ghost"
                    size="s"
                    onClick={() => {
                      setQuery(entry.query);
                      setHistoryIndex(-1);
                      inputRef.current?.focus();
                    }}
                  >
                    {entry.query}
                  </Button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </Column>
    </Column>
  );
}
