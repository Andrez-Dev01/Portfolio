import type { Metadata, Viewport } from "next";
import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { MobileBar } from "@/components/mobile-bar";
import { Sidebar } from "@/components/sidebar";
import { getProjects } from "@/lib/projects";
import "./globals.css";

const sofia = Sofia_Sans({
  variable: "--font-sofia",
  subsets: ["latin"],
});

const sofiaCondensed = Sofia_Sans_Extra_Condensed({
  variable: "--font-sofia-condensed",
  subsets: ["latin"],
  weight: "900",
});

export const metadata: Metadata = {
  title: "Andrez De La Torre, Computer Science student",
  description:
    "Portfolio of Andrez De La Torre, a Computer Science student open to summer 2027 software internships.",
};

export const viewport: Viewport = { themeColor: "#0c0c0a" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Design feedback toolbar. Importing it here, instead of at the top of the
  // file, keeps its code out of the production build.
  const Agentation =
    process.env.NODE_ENV === "development"
      ? (await import("agentation")).Agentation
      : null;

  const researchSlugs = (await getProjects())
    .filter(({ kind }) => kind === "research")
    .map(({ slug }) => slug);

  return (
    <html
      lang="en"
      className={`${sofia.variable} ${sofiaCondensed.variable} antialiased`}
    >
      <body>
        <a
          href="#content"
          className="fixed top-4 left-4 z-20 -translate-y-24 rounded-full bg-accent px-5 py-3 font-bold text-bg focus:translate-y-0"
        >
          Skip to content
        </a>
        <div className="mx-auto grid max-w-[96rem] gap-2 p-2 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-4 lg:p-4">
          <Sidebar researchSlugs={researchSlugs} />
          <MobileBar researchSlugs={researchSlugs} />
          <main
            id="content"
            tabIndex={-1}
            className="@container/panel min-w-0 overflow-clip rounded-panel border border-border bg-surface outline-none"
          >
            {children}
          </main>
        </div>
        {Agentation && <Agentation endpoint="http://localhost:4747" />}
      </body>
    </html>
  );
}
