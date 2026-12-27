/** Matches the Project struct in backend/projects.go. */
export type Project = {
  slug: string;
  name: string;
  status: "Shipped" | "Building" | "Planned";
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

const apiUrl = process.env.API_URL ?? "http://localhost:8080";

/**
 * Loads every project from the Go API. This runs while the site is being built,
 * so visitors get finished pages and never wait for the API.
 */
export async function getProjects(): Promise<Project[]> {
  let response: Response;
  try {
    response = await fetch(`${apiUrl}/api/projects`);
  } catch (cause) {
    throw new Error(
      `Could not reach the Go API at ${apiUrl}. Start it with "go run ." in backend/.`,
      { cause },
    );
  }
  if (!response.ok) {
    throw new Error(`The Go API returned status ${response.status}.`);
  }
  return response.json();
}
