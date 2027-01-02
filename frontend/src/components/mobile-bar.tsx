"use client";

import { useRef } from "react";
import { Icon } from "@/components/icon";
import { Identity } from "@/components/identity";
import { SectionNav } from "@/components/section-nav";
import { SocialLinks } from "@/components/social-links";

type Props = { researchSlugs: string[] };

/** Top bar and menu for screens too narrow for the sidebar. */
export function MobileBar({ researchSlugs }: Props) {
  const menuRef = useRef<HTMLDivElement>(null);

  return (
    <header className="sticky top-2 z-10 flex items-center justify-between gap-3 rounded-panel border border-border bg-surface p-3 lg:hidden">
      <Identity />
      <button
        type="button"
        popoverTarget="mobile-menu"
        aria-label="Menu"
        className="grid size-12 shrink-0 place-items-center rounded-full bg-raised"
      >
        <Icon name="menu" />
      </button>
      <div
        ref={menuRef}
        id="mobile-menu"
        popover="auto"
        className="menu rounded-panel border border-border bg-surface p-4 text-text shadow-2xl shadow-black/60 lg:hidden"
      >
        <SectionNav
          researchSlugs={researchSlugs}
          onNavigate={() => menuRef.current?.hidePopover()}
        />
        <div className="mt-3 border-t border-border pt-3">
          <SocialLinks />
        </div>
      </div>
    </header>
  );
}
