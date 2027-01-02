import type { ReactNode } from "react";

type SectionProps = {
  id: string;
  title: string;
  className?: string;
  children: ReactNode;
};

/** One home page section. The id is what the navigation links to. */
export function Section({ id, title, className = "", children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`section reveals ${className}`}
    >
      <h2 id={`${id}-title`} className="section-title">
        {title}
      </h2>
      {children}
    </section>
  );
}
