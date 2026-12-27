import { Icon } from "@/components/icon";
import { Section } from "@/components/section";
import { site, socialLinks } from "@/data/site";

export function Contact() {
  return (
    <Section id="contact" title="Contact" className="min-h-[80dvh]">
      <p className="mt-4 max-w-[50ch] text-xl leading-snug text-pretty">
        Hiring for summer 2027? Email is the best way to reach me.
      </p>
      <a href={`mailto:${site.email}`} className="button button-primary mt-8">
        <Icon name="mail" className="size-4.5" />
        {site.email}
      </a>
      <ul className="mt-6 flex flex-wrap gap-x-6">
        {socialLinks.map(({ label, href }) => (
          <li key={label}>
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="text-link"
              >
                {label}
                <span className="sr-only"> (opens in a new tab)</span>
                <Icon name="external" className="size-4" />
              </a>
            ) : (
              <span className="inline-flex min-h-11 items-center text-muted">
                {label} (link to add)
              </span>
            )}
          </li>
        ))}
      </ul>
      {/* Phase 3 replaces this note with the contact form. */}
      <p className="mt-10 inline-block rounded-control border border-dashed border-line px-3 py-1.5 text-sm">
        Placeholder: the contact form is built in Phase 3
      </p>
    </Section>
  );
}
