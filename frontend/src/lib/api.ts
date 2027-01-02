/**
 * The Go API's address for code that runs in the visitor's browser. Next.js
 * copies NEXT_PUBLIC_ values into the page when the site is built.
 */
export const publicApiUrl =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

/** Loads data from the Go API while the site is being built. */
export async function loadFromApi<T>(path: string): Promise<T> {
  const apiUrl = process.env.API_URL ?? "http://localhost:8080";
  let response: Response;
  try {
    response = await fetch(`${apiUrl}${path}`);
  } catch (cause) {
    throw new Error(
      `Could not reach the Go API at ${apiUrl}. Start it with "go run ." in backend/.`,
      { cause },
    );
  }
  if (!response.ok) {
    throw new Error(`The Go API returned status ${response.status} for ${path}.`);
  }
  return response.json();
}
