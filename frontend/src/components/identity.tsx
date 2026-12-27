import Image from "next/image";
import { site } from "@/data/site";

/** Small photo, name and role, shown in the sidebar and the mobile top bar. */
export function Identity() {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Image
        src="/images/andrez-avatar.webp"
        alt=""
        width={48}
        height={48}
        className="size-12 rounded-full outline-1 -outline-offset-1 outline-white/10"
      />
      <div className="min-w-0 leading-tight">
        <p className="text-lg font-bold">{site.name}</p>
        <p className="mt-0.5 text-sm text-muted">{site.role}</p>
      </div>
    </div>
  );
}
