import { describe, expect, it } from "vitest";
import {
  commands,
  getCompletions,
  getSuggestions,
  resolveIntent,
  resolveTerminalCommand,
} from "../src/lib/commands";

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

describe("resolveTerminalCommand", () => {
  it("returns the existing section intent for natural-language aliases", () => {
    expect(resolveTerminalCommand("Show me your projects.")).toEqual({ intent: "projects" });
    expect(resolveTerminalCommand("What are you currently building?")).toEqual({ intent: "now" });
  });

  it.each([
    ["/open yahuar-kart", "yahuar-kart"],
    ['  /OPEN   "Yahuar Kart"  ', "yahuar-kart"],
    ["Open Zeus Gym", "zeus-gym"],
  ])("finds the published project for %j", (input, slug) => {
    expect(resolveTerminalCommand(input)).toMatchObject({ intent: "open", project: { slug } });
  });

  it("distinguishes missing arguments from unknown and unpublished projects", () => {
    expect(resolveTerminalCommand("/open")).toEqual({ intent: "open", argument: "" });
    expect(resolveTerminalCommand("Open a project")).toEqual({ intent: "open", argument: "" });
    expect(resolveTerminalCommand("/opener yahuar-kart")).toBeNull();
    expect(resolveTerminalCommand("/open Mentoria")).toEqual({
      intent: "open",
      argument: "Mentoria",
    });
    expect(resolveTerminalCommand("/open yahuar-kart && echo ok")).toEqual({
      intent: "open",
      argument: "yahuar-kart && echo ok",
    });
  });
});

describe("getCompletions", () => {
  it("completes slash command prefixes case-insensitively", () => {
    expect(getCompletions(" /PRO")).toEqual(["/projects"]);
    expect(getCompletions("/open")).toEqual(["/open"]);
    expect(getCompletions("/unrecognized")).toEqual([]);
    expect(getCompletions("show me")).toEqual([]);
  });

  it("completes published projects by name or slug", () => {
    expect(getCompletions("/open ")).toEqual(["/open zeus-gym", "/open yahuar-kart"]);
    expect(getCompletions("/OPEN Yahuar K")).toEqual(["/open yahuar-kart"]);
    expect(getCompletions("/open ZEUS-G")).toEqual(["/open zeus-gym"]);
    expect(getCompletions("/open Ment")).toEqual([]);
  });
});

describe("getSuggestions", () => {
  it("offers portfolio sections at the start and resets to them after clearing", () => {
    expect(getSuggestions()).toEqual(["projects", "about", "skills", "contact"]);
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
