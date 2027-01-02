import { loadFromApi } from "@/lib/api";

/** Matches the Project struct in backend/projects.go. */
export type Project = {
  slug: string;
  kind: "project" | "research";
  name: string;
  status: "Shipped" | "Building" | "In progress";
  statusNote: string;
  summary: string;
  roles: Role[];
  technologies: string[];
  repoUrl: string;
  demoUrl?: string;
  clipUrl?: string;
  pipeline: Step[];
  problem: string[];
  audience: string;
  constraints: string[];
  decisions: { choice: string; reason: string }[];
  testing: string;
  next: string[];
};

export type Step = { name: string; detail: string; built: boolean };

/** Role filters, in display order. The keys match the roles the API sends. */
export const roleLabels = {
  ai: "AI",
  backend: "Backend",
  "full-stack": "Full-stack",
  systems: "Systems",
  fde: "Forward deployed",
} as const;

export type Role = keyof typeof roleLabels;

/**
 * Loads every project from the Go API. This runs while the site is being built,
 * so visitors get finished pages and never wait for the API.
 */
export const getProjects = () => loadFromApi<Project[]>("/api/projects");
