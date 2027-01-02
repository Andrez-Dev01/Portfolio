import { ContactForm } from "@/components/contact-form";
import { Icon } from "@/components/icon";
import { Section } from "@/components/section";
import { site, socialLinks } from "@/data/site";

export function Contact() {
  return (
    <Section id="contact" title="Contact" className="min-h-[80dvh]">
      <p className="mt-4 max-w-[50ch] text-xl leading-snug text-pretty">
        Hiring for summer 2027? Send a message here, or email me directly.
      </p>
      <ul className="mt-4 flex flex-wrap gap-x-6">
        <li>
          <a href={`mailto:${site.email}`} className="text-link">
            <Icon name="mail" className="size-4.5" />
            {site.email}
          </a>
        </li>
        {socialLinks.map(({ label, href }) => (
          <li key={label}>
            <a href={href} target="_blank" rel="noreferrer" className="text-link">
              {label}
              <span className="sr-only"> (opens in a new tab)</span>
              <Icon name="external" className="size-4" />
            </a>
          </li>
        ))}
      </ul>
      <noscript>
        <p className="mt-6">
          The form needs JavaScript. The email link above works without it.
        </p>
      </noscript>
      <ContactForm />
    </Section>
  );
}
