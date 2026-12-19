import { site } from "@/content/site";

export function Evaluation() {
  return (
    <section id="evaluation" aria-labelledby="eval-h" className="mx-auto max-w-6xl px-6 py-20">
      <h2 id="eval-h" className="text-center text-3xl font-light tracking-tight sm:text-4xl">
        Measured, not vibes.
      </h2>
      <p className="mx-auto mt-3 max-w-lg text-center text-sm text-foreground/70">
        Instead of tweaking a prompt after every failure, every change goes through an evaluation
        layer.
      </p>
      <ul className="mt-12 grid gap-4 md:grid-cols-4">
        {site.evalSteps.map((s, i) => (
          <li key={s.id} className="card-lavender rounded-2xl p-5">
            <span className="text-xs text-foreground/70">0{i + 1}</span>
            <h3 className="mt-3 text-base font-medium">{s.title}</h3>
            <p className="mt-2 text-sm leading-6 text-foreground/75">{s.blurb}</p>
          </li>
        ))}
      </ul>

      <div className="mx-auto mt-12 max-w-2xl rounded-2xl border border-foreground/10 bg-white p-6">
        <h3 className="text-base font-medium">Results: run it yourself</h3>
        <p className="mt-2 text-sm leading-6 text-foreground/75">
          Scores depend on your API keys and a live run, so none are quoted here. These three
          commands print the dataset, run the benchmark on the held-out split, and show the failure
          breakdown.
        </p>
        <pre className="mt-4 overflow-x-auto rounded-xl bg-foreground p-4 text-xs leading-6 text-background">
          <code>{site.resultsCommands.join("\n")}</code>
        </pre>
      </div>
    </section>
  );
}
