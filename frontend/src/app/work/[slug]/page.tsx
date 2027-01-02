import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Icon } from "@/components/icon";
import { Pipeline, pipelineTitle } from "@/components/pipeline";
import { ProjectLinks } from "@/components/project-links";
import { TaskFlowDemo } from "@/components/sections/taskflow-demo";
import { StatusBadge } from "@/components/status-badge";
import { getProjects } from "@/lib/projects";

/** Build one page per project. Any other address shows the 404 page. */
export const dynamicParams = false;

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getProjects()).find((item) => item.slug === slug);
  if (!project) return {};
  return {
    title: `${project.name} case study, Andrez De La Torre`,
    description: project.summary,
  };
}

export default async function CaseStudy({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const projects = await getProjects();
  const index = projects.findIndex((item) => item.slug === slug);
  if (index === -1) notFound();

  const project = projects[index];
  const isResearch = project.kind === "research";
  // After the last project, continue with the first.
  const nextProject = projects[(index + 1) % projects.length];

  return (
    <article>
      <header className="section">
        <Link
          href={isResearch ? "/#research" : "/#projects"}
          className="text-link"
        >
          <Icon name="back" className="size-4.5" />
          {isResearch ? "All research" : "All projects"}
        </Link>
        <h1 className="page-title mt-8">{project.name}</h1>
        <p className="mt-6 max-w-[40ch] text-2xl leading-snug font-semibold text-pretty">
          {project.summary}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
          <StatusBadge status={project.status} />
          <p className="text-lg text-muted">{project.statusNote}</p>
        </div>
        <ul
          aria-label="Technologies"
          className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-lg font-semibold"
        >
          {project.technologies.map((technology) => (
            <li key={technology}>{technology}</li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-x-6">
          <ProjectLinks project={project} />
        </div>
      </header>

      <Part title="The problem">
        {project.problem.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p>
          <strong>Who it is for:</strong> {project.audience}
        </p>
      </Part>

      {project.slug === "taskflow" && <TaskFlowDemo />}

      <Part title={pipelineTitle(project.pipeline)}>
        <Pipeline steps={project.pipeline} detailed />
      </Part>

      <Part title="Limits">
        <ul className="list-disc space-y-3 pl-5 marker:text-accent">
          {project.constraints.map((constraint) => (
            <li key={constraint}>{constraint}</li>
          ))}
        </ul>
      </Part>

      <Part title="Key decisions">
        <dl className="space-y-7">
          {project.decisions.map(({ choice, reason }) => (
            <div key={choice}>
              <dt className="text-xl font-bold">{choice}</dt>
              <dd className="mt-1 text-muted">{reason}</dd>
            </div>
          ))}
        </dl>
      </Part>

      <Part title="Testing">
        <p>{project.testing}</p>
      </Part>

      <Part title="What comes next">
        <ol className="list-decimal space-y-3 pl-6 marker:font-bold marker:text-accent">
          {project.next.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </Part>

      <nav aria-label="Next project" className="section">
        <p className="text-lg text-muted">Next project</p>
        <Link
          href={`/work/${nextProject.slug}`}
          className="section-title mt-2 inline-flex flex-wrap items-center gap-x-4 transition-colors duration-150 hover:text-accent"
        >
          {nextProject.name}
          <Icon name="next" className="size-9" />
        </Link>
      </nav>
    </article>
  );
}

/** One part of the case study, with its title beside the text on wide screens. */
function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="section case-part grid gap-x-8 gap-y-5 @3xl/panel:grid-cols-[14rem_minmax(0,1fr)]">
      <h2 className="text-2xl leading-tight font-bold">{title}</h2>
      <div className="max-w-[65ch] space-y-4 text-lg leading-relaxed text-pretty">
        {children}
      </div>
    </section>
  );
}
