"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { Pipeline, pipelineTitle } from "@/components/pipeline";
import { ProjectLinks } from "@/components/project-links";
import { StatusBadge } from "@/components/status-badge";
import type { Project } from "@/lib/projects";

type ProjectCardProps = {
  project: Project;
  /** The lead project gets a larger name and the main button. */
  isLead: boolean;
};

export function ProjectCard({ project, isLead }: ProjectCardProps) {
  const { slug, name, status, statusNote, summary, technologies } = project;

  const clipRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  function playClip() {
    const clip = clipRef.current;
    const wantsLessMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!clip || wantsLessMotion) return;
    // The browser rejects this if the mouse leaves before the clip is ready.
    clip.play().catch(() => {});
  }

  function stopClip() {
    setIsPlaying(false);
    clipRef.current?.pause();
  }

  return (
    <article
      className="project-card"
      data-playing={isPlaying}
      onPointerEnter={(event) => {
        // Touch screens have no hover, so they keep showing the steps.
        if (event.pointerType === "mouse") playClip();
      }}
      onPointerLeave={stopClip}
    >
      <div className="flex flex-col items-start">
        <StatusBadge status={status} />
        <h3
          className={`mt-4 font-display leading-[0.9] font-black text-balance ${
            isLead ? "text-7xl" : "text-5xl"
          }`}
        >
          {name}
        </h3>
        <p className="mt-3 max-w-[46ch] text-xl leading-snug text-pretty">
          {summary}
        </p>
        <p className="mt-3 max-w-[50ch] text-pretty text-muted">{statusNote}</p>
        <ul
          aria-label="Technologies"
          className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-semibold"
        >
          {technologies.map((technology) => (
            <li key={technology}>{technology}</li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 pt-6">
          <Link
            href={`/work/${slug}`}
            className={`button ${isLead ? "button-primary" : "button-secondary"}`}
          >
            Read case study
            <span className="sr-only">: {name}</span>
            <Icon name="next" className="size-4.5" />
          </Link>
          <ProjectLinks project={project} />
        </div>
      </div>
      <div className="project-steps">
        <h4 className="mb-4 text-muted">{pipelineTitle(project.pipeline)}</h4>
        <Pipeline steps={project.pipeline} />
      </div>
      {project.clipUrl && (
        <video
          ref={clipRef}
          src={project.clipUrl}
          className="project-clip"
          onPlaying={() => setIsPlaying(true)}
          muted
          loop
          playsInline
          preload="none"
          tabIndex={-1}
          aria-hidden="true"
        />
      )}
    </article>
  );
}
