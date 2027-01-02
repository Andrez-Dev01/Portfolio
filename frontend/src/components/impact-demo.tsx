"use client";

import { useRef, useState } from "react";
import { ImpactGraph } from "@/components/impact-graph";
import { publicApiUrl } from "@/lib/api";
import {
  type Certainty,
  type Dependent,
  type Graph,
  type Impact,
  impactPath,
} from "@/lib/demo";

type ImpactDemoProps = {
  graph: Graph;
  /** Loaded when the site is built, so the demo is never empty. */
  firstImpact: Impact;
};

export function ImpactDemo({ graph, firstImpact }: ImpactDemoProps) {
  const [impact, setImpact] = useState(firstImpact);
  const [loadingFile, setLoadingFile] = useState<string | null>(null);
  const [failedFile, setFailedFile] = useState<string | null>(null);
  const requestRef = useRef<AbortController | null>(null);

  async function chooseFile(file: string) {
    // A new choice cancels the old request, so a slow reply cannot replace it.
    requestRef.current?.abort();
    const request = new AbortController();
    requestRef.current = request;
    // A sleeping server on the free plan needs about a minute to wake up.
    const timer = setTimeout(() => request.abort(), 90_000);
    setLoadingFile(file);
    setFailedFile(null);

    try {
      const response = await fetch(`${publicApiUrl}${impactPath(file)}`, {
        signal: request.signal,
      });
      if (!response.ok) throw new Error(`Status ${response.status}`);
      setImpact(await response.json());
    } catch {
      if (requestRef.current !== request) return; // a newer choice took over
      setFailedFile(file);
    } finally {
      clearTimeout(timer);
    }
    setLoadingFile(null);
  }

  const direct = impact.dependents.filter((item) => item.direct);
  const indirect = impact.dependents.filter((item) => !item.direct);

  return (
    <div className="mt-8">
      <div className="hidden @3xl/panel:block">
        <ImpactGraph graph={graph} impact={impact} onChoose={chooseFile} />
      </div>

      {/* Phones have no room for the graph, so they choose from a menu. */}
      <div className="@3xl/panel:hidden">
        <label htmlFor="demo-file" className="mb-2 block font-semibold">
          File to change
        </label>
        <select
          id="demo-file"
          className="field"
          value={loadingFile ?? impact.file}
          onChange={(event) => chooseFile(event.target.value)}
        >
          {graph.layers.map((layer) => (
            <optgroup key={layer} label={layer}>
              {graph.files
                .filter((file) => file.layer === layer)
                .map(({ path }) => (
                  <option key={path}>{path}</option>
                ))}
            </optgroup>
          ))}
        </select>
      </div>

      <div role="status" className="mt-8 text-xl leading-snug text-pretty">
        {failedFile && (
          <p className="mb-3 text-lg text-danger">
            The demo server did not answer for {failedFile}. Choose the file
            again to retry. The last result is still shown.
          </p>
        )}
        <p>
          {loadingFile ? `Checking ${loadingFile}…` : summarize(impact)}
        </p>
      </div>

      <div
        className={`mt-6 grid gap-x-10 gap-y-8 transition-opacity duration-150 @3xl/panel:grid-cols-2 ${
          loadingFile ? "opacity-50" : ""
        }`}
      >
        <DependentList title="Direct" items={direct} />
        <DependentList title="Indirect" items={indirect} />
      </div>
    </div>
  );
}

function summarize({ file, dependents }: Impact) {
  if (dependents.length === 0) {
    return `Nothing in the sample depends on ${file}, so a change stays there.`;
  }
  const count = (certainty: Certainty) =>
    dependents.filter((item) => item.certainty === certainty).length;
  const files = dependents.length === 1 ? "1 file" : `${dependents.length} files`;
  return `Changing ${file} could affect ${files}: ${count("verified")} verified, ${count("suspected")} suspected.`;
}

function DependentList({ title, items }: { title: string; items: Dependent[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <h3 className="text-xl font-bold">{title}</h3>
      <ul className="mt-3 space-y-4">
        {items.map(({ path, certainty, via, reason }) => (
          <li key={path}>
            <div className="flex flex-wrap items-center gap-x-4">
              <span className="text-lg font-semibold">{path}</span>
              <CertaintyKey certainty={certainty} />
            </div>
            <p className="text-muted">
              Depends on {via}. {reason}.
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The line style used in the graph, next to its name. */
export function CertaintyKey({ certainty }: { certainty: Certainty }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className={`w-7 border-t-2 ${
          certainty === "verified"
            ? "border-solid border-accent"
            : "border-dashed border-text"
        }`}
      />
      {certainty === "verified" ? "Verified" : "Suspected"}
    </span>
  );
}
