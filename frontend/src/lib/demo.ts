/** These types match the structs in backend/demo.go. */
export type Certainty = "verified" | "suspected";

export type Graph = {
  layers: string[];
  files: { path: string; layer: string; row: number }[];
  links: { from: string; to: string; certainty: Certainty; reason: string }[];
};

export type Dependent = {
  path: string;
  direct: boolean;
  certainty: Certainty;
  via: string;
  reason: string;
};

export type Impact = { file: string; dependents: Dependent[] };

export const impactPath = (file: string) =>
  `/api/demo/impact?file=${encodeURIComponent(file)}`;
