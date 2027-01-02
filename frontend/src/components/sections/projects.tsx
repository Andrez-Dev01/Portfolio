import { Suspense } from "react";
import { FilteredProjects, ProjectBrowser } from "@/components/project-browser";
import { Section } from "@/components/section";
import { getProjects } from "@/lib/projects";

export async function Projects() {
  const projects = (await getProjects()).filter(
    ({ kind }) => kind === "project",
  );

  return (
    <Section id="projects" title="Projects">
      <p className="mt-4 max-w-[60ch] text-lg text-pretty text-muted">
        Each project shows what works today and what is still planned.
      </p>
      {/* The address is only known in the browser. Until it is read, and when
          JavaScript is off, the fallback shows every project. */}
      <Suspense fallback={<FilteredProjects projects={projects} role={null} />}>
        <ProjectBrowser projects={projects} />
      </Suspense>
    </Section>
  );
}
