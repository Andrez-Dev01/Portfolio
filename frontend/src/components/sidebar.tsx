import { Identity } from "@/components/identity";
import { SectionNav } from "@/components/section-nav";
import { SocialLinks } from "@/components/social-links";

/** Desktop only. Smaller screens use MobileBar. */
export function Sidebar() {
  return (
    <aside className="sticky top-4 hidden h-[calc(100dvh-2rem)] flex-col overflow-y-auto rounded-panel border border-border bg-surface p-4 lg:flex">
      <div className="px-1 pt-1 pb-6">
        <Identity />
      </div>
      <SectionNav />
      <div className="mt-auto pt-6">
        <div className="border-t border-border pt-3">
          <SocialLinks />
        </div>
      </div>
    </aside>
  );
}
