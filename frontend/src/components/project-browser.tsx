"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ProjectCard } from "@/components/project-card";
import { type Project, type Role, roleLabels } from "@/lib/projects";

const isRole = (value: string | null): value is Role =>
  value !== null && Object.hasOwn(roleLabels, value);

/** Reads the filter from the address, so a filtered view can be shared as a link. */
export function ProjectBrowser({ projects }: { projects: Project[] }) {
  const value = useSearchParams().get("role");
  return (
    <FilteredProjects projects={projects} role={isRole(value) ? value : null} />
  );
}

type FilteredProjectsProps = { projects: Project[]; role: Role | null };

export function FilteredProjects({ projects, role }: FilteredProjectsProps) {
  // Offer a filter only when at least one project belongs to it.
  const roles = (Object.keys(roleLabels) as Role[]).filter((candidate) =>
    projects.some((project) => project.roles.includes(candidate)),
  );
  const visible = role
    ? projects.filter((project) => project.roles.includes(role))
    : projects;

  return (
    <>
      <nav aria-label="Filter projects by role" className="mt-8">
        <ul className="flex flex-wrap gap-2">
          <FilterLink label="All" href="/" isActive={role === null} />
          {roles.map((option) => (
            <FilterLink
              key={option}
              label={roleLabels[option]}
              href={`/?role=${option}`}
              isActive={option === role}
            />
          ))}
        </ul>
      </nav>
      <p role="status" className="mt-4 text-muted">
        {visible.length} {visible.length === 1 ? "project" : "projects"}
      </p>
      <div className="mt-6 space-y-4">
        {visible.map((project) => (
          <ProjectCard
            key={project.slug}
            project={project}
            isLead={project === projects[0]}
          />
        ))}
      </div>
    </>
  );
}

type FilterLinkProps = { label: string; href: string; isActive: boolean };

function FilterLink({ label, href, isActive }: FilterLinkProps) {
  return (
    <li>
      <Link
        href={href}
        scroll={false}
        aria-current={isActive ? "true" : undefined}
        className={`inline-flex min-h-11 items-center rounded-full border px-4 font-semibold lift ${
          isActive
            ? "border-text bg-text text-bg"
            : "border-border text-muted hover:border-line hover:text-text"
        }`}
      >
        {label}
      </Link>
    </li>
  );
}
