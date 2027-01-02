"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";
import { sections } from "@/data/site";

type SectionNavProps = {
  /** Case studies that belong to Research instead of Projects. */
  researchSlugs: string[];
  /** Runs after a link is chosen. The mobile menu uses it to close itself. */
  onNavigate?: () => void;
};

export function SectionNav({ researchSlugs, onNavigate }: SectionNavProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [activeId, setActiveId] = useState(sections[0].id);

  useEffect(() => {
    // Other pages have no sections to watch.
    if (!isHome) return;

    // Shrink the observed area to a thin line 25% down the screen.
    // The section crossing that line is the active one.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        }
      },
      { rootMargin: "-25% 0px -75% 0px" },
    );

    for (const { id } of sections) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }

    return () => observer.disconnect();
  }, [isHome]);

  // A case study highlights its own section. Other pages match nothing.
  let pageId = null;
  if (pathname.startsWith("/work/")) {
    const slug = pathname.slice("/work/".length);
    pageId = researchSlugs.includes(slug) ? "research" : "projects";
  }
  const currentId = isHome ? activeId : pageId;

  return (
    <nav aria-label="Page sections">
      <ul className="space-y-1">
        {sections.map(({ id, label, icon }) => {
          const isActive = id === currentId;
          return (
            <li key={id}>
              <Link
                // On the home page, a plain #id keeps a shared ?role= filter.
                href={isHome ? `#${id}` : `/#${id}`}
                onClick={onNavigate}
                aria-current={isActive ? "location" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-control px-3 text-[1.0625rem] font-semibold lift ${
                  isActive
                    ? "bg-raised text-text"
                    : "text-muted hover:text-text"
                }`}
              >
                <Icon
                  name={icon}
                  className={`size-5 ${isActive ? "text-accent" : ""}`}
                />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
