export type Project = {
  slug: string;
  name: string;
  summary?: string;
  description?: string;
  problem?: string;
  technologies?: readonly string[];
  status?: string;
  media?: readonly { src: string; alt: string; width: number; height: number }[];
  repository?: string;
  demo?: string;
};

type ExperienceEntry = {
  role: string;
  organization: string;
  start?: string;
  end?: string;
  summary: string;
  highlights?: readonly string[];
};

type SkillGroup = {
  title: string;
  items: readonly string[];
};

type NowEntry = {
  title: string;
  description: string;
};

type ContactLink = {
  label: string;
  detail: string;
  href: string;
};

export const profile = {
  name: "Steven Tabango",
  handle: "zbango",
  headline: "Software Engineer & AI Student",
  location: "Ecuador",
  introduction:
    "I’m a full-stack developer from Ecuador. I work with serverless systems and study artificial intelligence.",
  about: [
    "I work across web applications and backend systems. My technical interests include software architecture, design patterns, and serverless development on AWS.",
  ],
};

export const projects: readonly Project[] = [
  {
    slug: "mentoria",
    name: "Mentoria",
  },
  {
    slug: "zeus-gym",
    name: "Zeus Gym",
    summary: "A local-first desktop application for gym administration.",
    description:
      "The project pairs a Go and Wails desktop application with a React interface and built-in SQLite storage. The V2 project records cover gym and member data, membership plans, and the administrator interface.",
    problem: "Keep essential gym records in a desktop application with local storage.",
    technologies: ["Go", "Wails", "React", "SQLite"],
    status: "V2 development",
    repository: "https://github.com/zbango/gym-saas",
  },
  {
    slug: "code-factory",
    name: "Code Factory",
  },
  {
    slug: "yahuar-kart",
    name: "Yahuar Kart",
    summary: "A browser-based 3D arcade kart racing prototype.",
    description:
      "A keyboard-controlled racing game built with Three.js. Players can accelerate, brake, steer, reverse, and restart in the browser.",
    problem: "Make a playable 3D racing prototype that requires no external models or textures.",
    technologies: ["Three.js", "TypeScript", "Vite"],
    status: "Prototype",
    media: [
      {
        src: "/projects/yahuar-kart.webp",
        alt: "A red kart at the starting line of a tree-lined track in Yahuar Kart.",
        width: 820,
        height: 470,
      },
    ],
    repository: "https://github.com/zbango/yahuar-kart",
    demo: "https://zbango.github.io/yahuar-kart/",
  },
];

export type PublishedProject = Project & { summary: string; description: string };

export const publishedProjects = projects.filter((project): project is PublishedProject =>
  Boolean(project.summary && project.description),
);

export const experience: readonly ExperienceEntry[] = [];

export const skills: readonly SkillGroup[] = [
  { title: "Languages & runtimes", items: ["TypeScript", "Go", "Python", "Node.js"] },
  { title: "Web development", items: ["React", "Next.js", "GraphQL"] },
  {
    title: "Cloud & architecture",
    items: ["AWS", "Serverless", "Microservices", "Design patterns"],
  },
];

export const now: readonly NowEntry[] = [
  {
    title: "Artificial intelligence",
    description: "Studying artificial intelligence alongside software engineering work.",
  },
];

export const contact: readonly ContactLink[] = [
  { label: "GitHub", detail: "@zbango", href: "https://github.com/zbango" },
  {
    label: "LinkedIn",
    detail: "Steven Tabango",
    href: "https://www.linkedin.com/in/steven-tabango",
  },
  { label: "Email", detail: "steven.tabango@gmail.com", href: "mailto:steven.tabango@gmail.com" },
];

export const contentGaps = [
  "Employment roles, organizations, dates, responsibilities, and achievements cleared for public use.",
  "Mentoria and Code Factory case studies, including their scope, status, technologies, and any public links.",
  "Project media for Zeus Gym and a public demo if available.",
  "A dated update on current work, research, and learning.",
];
