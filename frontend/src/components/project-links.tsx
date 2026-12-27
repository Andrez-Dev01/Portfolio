import { Icon } from "@/components/icon";
import type { Project } from "@/lib/projects";

/** Links that leave the site: the code, plus a demo once there is one. */
export function ProjectLinks({ project }: { project: Project }) {
  const links = [
    { label: "GitHub repo", href: project.repoUrl },
    { label: "Live demo", href: project.demoUrl },
  ];

  return links.map(
    ({ label, href }) =>
      href && (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer"
          className="text-link"
        >
          {label}
          <span className="sr-only">
            {" "}
            for {project.name} (opens in a new tab)
          </span>
          <Icon name="external" className="size-4" />
        </a>
      ),
  );
}
