import type { Project } from "@/lib/projects";

/** Solid for shipped work, outlined in the accent color while building, plain before any part works. */
const styles = {
  Shipped: "border-accent bg-accent text-bg",
  Building: "border-accent text-accent",
  "In progress": "border-line text-text",
};

export function StatusBadge({ status }: { status: Project["status"] }) {
  return (
    <span
      className={`inline-flex min-h-7 items-center rounded-full border px-3 text-sm font-bold ${styles[status]}`}
    >
      {status}
    </span>
  );
}
