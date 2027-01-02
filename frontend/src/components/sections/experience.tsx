import { Icon } from "@/components/icon";
import { Section } from "@/components/section";
import { experience } from "@/data/profile";

export function Experience() {
  return (
    <Section id="experience" title="Experience">
      <ul className="mt-10 space-y-12">
        {experience.map(({ title, place, date, points, link, placeholder }) => (
          <li
            key={title}
            className="grid gap-x-8 gap-y-3 @2xl/panel:grid-cols-[13rem_minmax(0,1fr)]"
          >
            <div className="text-muted">
              <p className="font-semibold text-text">{date}</p>
              <p>{place}</p>
            </div>
            <div>
              <h3 className="text-2xl leading-tight font-bold text-balance">
                {title}
              </h3>
              <ul className="mt-3 max-w-[60ch] space-y-2 text-lg text-pretty text-muted">
                {points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              {link && (
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link mt-2"
                >
                  {link.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                  <Icon name="external" className="size-4" />
                </a>
              )}
              {placeholder && (
                <p className="mt-4 inline-block rounded-control border border-dashed border-line px-3 py-1.5 text-sm">
                  {placeholder}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
