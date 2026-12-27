import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="section grid min-h-[70dvh] content-center justify-items-start">
      <h1 className="page-title">Page not found</h1>
      <p className="mt-6 max-w-[50ch] text-xl text-pretty text-muted">
        This address does not match any page. It may have a typo, or the page
        may have moved.
      </p>
      <Link href="/#projects" className="button button-primary mt-8">
        See my projects
        <Icon name="next" className="size-4.5" />
      </Link>
    </div>
  );
}
