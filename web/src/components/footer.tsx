import { site } from "@/content/site";

const columns = [
  {
    title: "Project",
    links: [
      ["Pipeline", "#pipeline"],
      ["How it was built", "#build"],
      ["Reliability", "#reliability"],
      ["Evaluation", "#evaluation"],
    ],
  },
  {
    title: "Code",
    links: [
      ["Source on GitHub", site.repoUrl],
      ["Architecture", site.archUrl],
      ["Eval dataset", `${site.repoUrl}/tree/main/src/eval/dataset`],
      ["CI workflows", `${site.repoUrl}/tree/main/.github/workflows`],
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-foreground/10 px-6 py-14">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium">
            <span aria-hidden className="grid size-6 place-items-center rounded-md bg-foreground text-xs text-background">
              A
            </span>
            Agent
          </p>
          <p className="mt-4 max-w-xs text-sm leading-6 text-foreground/70">
            An autonomous GitHub issue fixer, built from scratch on the Anthropic API as an
            eight-week engineering project.
          </p>
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="text-sm font-medium">{col.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-foreground/70">
              {col.links.map(([label, href]) => (
                <li key={label}>
                  <a href={href} className="underline-offset-4 transition-colors hover:text-foreground hover:underline">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mx-auto mt-12 flex max-w-6xl flex-col justify-between gap-2 border-t border-foreground/10 pt-6 text-xs text-foreground/70 sm:flex-row">
        <p>Built by ashree2118</p>
        <p>Next.js, shadcn/ui and Tailwind. Static, no tracking.</p>
      </div>
    </footer>
  );
}
