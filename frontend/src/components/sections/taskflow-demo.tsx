import { CertaintyKey, ImpactDemo } from "@/components/impact-demo";
import { loadFromApi } from "@/lib/api";
import { type Graph, type Impact, impactPath } from "@/lib/demo";

const firstFile = "db/loans.go";

/** Loads the first result at build time, then hands over to the browser. */
export async function TaskFlowDemo() {
  const [graph, firstImpact] = await Promise.all([
    loadFromApi<Graph>("/api/demo/graph"),
    loadFromApi<Impact>(impactPath(firstFile)),
  ]);

  return (
    <section id="demo" aria-labelledby="demo-title" className="section case-part">
      <h2 id="demo-title" className="text-2xl leading-tight font-bold">
        Change one file, see what it reaches
      </h2>
      <p className="mt-3 inline-block rounded-control border border-line px-3 py-1.5 font-semibold">
        Concept demo, sample data
      </p>
      <p className="mt-4 max-w-[65ch] text-lg leading-relaxed text-pretty">
        This is a made-up library app, not output from TaskFlow. Choose the file
        you want to change to see which files depend on it.
      </p>
      <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
        <li className="flex items-center gap-3">
          <CertaintyKey certainty="verified" />
          <span className="text-muted">The code proves the link</span>
        </li>
        <li className="flex items-center gap-3">
          <CertaintyKey certainty="suspected" />
          <span className="text-muted">A clue suggests the link</span>
        </li>
      </ul>
      <ImpactDemo graph={graph} firstImpact={firstImpact} />
    </section>
  );
}
