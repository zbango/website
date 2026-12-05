"use client";

import { LetterFx, TypeFx } from "@once-ui-system/fx";
import { useEffect, useEffectEvent, useRef } from "react";

const charset = "0123456789ABCDEF+<>/._";

export function TerminalLetter({
  children,
  trigger = "instant",
  enabled = true,
}: {
  children: string;
  trigger?: "instant" | "hover";
  enabled?: boolean;
}) {
  return enabled ? (
    <LetterFx trigger={trigger} speed={3} charset={charset}>
      {children}
    </LetterFx>
  ) : (
    children
  );
}

export function TerminalType({
  text,
  active,
  onFinish,
  charDuration = 22,
}: {
  text: string;
  active: boolean;
  onFinish: () => void;
  charDuration?: number;
}) {
  const effect = useRef<HTMLSpanElement>(null);
  const finish = useEffectEvent(onFinish);

  useEffect(() => {
    const node = effect.current;
    if (!active || !node) return;

    function check() {
      const visual = node?.querySelector(':scope > [aria-hidden="true"]');
      if (visual?.textContent === text) finish();
    }

    const observer = new MutationObserver(check);
    observer.observe(node, { childList: true, characterData: true, subtree: true });
    check();
    return () => observer.disconnect();
  }, [active, text]);

  if (!active) return text;

  return (
    <span className="terminal-type">
      <span className="terminal-type-measure" aria-hidden="true">
        {text}
      </span>
      <span className="terminal-type-display">
        <TypeFx ref={effect} words={text} loop={false} charDuration={charDuration} />
      </span>
    </span>
  );
}
