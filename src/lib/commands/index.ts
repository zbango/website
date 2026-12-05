import { publishedProjects, type PublishedProject } from "../../content/portfolio";

type Command = {
  readonly label: string;
  readonly shortcut: `/${string}`;
  readonly prompt: string;
  readonly description: string;
  readonly aliases: readonly string[];
};

export const commands = {
  help: {
    label: "Help",
    shortcut: "/help",
    prompt: "What can I ask?",
    description: "See what you can explore.",
    aliases: ["help", "commands", "show commands", "show me the commands", "what can I do"],
  },
  about: {
    label: "About",
    shortcut: "/about",
    prompt: "Tell me about yourself",
    description: "Read the personal and professional introduction.",
    aliases: [
      "about",
      "about you",
      "about me",
      "bio",
      "profile",
      "who are you",
      "introduce yourself",
    ],
  },
  projects: {
    label: "Projects",
    shortcut: "/projects",
    prompt: "Show me your projects",
    description: "Browse the projects and open their details.",
    aliases: [
      "projects",
      "project",
      "work",
      "show projects",
      "show me projects",
      "view projects",
      "what have you built",
    ],
  },
  open: {
    label: "Project details",
    shortcut: "/open",
    prompt: "Open a project",
    description: "Open a published project by name or slug.",
    aliases: ["open", "open project", "show project details"],
  },
  experience: {
    label: "Experience",
    shortcut: "/experience",
    prompt: "Show me your professional experience",
    description: "Explore professional experience.",
    aliases: [
      "experience",
      "professional experience",
      "show experience",
      "show me your experience",
      "work history",
      "career",
      "employment history",
    ],
  },
  skills: {
    label: "Skills",
    shortcut: "/skills",
    prompt: "What technologies do you work with?",
    description: "Explore technologies and technical capabilities.",
    aliases: [
      "skills",
      "technologies",
      "tech stack",
      "stack",
      "show skills",
      "show me your skills",
      "what are your skills",
      "what is your tech stack",
    ],
  },
  now: {
    label: "Now",
    shortcut: "/now",
    prompt: "What are you currently building?",
    description: "See current work and interests.",
    aliases: [
      "now",
      "currently",
      "current work",
      "current interests",
      "what are you working on",
      "what are you building",
      "what's next",
    ],
  },
  contact: {
    label: "Contact",
    shortcut: "/contact",
    prompt: "How can I contact you?",
    description: "Find public profiles and ways to get in touch.",
    aliases: [
      "contact",
      "get in touch",
      "contact information",
      "how do I contact you",
      "how can I reach you",
      "where can I find you",
    ],
  },
  clear: {
    label: "Clear",
    shortcut: "/clear",
    prompt: "Clear terminal output",
    description: "Clear the terminal output.",
    aliases: [
      "clear",
      "reset",
      "reset history",
      "clear history",
      "clear the history",
      "start over",
    ],
  },
} as const satisfies Record<string, Command>;

export type Intent = keyof typeof commands;
export type TerminalCommand =
  | { intent: Exclude<Intent, "open"> }
  | { intent: "open"; project?: PublishedProject; argument: string };

const initialSuggestions: readonly Intent[] = ["projects", "about", "skills", "contact"];
const fallbackSuggestions: readonly Intent[] = ["help", "projects", "about"];
const contextualSuggestions: Record<Intent, readonly Intent[]> = {
  help: ["about", "projects", "contact"],
  about: ["experience", "projects", "now"],
  projects: ["skills", "now", "contact"],
  open: ["projects", "skills", "contact"],
  experience: ["skills", "projects", "contact"],
  skills: ["projects", "experience", "now"],
  now: ["projects", "skills", "contact"],
  contact: ["about", "projects", "experience"],
  clear: initialSuggestions,
};

function normalize(input: string): string {
  return input
    .normalize("NFKC")
    .toLowerCase()
    .replace(/['’]/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const shortcuts = new Map<string, Intent>();
const aliases = new Map<string, Intent>();

for (const [intent, command] of Object.entries(commands) as [Intent, Command][]) {
  shortcuts.set(command.shortcut, intent);
  for (const alias of [command.prompt, ...command.aliases]) {
    aliases.set(normalize(alias), intent);
  }
}

export function resolveIntent(input: string): Intent | null {
  const trimmed = input.normalize("NFKC").trim();

  if (openArgument(trimmed) !== undefined) return "open";

  if (trimmed.startsWith("/")) {
    const shortcut = trimmed.toLowerCase().replace(/[.?!]+$/u, "");
    return shortcuts.get(shortcut) ?? null;
  }

  return aliases.get(normalize(trimmed)) ?? null;
}

function openArgument(input: string): string | undefined {
  const argument = input.match(/^\/?open\s+(.+)$/iu)?.[1];
  if (argument && !input.startsWith("/") && aliases.get(normalize(input)) === "open") return "";
  return argument;
}

export function resolveTerminalCommand(input: string): TerminalCommand | null {
  const trimmed = input.normalize("NFKC").trim();
  const intent = resolveIntent(trimmed);
  if (!intent) return null;
  if (intent !== "open") return { intent };

  const argument = openArgument(trimmed) ?? "";
  const requested = normalize(argument);
  const project = publishedProjects.find(
    ({ slug, name }) => requested === normalize(slug) || requested === normalize(name),
  );

  return { intent, argument, project };
}

export function getCompletions(input: string): string[] {
  const prefix = input.normalize("NFKC").trimStart().toLowerCase();
  if (!prefix.startsWith("/")) return [];

  const projectPrefix = prefix.match(/^\/open\s+([\s\S]*)$/u)?.[1];
  if (projectPrefix !== undefined) {
    const search = normalize(projectPrefix);
    return publishedProjects
      .filter(
        ({ slug, name }) =>
          normalize(slug).startsWith(search) || normalize(name).startsWith(search),
      )
      .map(({ slug }) => `/open ${slug}`);
  }

  return [...shortcuts.keys()].filter((shortcut) => shortcut.startsWith(prefix));
}

export function getSuggestions(intent?: Intent | null): readonly Intent[] {
  if (intent === undefined) return initialSuggestions;
  if (intent === null) return fallbackSuggestions;
  return contextualSuggestions[intent];
}
