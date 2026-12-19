import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { site, type Step } from "@/content/site";

function MiniWindow({ title, steps, animate }: { title: string; steps: Step[]; animate?: boolean }) {
  return (
    <div className="mx-auto w-full max-w-xs rounded-xl bg-white/90 p-3 shadow-xl shadow-black/5">
      <p className="mb-2 px-2 text-xs text-foreground/70">{title}</p>
      <ol className="space-y-1">
        {steps.map((s, i) => (
          <li
            key={s.id}
            style={{ "--i": i } as React.CSSProperties}
            className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs ${animate ? "step-anim" : ""}`}
          >
            <span className="grid size-4 shrink-0 place-items-center rounded-full bg-foreground/10 text-[11px]">
              {i + 1}
            </span>
            {s.title}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Features() {
  return (
    <section id="pipeline" aria-labelledby="features-h" className="mx-auto max-w-6xl px-6 py-20">
      <div className="text-center">
        <h2 id="features-h" className="text-3xl font-light tracking-tight sm:text-4xl">
          One agent, two ways
          <br className="hidden sm:block" /> to trust it.
        </h2>
        <p className="mt-3 text-sm text-foreground/70">
          The pipeline that fixes issues, and the harness that proves it works.
        </p>
      </div>

      <div className="mt-12 grid gap-5 md:grid-cols-2">
        <article className="card-orange flex min-h-96 flex-col justify-between rounded-3xl p-6">
          <MiniWindow title="agent run" steps={site.pipeline} animate />
          <div className="mt-8">
            <h3 className="text-lg font-medium">The agent pipeline</h3>
            <p className="mt-2 max-w-sm text-sm leading-6 text-foreground/75">
              From a labelled issue to a draft pull request: retrieval, a ReAct loop, verification
              and sandboxed tests, with guardrails at every step.
            </p>
            <a href="#build" className={cn(buttonVariants({ variant: "outline" }), "mt-4 rounded-md bg-white")}>
              See how it was built
            </a>
          </div>
        </article>

        <article className="card-lavender flex min-h-96 flex-col justify-between rounded-3xl p-6">
          <MiniWindow title="eval harness" steps={site.evalSteps} />
          <div className="mt-8">
            <h3 className="text-lg font-medium">The eval harness</h3>
            <p className="mt-2 max-w-sm text-sm leading-6 text-foreground/75">
              Prompt changes are measured, not guessed. Every run is scored against a held-out set
              and compared with the last one.
            </p>
            <a href={site.archUrl} className={cn(buttonVariants(), "mt-4 rounded-md")}>
              Read the architecture
            </a>
          </div>
        </article>
      </div>
    </section>
  );
}
