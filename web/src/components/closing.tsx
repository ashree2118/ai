import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { site } from "@/content/site";

export function Closing() {
  return (
    <section aria-labelledby="closing-h" className="px-6 pb-24 pt-10">
      <div className="hero-glow mx-auto max-w-6xl rounded-3xl px-6 py-20 text-center">
        <h2 id="closing-h" className="mx-auto max-w-2xl text-balance text-3xl font-light tracking-tight sm:text-5xl">
          Read the code. Run the benchmark. Judge it yourself.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-foreground/75 sm:text-base">
          Everything here is open: the agent loop, the retrieval pipeline, the guardrails and the
          evaluation harness, with an architecture document explaining every design decision.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={site.repoUrl} className={cn(buttonVariants({ size: "lg" }), "h-10 rounded-full px-6")}>
            View the source
          </a>
          <a
            href={site.archUrl}
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 rounded-full bg-white/80 px-6")}
          >
            Read the architecture
          </a>
        </div>
      </div>
    </section>
  );
}
