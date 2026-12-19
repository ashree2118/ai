import { Badge } from "@/components/ui/badge";
import { site } from "@/content/site";

export function Hero() {
  const { pill, headline, sub, issuePrompt, chips } = site.hero;
  return (
    <section id="top" className="hero-glow relative overflow-hidden px-6 pb-28 pt-36 text-center">
      <Badge variant="secondary" className="mb-8 rounded-md bg-white/70 px-3 py-1 font-normal shadow-sm backdrop-blur">
        <span className="mr-2 rounded bg-foreground px-1.5 py-0.5 text-[10px] text-background">New</span>
        {pill}
      </Badge>
      <h1 className="mx-auto max-w-3xl text-balance text-4xl font-light tracking-tight sm:text-6xl">
        {headline[0]} <br className="hidden sm:block" />
        {headline[1]}
      </h1>
      <p className="mx-auto mt-6 max-w-xl text-pretty text-sm leading-6 text-foreground/65 sm:text-base">
        {sub}
      </p>

      <div
        role="img"
        aria-label={`Example issue: ${issuePrompt}`}
        className="mx-auto mt-10 max-w-xl rounded-2xl border border-white/70 bg-white/55 p-4 text-left shadow-lg shadow-amber-900/5 backdrop-blur-md"
      >
        <p aria-hidden className="min-h-16 text-sm text-foreground/85">
          {issuePrompt}
          <span className="caret ml-0.5 inline-block h-4 w-px translate-y-0.5 bg-foreground" />
        </p>
        <div aria-hidden className="flex justify-end">
          <span className="grid size-7 place-items-center rounded-lg bg-foreground text-background">→</span>
        </div>
      </div>

      <ul className="mt-5 flex flex-wrap justify-center gap-2">
        {chips.map((c) => (
          <li key={c} className="rounded-full bg-white/60 px-3 py-1 text-xs text-foreground/75 shadow-sm backdrop-blur">
            {c}
          </li>
        ))}
      </ul>
    </section>
  );
}
