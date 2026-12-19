import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { site } from "@/content/site";

const links = [
  ["Pipeline", "#pipeline"],
  ["Build", "#build"],
  ["Reliability", "#reliability"],
  ["Evaluation", "#evaluation"],
] as const;

export function Nav() {
  return (
    <header className="absolute inset-x-0 top-0 z-10">
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5"
      >
        <a href="#top" className="flex items-center gap-2 text-sm font-medium">
          <span aria-hidden className="grid size-6 place-items-center rounded-md bg-foreground text-xs text-background">
            A
          </span>
          Agent
        </a>
        <ul className="hidden items-center gap-8 text-sm text-foreground/70 md:flex">
          {links.map(([label, href]) => (
            <li key={href}>
              <a href={href} className="transition-colors hover:text-foreground">
                {label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href={site.repoUrl}
          className={cn(buttonVariants({ size: "default" }), "rounded-full px-4")}
        >
          View on GitHub
        </a>
      </nav>
    </header>
  );
}
