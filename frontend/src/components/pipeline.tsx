import type { Step } from "@/lib/projects";

type PipelineProps = {
  steps: Step[];
  /** Adds the explanation under each step. */
  detailed?: boolean;
};

/** "How it works", or "How it will work" when no step is built yet. */
export function pipelineTitle(steps: Step[]) {
  return steps.some((step) => step.built) ? "How it works" : "How it will work";
}

/** A project's steps in order, showing which ones work today. */
export function Pipeline({ steps, detailed = false }: PipelineProps) {
  // When nothing is built, the title already says so. Skip the labels.
  const showLabels = steps.some((step) => step.built);

  return (
    <ol>
      {steps.map(({ name, detail, built }) => (
        <li key={name} data-built={built} className="pipeline-step">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <span className={detailed ? "text-xl font-bold" : "font-semibold"}>
              {name}
            </span>
            {showLabels && (
              <span
                className={`text-sm ${built ? "text-accent" : "text-muted"}`}
              >
                {built ? "Works today" : "Planned"}
              </span>
            )}
          </div>
          {detailed && (
            <p className="mt-1 max-w-[60ch] text-lg text-muted">{detail}</p>
          )}
        </li>
      ))}
    </ol>
  );
}
