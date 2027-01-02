import type { Graph, Impact } from "@/lib/demo";

type ImpactGraphProps = {
  graph: Graph;
  impact: Impact;
  onChoose: (file: string) => void;
};

const rowHeight = 88; // pixels
const gap = 0.2; // share of each column left empty, for the lines

/** The sample codebase as columns of files. Changes spread from left to right. */
export function ImpactGraph({ graph, impact, onChoose }: ImpactGraphProps) {
  const columns = graph.layers.length;
  const rows = Math.max(...graph.files.map((file) => file.row)) + 1;
  const height = rows * rowHeight;

  // Positions use columns as the unit across, and pixels down.
  const place = (path: string) => {
    const file = graph.files.find((item) => item.path === path)!;
    return {
      left: graph.layers.indexOf(file.layer),
      middle: (file.row + 0.5) * rowHeight,
    };
  };

  const certaintyOf = (path: string) =>
    impact.dependents.find((item) => item.path === path)?.certainty;

  return (
    <div>
      <div
        aria-hidden="true"
        className="grid text-muted"
        style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
      >
        {graph.layers.map((layer) => (
          <span key={layer}>{layer}</span>
        ))}
      </div>
      <div className="relative" style={{ height }}>
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${columns} ${height}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
        >
          {graph.links.map(({ from, to, certainty }) => {
            const start = place(to);
            const end = place(from);
            const startX = start.left + 1 - gap;
            const bend = (startX + end.left) / 2;
            // Part of the change's path if it begins at a changed or affected file.
            const isActive =
              to === impact.file || certaintyOf(to) !== undefined;
            return (
              <path
                key={`${from} ${to}`}
                d={`M${startX} ${start.middle}C${bend} ${start.middle} ${bend} ${end.middle} ${end.left} ${end.middle}`}
                className="impact-line"
                data-certainty={certainty}
                data-active={isActive}
              />
            );
          })}
        </svg>
        <ul>
          {graph.files.map(({ path }) => {
            const { left, middle } = place(path);
            const isChosen = path === impact.file;
            const certainty = certaintyOf(path);
            return (
              <li
                key={path}
                className="absolute -translate-y-1/2"
                style={{
                  left: `${(left / columns) * 100}%`,
                  top: middle,
                  width: `${((1 - gap) / columns) * 100}%`,
                }}
              >
                <button
                  type="button"
                  aria-pressed={isChosen}
                  onClick={() => onChoose(path)}
                  className="impact-file"
                  data-certainty={certainty}
                >
                  {path}
                  {certainty && <span className="sr-only">, {certainty}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
