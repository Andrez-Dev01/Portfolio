import { Icon } from "@/components/icon";
import { site, socialLinks } from "@/data/site";

const rowClass =
  "flex min-h-11 items-center gap-3 rounded-control px-3 font-semibold text-muted";
const linkClass = `${rowClass} lift hover:text-text`;

export function SocialLinks() {
  return (
    <ul>
      {socialLinks.map(({ label, icon, href }) => (
        <li key={label}>
          {href ? (
            <a href={href} target="_blank" rel="noreferrer" className={linkClass}>
              <Icon name={icon} />
              {label}
              <span className="sr-only"> (opens in a new tab)</span>
              <Icon name="external" className="ml-auto size-4" />
            </a>
          ) : (
            <span className={rowClass}>
              <Icon name={icon} />
              {label}
              <span className="ml-auto text-sm font-normal">Link to add</span>
            </span>
          )}
        </li>
      ))}
      <li>
        <a href={`mailto:${site.email}`} className={linkClass}>
          <Icon name="mail" />
          Email
        </a>
      </li>
    </ul>
  );
}
