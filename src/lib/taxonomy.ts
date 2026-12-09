export const SITE_NAME = "brogo";

export type FieldId =
  | "distributed-systems"
  | "databases"
  | "ml"
  | "llms"
  | "systems"
  | "frontend"
  | "security"
  | "reliability"
  | "craft";

export type Level = "beginner" | "intermediate" | "advanced";

export type GoalId =
  | "foundations"
  | "system-design"
  | "production"
  | "performance"
  | "ai-building"
  | "research"
  | "judgment";

export type ItemType = "paper" | "blog" | "talk";

export type Field = {
  id: FieldId;
  name: string;
  short: string;
  blurb: string;
};

export const FIELDS: Field[] = [
  {
    id: "distributed-systems",
    name: "Distributed Systems",
    short: "Distributed",
    blurb: "Many machines acting as one: time, consensus, replication and failure.",
  },
  {
    id: "databases",
    name: "Databases & Data",
    short: "Databases",
    blurb: "How data is stored, indexed, queried and moved at scale.",
  },
  {
    id: "ml",
    name: "Machine Learning",
    short: "ML",
    blurb: "Neural networks from first principles to the ideas that power modern AI.",
  },
  {
    id: "llms",
    name: "LLMs & AI Engineering",
    short: "LLMs",
    blurb: "Transformers, scaling, alignment, and building real products on top of models.",
  },
  {
    id: "systems",
    name: "Systems & Performance",
    short: "Systems",
    blurb: "Operating systems, memory, concurrency and making software fast.",
  },
  {
    id: "frontend",
    name: "Frontend & Product",
    short: "Frontend",
    blurb: "The browser, React, interaction design and the craft of interfaces.",
  },
  {
    id: "security",
    name: "Security",
    short: "Security",
    blurb: "How systems get broken, and the principles for building them so they don't.",
  },
  {
    id: "reliability",
    name: "Infrastructure & Reliability",
    short: "Reliability",
    blurb: "Running software in production: clusters, incidents, retries and SRE.",
  },
  {
    id: "craft",
    name: "Software Design & Craft",
    short: "Craft",
    blurb: "Complexity, modularity, judgment, and how good engineers think.",
  },
];

export const LEVELS: { id: Level; name: string; blurb: string }[] = [
  { id: "beginner", name: "Beginner", blurb: "No background needed. Start here." },
  { id: "intermediate", name: "Intermediate", blurb: "Assumes you've built a few things." },
  { id: "advanced", name: "Advanced", blurb: "Dense. Take notes, reread, implement." },
];

export const GOALS: { id: GoalId; name: string }[] = [
  { id: "foundations", name: "Core CS foundations" },
  { id: "system-design", name: "System design & interviews" },
  { id: "production", name: "Shipping production systems" },
  { id: "performance", name: "Performance & scale" },
  { id: "ai-building", name: "Building with AI" },
  { id: "research", name: "Reading research" },
  { id: "judgment", name: "Engineering judgment & career" },
];

export const TYPES: { id: ItemType; name: string }[] = [
  { id: "paper", name: "Paper" },
  { id: "blog", name: "Blog & essay" },
  { id: "talk", name: "Talk" },
];

export const fieldById = Object.fromEntries(FIELDS.map((f) => [f.id, f])) as Record<
  FieldId,
  Field
>;
export const goalName = Object.fromEntries(GOALS.map((g) => [g.id, g.name])) as Record<
  GoalId,
  string
>;
export const levelName = Object.fromEntries(LEVELS.map((l) => [l.id, l.name])) as Record<
  Level,
  string
>;

/** The goals a field most naturally serves, used to tag live feed items. */
export const FIELD_GOALS: Record<FieldId, GoalId[]> = {
  "distributed-systems": ["system-design", "foundations"],
  databases: ["system-design", "production"],
  ml: ["ai-building", "research"],
  llms: ["ai-building", "research"],
  systems: ["performance", "foundations"],
  frontend: ["production", "performance"],
  security: ["production", "foundations"],
  reliability: ["production", "system-design"],
  craft: ["judgment"],
};
