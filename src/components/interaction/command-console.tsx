"use client";

import { Button, Column, Heading, Input, Row, Text } from "@once-ui-system/core";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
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

  return intent === "clear" ? null : <PortfolioContent section={intent} compact />;
}

export function CommandConsole() {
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
  const latest = history[0];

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
    setHistory((previous) => [{ id, query: input, intent }, ...previous]);
    setAnnouncement(
      intent
        ? `Response ${id}: ${commands[intent].label}.`
        : `Response ${id}: Prompt not recognized. Try /help.`,
    );
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(query);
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
    <Column as="section" className="command-panel" id="explore" aria-labelledby="explore-title">
      <Row className="command-header" gap="12" vertical="center">
        <span className="command-mark" aria-hidden="true">
          ›_
        </span>
        <Heading as="h2" id="explore-title" className="command-title">
          Explore the portfolio
        </Heading>
      </Row>
      <Column className="command-body" gap="20">
        <form className="command-form" onSubmit={submit}>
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
          <Button className="command-submit" type="submit" disabled={!query.trim()}>
            Send <span aria-hidden="true">↑</span>
          </Button>
        </form>
        <output className="sr-only">{announcement}</output>
        {latest && (
          <article className="command-response" key={latest.id}>
            <Text as="p" className="submitted-query">
              {latest.query}
            </Text>
            <Heading as="h3" ref={responseTitle} tabIndex={-1}>
              {latest.intent ? commands[latest.intent].label : "Prompt not recognized"}
            </Heading>
            <Response intent={latest.intent} run={(value) => run(value, true)} />
          </article>
        )}
        <Column gap="8">
          <Text className="suggestion-label">{latest ? "Continue exploring" : "Try a prompt"}</Text>
          <Row className="prompt-list" gap="8" wrap>
            {getSuggestions(latest?.intent).map((intent) => (
              <Button
                key={intent}
                size="s"
                variant="secondary"
                className="prompt-button"
                onClick={() => run(commands[intent].prompt, true)}
              >
                {commands[intent].prompt} <span aria-hidden="true">↗</span>
              </Button>
            ))}
          </Row>
        </Column>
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
