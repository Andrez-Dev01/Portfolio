import { ProjectCard } from "@/components/project-card";
import { Section } from "@/components/section";
import { researchToAdd } from "@/data/profile";
import { getProjects } from "@/lib/projects";

export async function Research() {
  const research = (await getProjects()).filter(
    ({ kind }) => kind === "research",
  );

  return (
    <Section id="research" title="Research">
      <div className="mt-8 space-y-4">
        {research.map((project) => (
          <ProjectCard key={project.slug} project={project} isLead={false} />
        ))}
      </div>
      <ul className="mt-4 grid gap-4 @2xl/panel:grid-cols-2">
        {researchToAdd.map(({ title, context }) => (
          <li
            key={title}
            className="rounded-[20px] border border-dashed border-line p-6"
          >
            <h3 className="text-2xl leading-tight font-bold">{title}</h3>
            {context && <p className="mt-2 text-lg text-muted">{context}</p>}
            <p className="mt-4">Placeholder: details to add</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
