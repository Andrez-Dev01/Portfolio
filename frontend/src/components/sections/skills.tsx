import { Section } from "@/components/section";
import { skills } from "@/data/profile";

export function Skills() {
  return (
    <Section id="skills" title="Skills">
      <dl className="mt-10 space-y-6">
        {skills.map(({ group, items }) => (
          <div
            key={group}
            className="grid gap-x-8 gap-y-1 @2xl/panel:grid-cols-[13rem_minmax(0,1fr)]"
          >
            <dt className="text-lg text-muted">{group}</dt>
            <dd>
              <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xl font-bold">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
