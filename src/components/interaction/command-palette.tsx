"use client";

import { Column, Icon, Kbd, Option, Row, Text, type IconName } from "@once-ui-system/core";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { commands, getCompletions, resolveTerminalCommand, type Intent } from "@/lib/commands";
import { publishedProjects } from "@/content/portfolio";
import "./command-palette.css";

type PaletteEntry = {
  command: string;
  description: string;
  icon: IconName;
};

const icons = {
  help: "help",
  about: "person",
  projects: "folder",
  open: "arrowUpRight",
  experience: "briefcase",
  skills: "code",
  now: "time",
  contact: "mail",
  clear: "trash",
} satisfies Record<Intent, IconName>;

const entries = new Map<string, PaletteEntry>();
const listSemantics = { role: "listbox", "aria-label": "Portfolio commands" };

for (const [intent, command] of Object.entries(commands) as [Intent, (typeof commands)[Intent]][]) {
  entries.set(command.shortcut, {
    command: command.shortcut,
    description: command.description,
    icon: icons[intent],
  });
}

for (const project of publishedProjects) {
  const command = `/open ${project.slug}`;
  entries.set(command, { command, description: project.summary, icon: icons.open });
}

function hasSlashPrefix(value: string) {
  return value.normalize("NFKC").trimStart().startsWith("/");
}

export function useCommandPalette(
  draft: string,
  run: (command: string) => void,
  complete: (value: string) => void,
) {
  const listId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const [visibility, setVisibility] = useState<"auto" | "open" | "closed">("auto");
  const [selectedCommand, setSelectedCommand] = useState<string>();
  const slashDraft = hasSlashPrefix(draft);
  const open = visibility === "open" || (visibility === "auto" && slashDraft);
  const options = open ? getCompletions(slashDraft ? draft : "/") : [];
  const selectedIndex = Math.max(options.indexOf(selectedCommand ?? ""), 0);
  const selected = options[selectedIndex];
  const activeId = selected ? `${listId}-${selectedIndex}` : undefined;

  useEffect(() => {
    const list = listRef.current;
    const row = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !row) return;

    const top = row.offsetTop;
    const bottom = top + row.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  }, [activeId, selected]);

  function close() {
    setVisibility("closed");
    setSelectedCommand(undefined);
  }

  function show() {
    setVisibility("open");
    setSelectedCommand(undefined);
  }

  function toggle() {
    if (open) close();
    else show();
  }

  function onDraftChange(value: string) {
    setVisibility(hasSlashPrefix(value) ? "auto" : "closed");
    setSelectedCommand(undefined);
  }

  function execute(command: string) {
    close();
    run(command);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!open || event.defaultPrevented || event.nativeEvent.isComposing) return false;

    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return true;
    }

    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && options.length > 0) {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      setSelectedCommand(options[(selectedIndex + direction + options.length) % options.length]);
      return true;
    }

    if (
      event.key === "Tab" &&
      !event.shiftKey &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      selected
    ) {
      if (selected === "/open" && draft.normalize("NFKC").trimStart().toLowerCase() === selected) {
        event.preventDefault();
        complete("/open ");
        return true;
      }

      if (selected === draft.normalize("NFKC").trim().toLowerCase()) {
        close();
        return false;
      }
      event.preventDefault();
      setSelectedCommand(undefined);
      complete(selected);
      return true;
    }

    if (event.key === "Enter" && selected) {
      const resolved = resolveTerminalCommand(draft);
      const exact =
        resolved && (resolved.intent !== "open" || resolved.project || !resolved.argument);
      event.preventDefault();
      execute(exact && selectedCommand === undefined ? draft : selected);
      return true;
    }

    return false;
  }

  const menu = open && (
    <Column className="command-palette" gap="0" fillWidth>
      <Row className="command-palette-header" vertical="center" horizontal="between">
        <Text>Portfolio commands</Text>
        <Row className="command-palette-keys" gap="8" vertical="center" aria-hidden="true">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>
          <Kbd>Tab</Kbd>
          <Kbd>Esc</Kbd>
        </Row>
      </Row>
      <Column
        ref={listRef}
        id={listId}
        className="command-palette-options"
        {...listSemantics}
        onMouseDown={(event) => {
          if (event.target instanceof Element && event.target.closest('[role="option"]')) {
            event.preventDefault();
          }
        }}
      >
        {options.length === 0 && (
          <Option
            value=""
            label="No matching commands"
            className="command-palette-empty"
            disabled
          />
        )}
        {options.map((option, index) => {
          const entry = entries.get(option);
          if (!entry) return null;
          const active = index === selectedIndex;

          return (
            <Option
              key={option}
              id={`${listId}-${index}`}
              value={entry.command}
              className="command-palette-option"
              tabIndex={-1}
              aria-selected={active}
              prefix={<Icon name={entry.icon} size="xs" aria-hidden="true" />}
              label={
                <Row as="span" className="command-palette-label" gap="12">
                  <Text className="command-palette-command">{entry.command}</Text>
                  <Text className="command-palette-description">{entry.description}</Text>
                </Row>
              }
              suffix={
                active && (
                  <span className="command-palette-selected-mark" aria-hidden="true">
                    ↵
                  </span>
                )
              }
              onClick={execute}
            />
          );
        })}
      </Column>
    </Column>
  );

  return { open, activeId, listId, onKeyDown, close, menu, onDraftChange, show, toggle };
}
