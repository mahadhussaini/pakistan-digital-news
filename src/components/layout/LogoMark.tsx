import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/** The square "SG" mark used in the site and admin headers. Matches src/app/icon.svg. */
export default function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      dir="ltr"
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-700 font-sans text-sm font-bold tracking-tight text-white",
        className,
      )}
    >
      {siteConfig.logoMark}
    </span>
  );
}
