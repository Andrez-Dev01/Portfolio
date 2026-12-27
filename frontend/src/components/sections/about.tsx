import { Section } from "@/components/section";
import { education } from "@/data/profile";

export function About() {
  return (
    <Section id="about" title="About">
      <div className="mt-8 grid gap-12 @3xl/panel:grid-cols-2">
        <div className="max-w-[55ch] space-y-4 text-lg text-pretty">
          <p className="text-2xl leading-snug font-semibold">
            I got into tech by building my own PC, then a Chrome extension.
          </p>
          <p className="text-muted">
            Tutorials taught me how to make things work. I wanted to know why
            they work, so I went back to school in 2024 to study computer
            science properly.
          </p>
          <p className="text-muted">
            Since then I have worked in C++, Python and Go, tested a game,
            helped with AI research and won a hackathon with my team. I use AI
            tools when I build, and I check what they give me.
          </p>
        </div>
        <div>
          <h3 className="text-2xl font-bold">Education</h3>
          <ul className="mt-4 divide-y divide-border">
            {education.map(({ school, program, date }) => (
              <li key={program} className="py-4 first:pt-0">
                <p className="text-lg font-semibold">{program}</p>
                <p className="text-muted">{school}</p>
                <p className="text-muted">{date}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
