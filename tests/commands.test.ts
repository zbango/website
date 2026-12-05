import { describe, expect, it } from "vitest";
import { commands, getSuggestions, resolveIntent } from "../src/lib/commands";

describe("resolveIntent", () => {
  it.each(Object.entries(commands))(
    "resolves the shortcut, prompt, and aliases for %s",
    (intent, command) => {
      expect(resolveIntent(command.shortcut)).toBe(intent);
      expect(resolveIntent(command.prompt)).toBe(intent);
      for (const alias of command.aliases) {
        expect(resolveIntent(alias)).toBe(intent);
      }
    },
  );

  it.each([
    ["  Show ME   your projects.  ", "projects"],
    ["  /PROJECTS!  ", "projects"],
    ["／ＡＢＯＵＴ", "about"],
    ["WHAT’S NEXT?", "now"],
    ["what technologies do you work with?!", "skills"],
    ["What are you currently building?", "now"],
    ["How can I contact you?", "contact"],
  ])("normalizes %j", (input, intent) => {
    expect(resolveIntent(input)).toBe(intent);
  });

  it.each([
    "",
    "   ",
    "?",
    "/unknown",
    "//projects",
    "/projects --all",
    "/show projects",
    "delete my projects",
  ])("rejects unsupported input %j", (input) => {
    expect(resolveIntent(input)).toBeNull();
  });
});

describe("getSuggestions", () => {
  it("offers portfolio sections at the start and resets to them after clearing", () => {
    expect(getSuggestions()).toEqual([
      "about",
      "projects",
      "skills",
      "experience",
      "now",
      "contact",
    ]);
    expect(getSuggestions("clear")).toEqual(getSuggestions());
  });

  it("offers help after an unsupported request and technologies after projects", () => {
    expect(getSuggestions(null)).toContain("help");
    expect(getSuggestions("projects")).toContain("skills");
  });

  it("uses unique, executable prompts for every set of suggestions", () => {
    const sets = [getSuggestions(), getSuggestions(null)];
    for (const intent of Object.keys(commands) as (keyof typeof commands)[]) {
      sets.push(getSuggestions(intent));
    }

    for (const suggestions of sets) {
      expect(new Set(suggestions).size).toBe(suggestions.length);
      for (const intent of suggestions) {
        expect(resolveIntent(commands[intent].prompt)).toBe(intent);
      }
    }
  });
});
