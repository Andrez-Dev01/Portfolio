import { ProjectCard } from "@/components/project-card";
import { Section } from "@/components/section";
import { otherResearch } from "@/data/profile";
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
        {otherResearch.map(({ title, summary, status }) => (
          <li
            key={title}
            className="rounded-[20px] border border-border p-6"
          >
            <h3 className="text-2xl leading-tight font-bold">{title}</h3>
            <p className="mt-2 text-lg text-pretty text-muted">{summary}</p>
            <p className="mt-4 font-semibold">{status}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
