import Image from "next/image";
import type { CSSProperties } from "react";
import { Icon } from "@/components/icon";
import { site } from "@/data/site";

/** Sets how long an element waits before its entrance animation starts. */
const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

export function Hero() {
  return (
    <section id="home" className="hero" aria-labelledby="hero-name">
      <div className="hero-glow" />

      <p className="relative z-2 inline-flex min-h-9 items-center gap-2.5 rounded-full border border-border bg-bg/70 px-4 font-semibold">
        <span className="size-2 rounded-full bg-accent" />
        Open to summer 2027 internships
      </p>

      <h1 id="hero-name" className="hero-name">
        <span className="hero-first enter">Andrez</span>{" "}
        <span className="hero-last enter" style={delay(200)}>
          De La Torre
        </span>
      </h1>

      <div className="hero-portrait">
        <Image
          src="/images/andrez-cutout.webp"
          alt="Andrez wearing a burgundy button-up shirt"
          width={1100}
          height={1289}
          sizes="(min-width: 64rem) 50vw, 75vw"
          preload
          className="enter h-auto w-full"
          style={delay(100)}
        />
      </div>

      <div className="hero-intro enter" style={delay(300)}>
        <p className="text-2xl leading-tight font-bold text-balance">
          Computer Science student focused on AI engineering
        </p>
        <p className="hero-bio mt-3 text-lg leading-normal text-pretty text-muted">
          My tech stack includes C++, Python and Go. I&apos;m finishing my
          associate degree at Modesto Junior College in spring 2027, then
          transferring to University of the Pacific for my bachelor&apos;s.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#projects" className="button button-primary">
            View projects
            <Icon name="down" className="size-4.5" />
          </a>
          <a
            href={site.resume}
            target="_blank"
            rel="noreferrer"
            className="button button-secondary"
          >
            Resume
            <span className="sr-only"> (PDF, opens in a new tab)</span>
            <Icon name="file" className="size-4.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
